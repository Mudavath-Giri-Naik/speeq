# ADR-0027 — Two agents and shared contracts

Status: Proposed

## Context

The CLI can suggest an integration from compiler evidence. The running application
needs a separate agent that acts only within the host's permissions.

## Decision

The Developer Agent runs in a separate process with its own credentials and tool
registry. It proposes changes through the existing integration plan, preview,
approval and journal. The deterministic CLI remains available without a model.

The Application Agent receives authorized tool descriptions. An `AgentAdapter`
streams events from `run(input, ctx)`, honors `ctx.signal` and calls tools only
through `ctx.executeTool`. The host retains validation, authorization, confirmation
and audit. A tool request event alone cannot execute anything. Results are
untrusted data. The existing server loop and wire protocol stay unchanged.

`ProviderCapabilities` records adapter features and environment variable names.
Selection requires an implemented adapter with passing contract tests. Live
verification is separate. Context sharing requires explicit approval and defaults
to false. xAI Grok has separate key, model and base URL settings from Groq and
remains untested.

`BusinessEventEnvelope` v1 reserves the developer-owned event shape. Only empty
metadata is accepted until Phase 2 defines allowed fields for each event type.
There is no collector or connection to platform telemetry.

## Dependency direction

Core owns all three contracts and depends only on Zod. Runtime packages cannot
import compiler, integrate, devagent or MCP. Devagent and MCP may reuse compiler,
integrate and core. MCP may also use devagent. Analytics may depend on core.
Client may use analytics only through `import type`. The umbrella CLI executable
keeps its existing exception under ADR-0014.
