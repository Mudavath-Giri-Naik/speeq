import { z } from "zod";
import { LanguageSchema } from "../schemas/common.js";

const envName = z.string().regex(/^[A-Z][A-Z0-9_]*$/);
const label = z.string().trim().min(1);

/** Adapter features and configuration names. Never include credential values. */
export const ProviderCapabilitiesSchema = z.strictObject({
  id: label,
  kind: z.enum(["llm", "stt", "tts"]),
  displayName: label,
  /** Empty when language support depends on the configured model or device. */
  languages: z.array(LanguageSchema).readonly(),
  streaming: z.boolean(),
  toolCalling: z.boolean(),
  structuredOutput: z.boolean(),
  audioFormats: z.array(label).readonly(),
  remoteProcessing: z.boolean(),
  credentialEnv: z.array(envName).readonly(),
  /** Null when the preset has no model setting in the environment. */
  modelEnv: envName.nullable(),
  baseUrlEnv: envName.optional(),
  approvedForContext: z.boolean().default(false),
  adapterStatus: z.enum(["tested", "untested"]),
});

/** Capabilities after applying the context approval default. */
export type ProviderCapabilities = z.infer<typeof ProviderCapabilitiesSchema>;

const llm = {
  kind: "llm",
  streaming: true,
  toolCalling: true,
  structuredOutput: false,
  languages: [],
  audioFormats: [],
  remoteProcessing: true,
  approvedForContext: false,
  modelEnv: "SPEEQ_LLM_MODEL",
  adapterStatus: "tested",
} as const;
const compatible = { ...llm, baseUrlEnv: "SPEEQ_LLM_BASE_URL" };
const speech = {
  ...llm,
  kind: "stt",
  streaming: false,
  toolCalling: false,
  modelEnv: null,
  audioFormats: ["wav"],
} as const;
const browser = { ...speech, credentialEnv: [], audioFormats: [] } as const;

/** Preset metadata. Tested means offline adapter coverage, never live verification or consent. */
export const PROVIDER_CAPABILITIES = [
  { ...llm, id: "gemini", displayName: "Google Gemini", credentialEnv: ["GEMINI_API_KEY"] },
  { ...compatible, id: "groq", displayName: "Groq", credentialEnv: ["GROQ_API_KEY"] },
  {
    ...compatible,
    id: "openrouter",
    displayName: "OpenRouter",
    credentialEnv: ["OPENROUTER_API_KEY"],
  },
  {
    ...compatible,
    id: "ollama",
    displayName: "Ollama",
    credentialEnv: [],
    remoteProcessing: false,
  },
  { ...compatible, id: "openai", displayName: "OpenAI", credentialEnv: ["SPEEQ_LLM_API_KEY"] },
  {
    ...compatible,
    id: "xai",
    displayName: "xAI Grok",
    credentialEnv: ["XAI_API_KEY"],
    modelEnv: "XAI_MODEL",
    baseUrlEnv: "XAI_BASE_URL",
    adapterStatus: "untested",
  },
  {
    ...llm,
    id: "mock",
    displayName: "Mock",
    credentialEnv: [],
    modelEnv: null,
    remoteProcessing: false,
  },
  {
    ...speech,
    id: "groq-stt",
    displayName: "Groq Whisper",
    credentialEnv: ["GROQ_API_KEY"],
    modelEnv: "GROQ_STT_MODEL",
  },
  {
    ...speech,
    id: "gemini-stt",
    displayName: "Gemini STT",
    credentialEnv: ["GEMINI_API_KEY"],
    modelEnv: "GEMINI_STT_MODEL",
  },
  { ...speech, id: "sarvam-stt", displayName: "Sarvam STT", credentialEnv: ["SARVAM_API_KEY"] },
  {
    ...speech,
    id: "sarvam-tts",
    kind: "tts",
    displayName: "Sarvam TTS",
    languages: ["te", "hi", "en", "ta", "kn", "ml", "bn", "gu", "mr", "pa", "od"],
    credentialEnv: ["SARVAM_API_KEY"],
  },
  { ...browser, id: "browser-stt", displayName: "Browser speech recognition", streaming: true },
  { ...browser, id: "browser-tts", kind: "tts", displayName: "Browser speech synthesis" },
] as const satisfies readonly ProviderCapabilities[];
