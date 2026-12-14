"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enviarRpc = enviarRpc;
exports.recibirRpc = recibirRpc;
// src/observability/rpc-tracing.ts
const api_1 = require("@opentelemetry/api");
const rxjs_1 = require("rxjs");
const tracer = api_1.trace.getTracer('apirestaurante.rpc');
function ejecutarConSpan(nombre, tipo, contextoPadre, operacion) {
    return tracer.startActiveSpan(nombre, { kind: tipo }, contextoPadre, async (span) => {
        try {
            return await operacion(span);
        }
        catch (error) {
            span.setStatus({ code: api_1.SpanStatusCode.ERROR });
            span.addEvent('rpc.error', {
                'error.type': error instanceof Error ? error.name : 'RpcError',
            });
            // El llamador sigue recibiendo el error original.
            throw error;
        }
        finally {
            span.end();
        }
    });
}
// EMISOR: espera una respuesta del microservicio.
function enviarRpc(client, cmd, data) {
    return ejecutarConSpan(`send ${cmd}`, api_1.SpanKind.CLIENT, api_1.context.active(), async (span) => {
        const meta = {};
        // Añade traceparent a los metadatos del mensaje.
        api_1.propagation.inject(api_1.context.active(), meta);
        span.setAttribute('rpc.method', cmd);
        const mensaje = { meta, data };
        return await (0, rxjs_1.firstValueFrom)(client.send({ cmd }, mensaje));
    });
}
// RECEPTOR: continúa la traza que abrió el emisor.
function recibirRpc(cmd, meta, operacion) {
    const contextoPadre = api_1.propagation.extract(api_1.ROOT_CONTEXT, meta ?? {});
    return ejecutarConSpan(`handle ${cmd}`, api_1.SpanKind.SERVER, contextoPadre, (span) => {
        span.setAttribute('rpc.method', cmd);
        return operacion(span);
    });
}
//# sourceMappingURL=rpc-tracing.js.map