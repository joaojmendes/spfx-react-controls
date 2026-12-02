export interface AIAssistantConfig {
  /** API endpoint URL for the AI Assistant service. */
  endpoint?: string;
  /** MCP server configurations keyed by server name. */
  mcpServers?: Record<string, unknown>;
  /** Optional external control of the conversation session ID. */
  conversationId?: string;
  /** Custom HTTP headers added to every request. */
  requestHeaders?: Record<string, string>;
}

export interface AIAssistantMessage {
  /** System instructions prepended to the conversation. */
  instructions?: string;
  /** User message text to send. */
  input: string;
  /** IANA timezone string (e.g. `'America/New_York'`). */
  timezone?: string;
  /** Locale code (e.g. `'en-US'`). */
  locale?: string;
  /** Prior conversation turns as serialised message strings. */
  history?: string[];
  /** Per-message MCP server overrides. */
  mcpServers?: Record<string, unknown>;
}

export interface IUseAIAssistantReturn {
  /** The latest streamed response text. */
  response: string;
  /** `true` while a request is currently in flight. */
  isLoading: boolean;
  /** Error message from the last failed request, or `null`. */
  error: string | null;
  /**
   * Send a message and optionally receive streaming progress updates.
   * @param message - Message payload to send.
   * @param onProgress - Optional callback invoked with each streamed chunk.
   * @returns Resolves to the complete response text.
   */
  sendMessage: (message: AIAssistantMessage, onProgress?: (text: string) => void) => Promise<string>;
  /** Abort the current in-flight request. */
  cancelRequest: () => void;
  /** Reset the conversation session, starting a fresh turn history. */
  resetConversation: () => void;
  /** Active conversation session ID (useful for resuming a session). */
  conversationId: string;
}

/** @deprecated Use `IUseAIAssistantReturn` instead. */
export type UseAIAssistantResult = IUseAIAssistantReturn;
