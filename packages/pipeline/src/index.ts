/** Public programmatic API (AX): import { runPipeline } from "@oneclick/pipeline". */
export { analyze } from "./analyze.js";
export { plan, routeToExpoFile, migratabilityFor } from "./plan.js";
export { extractTokens } from "./extract-tokens.js";
export { transformProject, TAG_MAP } from "./transform.js";
export { verifyTree } from "./verify.js";
export { heal, rearm } from "./heal.js";
export { runPipeline } from "./machine.js";
export { writeReport } from "./report.js";
export { writeHostManifest, validateHostManifest, HOST_MANIFEST_SCHEMA, newJobId } from "./host.js";
export type { HostManifest, HostManifestArtifacts } from "./host.js";
export { loadLedger, saveLedger, ledgerSummary, ledgerPath, resetRun } from "./ledger.js";
export { canTransition, assertTransition, TERMINAL_STATES } from "./state-machine.js";
export * from "./types.js";
