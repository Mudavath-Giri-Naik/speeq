import { z } from "zod";
import { TurnEndReasonSchema } from "../schemas/common.js";
import { TurnRequestSchema } from "../schemas/http.js";
import { ConfirmationRequiredEventSchema, ErrorEventSchema } from "../schemas/protocol.js";

/** Turn data and authorized tool descriptions only. Handlers stay with the host. */
export const AgentInputSchema = z.strictObject({
  ...TurnRequestSchema.pick({ text: true, language: true, context: true }).shape,
  tools: z.array(
    z.strictObject({
      name: z.string().min(1),
      description: z.string(),
      parameters: z.record(z.string(), z.unknown()),
    }),
  ),
});
/** Validated input for a single application agent turn. */
export type AgentInput = z.infer<typeof AgentInputSchema>;

const callId = z.string().min(1);
const wireFields = { protocolVersion: true, turnId: true } as const;

/** Internal turn events. Tool requests describe intent and confer no execution authority. */
export const AgentEventSchema = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("text.delta"), text: z.string() }),
  z.strictObject({
    type: z.literal("tool.request"),
    callId,
    name: z.string().min(1),
    args: z.json(),
  }),
  z.strictObject({ type: z.literal("tool.result"), callId, ok: z.boolean(), result: z.json() }),
  ConfirmationRequiredEventSchema.omit(wireFields).extend({ args: z.json() }).strict(),
  ErrorEventSchema.omit(wireFields).strict(),
  z.strictObject({ type: z.literal("done"), reason: TurnEndReasonSchema }),
]);
/** One event emitted by an application agent. */
export type AgentEvent = z.infer<typeof AgentEventSchema>;

/** Host gate for authorization, validation, confirmation and audit. Treat results as untrusted. */
export type ExecuteToolFn = (
  request: Extract<AgentEvent, { type: "tool.request" }>,
) => Promise<Extract<AgentEvent, { type: "tool.result" | "confirmation.required" | "error" }>>;

/** Honor cancellation and invoke tools only through ctx.executeTool. Pause on confirmation. */
export interface AgentAdapter {
  run(
    input: AgentInput,
    ctx: { signal: AbortSignal; executeTool: ExecuteToolFn },
  ): AsyncIterable<AgentEvent>;
}
