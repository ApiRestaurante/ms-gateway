// src/observability/rpc-tracing.ts
import {
  context,
  propagation,
  ROOT_CONTEXT,
  SpanKind,
  SpanStatusCode,
  trace,
  type Context,
  type Span,
} from '@opentelemetry/api';
import type { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

export type TraceMeta = Record<string, string>;

interface MensajeRpc<T> {
  meta: TraceMeta;
  data: T;
}

const tracer = trace.getTracer('apirestaurante.rpc');

function ejecutarConSpan<T>(
  nombre: string,
  tipo: SpanKind,
  contextoPadre: Context,
  operacion: (span: Span) => T | Promise<T>,
): Promise<T> {
  return tracer.startActiveSpan(
    nombre,
    { kind: tipo },
    contextoPadre,
    async (span): Promise<T> => {
      try {
        return await operacion(span);
      } catch (error) {
        span.setStatus({ code: SpanStatusCode.ERROR });

        span.addEvent('rpc.error', {
          'error.type': error instanceof Error ? error.name : 'RpcError',
        });

        // El llamador sigue recibiendo el error original.
        throw error;
      } finally {
        span.end();
      }
    },
  );
}

// EMISOR: espera una respuesta del microservicio.
export function enviarRpc<Entrada, Salida>(
  client: ClientProxy,
  cmd: string,
  data: Entrada,
): Promise<Salida> {
  return ejecutarConSpan(
    `send ${cmd}`,
    SpanKind.CLIENT,
    context.active(),
    async (span) => {
      const meta: TraceMeta = {};

      // Añade traceparent a los metadatos del mensaje.
      propagation.inject(context.active(), meta);
      span.setAttribute('rpc.method', cmd);

      const mensaje: MensajeRpc<Entrada> = { meta, data };

      return await firstValueFrom(
        client.send<Salida, MensajeRpc<Entrada>>({ cmd }, mensaje),
      );
    },
  );
}

// RECEPTOR: continúa la traza que abrió el emisor.
export function recibirRpc<T>(
  cmd: string,
  meta: TraceMeta | undefined,
  operacion: (span: Span) => T | Promise<T>,
): Promise<T> {
  const contextoPadre = propagation.extract(ROOT_CONTEXT, meta ?? {});

  return ejecutarConSpan(
    `handle ${cmd}`,
    SpanKind.SERVER,
    contextoPadre,
    (span) => {
      span.setAttribute('rpc.method', cmd);
      return operacion(span);
    },
  );
}