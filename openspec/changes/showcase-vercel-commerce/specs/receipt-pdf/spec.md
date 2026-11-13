# Spec Delta

## Purpose

Renders a signed audit into a print-ready, single-page receipt a client can hold — every figure sourced from real pipeline output, reproducible, and safe to hand to a customer.

## ADDED Requirements

### Requirement: Real-data-only rendering
The receipt SHALL be generated exclusively from the structured audit output of a completed run and SHALL fail with a distinct error when required fields are missing, rather than rendering placeholders.

#### Scenario: Missing score blocks rendering
- **WHEN** the structured report lacks the migratability score
- **THEN** generation aborts with a non-zero exit and an error naming the missing field; no partial PDF is produced

#### Scenario: Hand-typed figures impossible
- **WHEN** a human wants to change any number on the receipt
- **THEN** the change is only expressible by changing the pipeline's structured output or the template; ad-hoc edits to the final artifact are not part of supported workflow

### Requirement: Deterministic output
The same structured input SHALL produce a byte-identical rendering for a fixed template version.

#### Scenario: Same run, same bytes
- **WHEN** the receipt is generated twice from identical report data and the same template
- **THEN** both PDFs carry identical content (modulo PDF creation timestamp, which the generator normalizes for comparison or excludes from the guarantee)

### Requirement: Complete evidence contents
The receipt SHALL include: project identifier, analysis counts, migratability score with interpretation, per-issue severity list with file paths and diagnostic codes, token-contract summary, gate verdict, milestone/sign-off block, and price action terms from the engagement record.

#### Scenario: Severity-E visibility
- **WHEN** the audit reports severity-E diagnostics
- **THEN** each is listed with its code, file, and one-line consequence statement — nothing is truncated, deduplicated silently, or summarized away

#### Scenario: Gate-red sign-off block
- **WHEN** the audit gate is red
- **THEN** the milestone block states the escalations required before any migration quote is binding; the receipt cannot present a green-looking summary over a red gate

### Requirement: Print-ready format
The receipt SHALL render as a single-width (80mm-class) or A4 page suitable for print and email attachment, verifiable by the generator's self-check (dimensions present, all text extractable).

#### Scenario: Text extraction self-check
- **WHEN** generation completes
- **THEN** the generator verifies a machine-readable text layer exists and contains the score line, project identifier, and at least one diagnostic code; failure invalidates the artifact
