export interface ParsedAIResponse<T = unknown> {
  /** Parsed, strongly-typed JSON payload extracted from the response. */
  data: T | undefined;
  /** Raw text content as returned from the SSE stream. */
  rawText: string;
  /** Whether the response payload was valid JSON. */
  isJson: boolean;
  /** Error message if parsing failed. */
  error?: string;
}

export interface ParserOptions {
  /** Strip markdown code-fence blocks from the response. Defaults to `true`. */
  stripMarkdown?: boolean;
  /** Emit verbose debug logs to the console. Defaults to `false`. */
  debug?: boolean;
}

export interface IUseAIAssistantParserReturn {
  /**
   * Parse a raw SSE response string into typed data and metadata.
   * @param rawResponse - The raw text received from the AI endpoint.
   * @param options - Optional parsing configuration.
   * @returns A `ParsedAIResponse<T>` containing the extracted data and metadata.
   */
  parseSSEResponse: <T = unknown>(rawResponse: string, options?: ParserOptions) => ParsedAIResponse<T>;
}

/** @deprecated Use `IUseAIAssistantParserReturn` instead. */
export type UseAIAssistantParserReturn = IUseAIAssistantParserReturn;
