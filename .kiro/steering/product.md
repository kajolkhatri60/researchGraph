# Product: ResearchGraph

## What it is
A visual research workspace where a researcher and a team of AI agents work together on one canvas.
Loop: Collect -> Organize -> Understand -> Experiment -> Learn -> Share.

## Users
Students and researchers on ordinary laptops (CPU only, limited budget, often slow internet).

## Core promise (every decision must serve this)
"A research workspace you can trust: every claim is linked to evidence, every agent action is
visible and controllable, and everything runs free on a laptop."

## Evidence-based problems we solve
- Researchers lose track of what they have read and why a page was opened (tab overload).
- Other people's code fails to run: missing dependency versions, scattered hyperparameters.
- Researchers lose track of which experiment version produced which result.
- Researchers distrust AI that acts as a black box; they want to see its work and its sources.
- Many do not verify AI output; verification must be built in, not optional.
- Researchers cannot pay for expensive tools or GPUs.

## Signature features
1. Claim -> Evidence: each claim from a paper is a node with a status (untested, reproduced,
   partial, failed) and the numeric gap between reported and observed values.
2. Show-your-work agents: every agent action shows reason and source; risky actions need approval.
3. Fix Memory: every error and its fix is stored; repeat errors are fixed instantly without an LLM call.
4. Evolving agents: a controller picks agents by score, spawns specialists after repeated failures,
   retires weak agents.

## Honesty rules (non-negotiable)
- Never fabricate results, metrics, citations or agent activity.
- Anything simulated must carry `simulated: true` and show a visible "Simulated" badge.
- Scaled-down experiment runs must be labelled with their fidelity level.
- Every summary or claim must carry a source reference (paper page or code location).
