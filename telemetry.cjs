// telemetry.cjs

const { existsSync } = require('node:fs');
const { join } = require('node:path');
const { loadEnvFile } = require('node:process');

const envPath = join(__dirname, '.env');
if (existsSync(envPath)) {
  loadEnvFile(envPath);
}

const { NodeSDK } = require('@opentelemetry/sdk-node');
const {
  OTLPTraceExporter,
} = require('@opentelemetry/exporter-trace-otlp-http');
const {
  HttpInstrumentation,
} = require('@opentelemetry/instrumentation-http');

const serviceName =
  process.env.OTEL_SERVICE_NAME || require('./package.json').name;

const tracesUrl =
  process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ||
  'http://127.0.0.1:14318/v1/traces';

const sdk = new NodeSDK({
  serviceName,

  traceExporter: new OTLPTraceExporter({
    url: tracesUrl,
  }),

  instrumentations: [
    new HttpInstrumentation(),
  ],
});

sdk.start();

console.log(`[OpenTelemetry] ${serviceName} → ${tracesUrl}`);

module.exports = sdk;

// const { trace } = require('@opentelemetry/api');

// const spanPrueba = trace
//   .getTracer('diagnostico')
//   .startSpan('prueba-exportacion-gateway');

// console.log('[PRUEBA OTEL]', {
//   servicio: serviceName,
//   destino: tracesUrl,
//   grabando: spanPrueba.isRecording(),
//   traceId: spanPrueba.spanContext().traceId,
// });

// spanPrueba.end();