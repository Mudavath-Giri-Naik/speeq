import { describe, expect, it } from "vitest";
import {
  AgentEventSchema,
  AgentInputSchema,
  BusinessEventEnvelopeSchema,
  PROVIDER_CAPABILITIES,
  ProviderCapabilitiesSchema,
} from "../src/index.js";

describe("provider metadata", () => {
  const providers = PROVIDER_CAPABILITIES.map((p) => ProviderCapabilitiesSchema.parse(p));
  it("parses every preset with unique ids and no implicit approval", () => {
    expect(providers).toEqual(PROVIDER_CAPABILITIES);
    expect(new Set(providers.map((p) => p.id)).size).toBe(providers.length);
    expect(providers.every((p) => !p.approvedForContext)).toBe(true);
    expect(
      ProviderCapabilitiesSchema.parse({ ...providers[0], approvedForContext: undefined })
        .approvedForContext,
    ).toBe(false);
  });
  it("keeps untested xAI separate from Groq", () => {
    const xai = providers.find((p) => p.id === "xai");
    const groq = providers.find((p) => p.id === "groq");
    expect(xai).toMatchObject({ adapterStatus: "untested", credentialEnv: ["XAI_API_KEY"] });
    expect(groq).toMatchObject({
      baseUrlEnv: "SPEEQ_LLM_BASE_URL",
      credentialEnv: ["GROQ_API_KEY"],
      modelEnv: "SPEEQ_LLM_MODEL",
    });
    for (const key of ["baseUrlEnv", "credentialEnv", "modelEnv"] as const) {
      expect(xai?.[key]).toBeTruthy();
      expect(xai?.[key]).not.toEqual(groq?.[key]);
    }
  });
  it.each([
    { id: undefined },
    { kind: "chat" },
    { credentialEnv: ["sk-fake-value"] },
    { credentialEnv: ["KEY=value"] },
    { modelEnv: "model id" },
    { baseUrlEnv: "https://example.org" },
  ])("rejects invalid metadata %j", (patch) => {
    expect(ProviderCapabilitiesSchema.safeParse({ ...providers[0], ...patch }).success).toBe(false);
  });
});

const input = {
  text: "Hello",
  language: "en",
  tools: [{ name: "find", description: "Search", parameters: {} }],
};
it("accepts tool descriptions and rejects missing tools or executable handlers", () => {
  expect(AgentInputSchema.parse(input)).toEqual(input);
  expect(AgentInputSchema.safeParse({ ...input, tools: undefined }).success).toBe(false);
  expect(
    AgentInputSchema.safeParse({ ...input, tools: [{ ...input.tools[0], execute: () => 0 }] })
      .success,
  ).toBe(false);
});
it.each([
  { type: "text.delta", text: "Hello" },
  { type: "tool.request", callId: "c", name: "find", args: {} },
  { type: "tool.result", callId: "c", ok: true, result: [] },
  {
    type: "confirmation.required",
    confirmationId: "a",
    toolName: "save",
    summary: "Save?",
    args: {},
  },
  { type: "error", code: "PROVIDER_ERROR", message: "Unavailable", retryable: true },
  { type: "done", reason: "completed" },
])("accepts $type and rejects missing fields", (event) => {
  expect(AgentEventSchema.parse(event)).toEqual(event);
  for (const key of Object.keys(event))
    expect(AgentEventSchema.safeParse({ ...event, [key]: undefined }).success).toBe(false);
});
it("rejects unknown agent events", () => {
  expect(AgentEventSchema.safeParse({ type: "execute" }).success).toBe(false);
});
it("accepts v1 business events with empty metadata only", () => {
  const event = {
    v: 1,
    id: "a",
    type: "page",
    ts: "2026-01-01T00:00:00Z",
    appId: "b",
    sessionId: "s",
    source: "client",
    meta: {},
  };
  expect(BusinessEventEnvelopeSchema.parse(event)).toEqual(event);
  for (const patch of [
    { v: 2 },
    { source: "other" },
    { meta: undefined },
    { meta: { text: "private" } },
    { sessionId: undefined },
  ])
    expect(BusinessEventEnvelopeSchema.safeParse({ ...event, ...patch }).success).toBe(false);
});
