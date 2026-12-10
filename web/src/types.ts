export type Lang = "es" | "en";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  /** True while the assistant message is still streaming. */
  streaming?: boolean;
  /** True when the message ended with an error. */
  error?: boolean;
}