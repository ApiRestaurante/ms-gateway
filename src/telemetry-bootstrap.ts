// src/telemetry-bootstrap.ts
import { resolve } from 'node:path';

// Ejecuta pnpm start:dev desde el paquete del microservicio
// o utiliza pnpm --filter <paquete> start:dev.
const telemetryFile = resolve(process.cwd(), 'telemetry.cjs');

require(telemetryFile);