import Anthropic from "@anthropic-ai/sdk";
import { env } from "@/lib/env";

let _anthropic: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (!_anthropic) {
    _anthropic = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }
  return _anthropic;
}

// Default chatbot model (chosen voor cost/quality balans).
// Override via CHATBOT_MODEL env voor easy swap zonder code-change.
export const CHATBOT_MODEL =
  process.env.CHATBOT_MODEL || "claude-sonnet-4-6";
