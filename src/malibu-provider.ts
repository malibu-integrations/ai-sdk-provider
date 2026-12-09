import {
  createOpenAICompatible,
  type OpenAICompatibleProvider,
} from '@ai-sdk/openai-compatible';
import {
  loadApiKey,
  withoutTrailingSlash,
  type FetchFunction,
  type Resolvable,
} from '@ai-sdk/provider-utils';
import {
  MALIBU_DEFAULT_BASE_URL,
  type MalibuChatModelId,
  type MalibuImageModelId,
} from './malibu-models.js';

export interface MalibuProviderSettings {
  /**
   * Malibu API key. Defaults to the `MALIBU_API_KEY` environment variable,
   * resolved lazily when a request runs.
   * Mint a free key at https://malibu.tech/console/keys/?ref=ghaisdk
   */
  apiKey?: Resolvable<string>;

  /**
   * Base URL for the Malibu OpenAI-compatible API.
   * Defaults to `https://api.malibu.tech/v1`.
   */
  baseURL?: string;

  /**
   * Optional custom headers included on every request.
   */
  headers?: Record<string, string>;

  /**
   * Optional URL query parameters included on every request.
   */
  queryParams?: Record<string, string>;

  /**
   * Custom fetch implementation (useful for proxies or testing).
   */
  fetch?: FetchFunction;

  /**
   * Include token usage data in streaming responses. Defaults to `true`.
   */
  includeUsage?: boolean;

  /**
   * Enable JSON schema structured outputs when supported by the selected model.
   * Defaults to `true`.
   */
  supportsStructuredOutputs?: boolean;
}

export type MalibuProvider = OpenAICompatibleProvider<
  MalibuChatModelId,
  MalibuChatModelId,
  string,
  MalibuImageModelId
>;

/**
 * Create a configured Malibu AI SDK provider instance.
 */
export function createMalibu(
  options: MalibuProviderSettings = {},
): MalibuProvider {
  const baseURL =
    withoutTrailingSlash(options.baseURL) ?? MALIBU_DEFAULT_BASE_URL;

  const apiKey: Resolvable<string> =
    options.apiKey !== undefined
      ? options.apiKey
      : () =>
          loadApiKey({
            apiKey: undefined,
            environmentVariableName: 'MALIBU_API_KEY',
            description: 'Malibu',
          });

  return createOpenAICompatible<
    MalibuChatModelId,
    MalibuChatModelId,
    string,
    MalibuImageModelId
  >({
    name: 'malibu',
    baseURL,
    apiKey,
    headers: options.headers,
    queryParams: options.queryParams,
    fetch: options.fetch,
    includeUsage: options.includeUsage ?? true,
    supportsStructuredOutputs: options.supportsStructuredOutputs ?? true,
  });
}

/**
 * Default Malibu provider instance reading `MALIBU_API_KEY` from the environment.
 */
export const malibu: MalibuProvider = createMalibu();
