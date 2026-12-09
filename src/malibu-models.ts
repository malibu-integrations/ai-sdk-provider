/**
 * Default base URL for the Malibu OpenAI-compatible inference router.
 */
export const MALIBU_DEFAULT_BASE_URL = 'https://api.malibu.tech/v1';

/**
 * Curated Malibu model identifiers covering uncensored, hardware-attested TEE,
 * and frontier models served at https://api.malibu.tech/v1.
 *
 * Any model string from https://malibu.tech/models/ is accepted via the
 * `(string & {})` union member.
 */
export type MalibuChatModelId =
  | 'deepseek/deepseek-v4.1-flash'
  | 'deepseek/deepseek-v4.1-flash-uncensored'
  | 'deepseek/deepseek-v4.1-flash-uncensored-tee'
  | 'deepseek/deepseek-v4-flash'
  | 'deepseek/deepseek-v4-flash-abliterated'
  | 'deepseek/deepseek-v4-pro-0813'
  | 'zai-org/glm-5.3-flash'
  | 'zai-org/glm-5.3-flash-uncensored'
  | 'zai-org/glm-5.3-uncensored'
  | 'z-ai/glm-5.3'
  | 'z-ai/glm-5.2'
  | 'moonshotai/kimi-k3.1-pro'
  | 'moonshotai/kimi-k3.1-pro-uncensored'
  | 'moonshotai/kimi-k3'
  | 'qwen-4-35b-a3b-uncensored'
  | 'qwen3.8-27b'
  | 'qwen3.8-27b-uncensored'
  | 'qwen3.6-35b-a3b'
  | 'qwen3.6-27b'
  | 'qwen3-coder-30b-a3b-instruct'
  | 'minimaxai/minimax-m3.1-flash'
  | 'minimaxai/minimax-m3.1-flash-abliterated'
  | 'openuncensored/inkling-2-mini-uncensored'
  | 'thinkingmachines/inkling-2-mini'
  | 'cognitivecomputations/dolphin-mistral-24b-venice-edition'
  | 'claude-sonnet-5-5'
  | 'claude-opus-5-5'
  | 'anthropic/claude-sonnet-5.5'
  | 'anthropic/claude-opus-5.5'
  | 'anthropic/claude-fable-5.2'
  | 'gpt-6.2-astra'
  | 'gpt-6.2-sol'
  | 'openai/gpt-oss-120b'
  | 'openai/gpt-oss-20b'
  | 'gemini-4-neon'
  | 'gemini-4-carbon'
  | 'meta-llama/llama-3.1-8b-instruct'
  | 'meta-llama/llama-3.2-3b-instruct'
  | (string & {});

export type MalibuImageModelId =
  | 'nano-banana-2'
  | 'nano-banana-2.1'
  | 'fal-ai/nano-banana-pro'
  | (string & {});

export interface MalibuModelDescriptor {
  readonly id: MalibuChatModelId;
  readonly label: string;
  readonly uncensored: boolean;
  readonly tee: boolean;
}

export const MALIBU_FEATURED_MODELS: readonly MalibuModelDescriptor[] = [
  {
    id: 'deepseek/deepseek-v4.1-flash',
    label: 'DeepSeek V4.1 Flash',
    uncensored: false,
    tee: false,
  },
  {
    id: 'deepseek/deepseek-v4.1-flash-uncensored',
    label: 'DeepSeek V4.1 Flash Uncensored',
    uncensored: true,
    tee: false,
  },
  {
    id: 'deepseek/deepseek-v4.1-flash-uncensored-tee',
    label: 'DeepSeek V4.1 Flash Uncensored (TEE)',
    uncensored: true,
    tee: true,
  },
  {
    id: 'zai-org/glm-5.3-flash-uncensored',
    label: 'GLM 5.3 Flash Uncensored',
    uncensored: true,
    tee: false,
  },
  {
    id: 'moonshotai/kimi-k3.1-pro-uncensored',
    label: 'Kimi K3.1 Pro Uncensored',
    uncensored: true,
    tee: false,
  },
  {
    id: 'qwen-4-35b-a3b-uncensored',
    label: 'Qwen 4 35B A3B Uncensored',
    uncensored: true,
    tee: false,
  },
  {
    id: 'claude-sonnet-5-5',
    label: 'Claude Sonnet 5.5',
    uncensored: false,
    tee: false,
  },
  {
    id: 'gpt-6.2-astra',
    label: 'GPT 6.2 Astra',
    uncensored: false,
    tee: false,
  },
];
