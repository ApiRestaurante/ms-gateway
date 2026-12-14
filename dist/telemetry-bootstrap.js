"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// src/telemetry-bootstrap.ts
const node_path_1 = require("node:path");
// Ejecuta pnpm start:dev desde el paquete del microservicio
// o utiliza pnpm --filter <paquete> start:dev.
const telemetryFile = (0, node_path_1.resolve)(process.cwd(), 'telemetry.cjs');
require(telemetryFile);
//# sourceMappingURL=telemetry-bootstrap.js.map