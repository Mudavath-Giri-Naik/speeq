import { z } from "zod";

const id = z.string().min(1);

/** Business event v1 stub. Phase 2 supplies per-type meta allow-lists. No collector is wired. */
export const BusinessEventEnvelopeSchema = z.strictObject({
  v: z.literal(1),
  id,
  type: id,
  ts: z.iso.datetime(),
  appId: id,
  tenantId: id.optional(),
  sessionId: id,
  visitorRef: id.optional(),
  userRef: id.optional(),
  source: z.enum(["client", "server", "assistant"]),
  outcome: id.optional(),
  correlationId: id.optional(),
  meta: z.strictObject({}),
});
/** Developer-owned event envelope, separate from anonymous platform counters. */
export type BusinessEventEnvelope = z.infer<typeof BusinessEventEnvelopeSchema>;
