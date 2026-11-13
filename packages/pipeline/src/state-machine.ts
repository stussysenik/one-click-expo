/**
 * Artifact state machine — legal transitions are a closed table.
 * Anything else throws: silent invalid transitions are how migration pipelines rot.
 */
import type { ArtifactState } from "./types.js";

const TRANSITIONS: Readonly<Record<ArtifactState, ReadonlyArray<ArtifactState>>> = {
  pending: ["analyzed", "escalated"],
  analyzed: ["planned", "escalated"],
  planned: ["transformed", "escalated"],
  transformed: ["verified", "escalated"],
  verified: ["verified", "healed", "escalated"], // re-verify after heal; healer may downgrade
  healed: ["verified", "escalated"], // heal succeeded → must be re-verified, never auto-done
  escalated: ["transformed", "analyzed"], // human re-arms after fixing the root cause
};

export function canTransition(from: ArtifactState, to: ArtifactState): boolean {
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(from: ArtifactState, to: ArtifactState): void {
  if (!canTransition(from, to)) {
    throw new Error(`illegal artifact transition: ${from} → ${to}`);
  }
}

export const TERMINAL_STATES: ReadonlyArray<ArtifactState> = ["verified", "healed", "escalated"];
