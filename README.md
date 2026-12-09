<p align="center">
  <a href="https://malibu.tech">
    <img src="https://raw.githubusercontent.com/MalibuAI/.github/main/assets/malibu-sunset-official.png" alt="Malibu" width="100%" />
  </a>
</p>

# @malibu-ai/ai-sdk-provider

Vercel AI SDK provider for [Malibu](https://malibu.tech), giving Next.js, Node.js, and TypeScript apps drop-in access to 52+ uncensored, hardware-attested TEE, and frontier models over `https://api.malibu.tech/v1`.

Get a free API key (1M free tokens/day, no card required) at [malibu.tech/console/keys](https://malibu.tech/console/keys/?ref=ghaisdk).

## Installation

```bash
npm install @malibu-ai/ai-sdk-provider ai
```

Set your API key in the environment:

```bash
export MALIBU_API_KEY="mp_..."
```

## Quickstart

```ts
import { generateText } from 'ai';
import { malibu } from '@malibu-ai/ai-sdk-provider';

const { text } = await generateText({
  model: malibu('deepseek/deepseek-v4.1-flash'),
  prompt: 'Explain RFC 9458 Oblivious HTTP in two sentences.',
});

console.log(text);
```

## Streaming and Tool Calling

`malibu()` and `createMalibu()` support streaming (`streamText`) and structured tool calls (`generateText` / `streamText` with `tools`):

```ts
import { streamText, tool } from 'ai';
import { z } from 'zod';
import { malibu } from '@malibu-ai/ai-sdk-provider';

const result = streamText({
  model: malibu('deepseek/deepseek-v4.1-flash-uncensored'),
  prompt: 'Look up the status of node 42.',
  tools: {
    getNodeStatus: tool({
      description: 'Fetch node status by numeric ID',
      inputSchema: z.object({ id: z.number() }),
      execute: async ({ id }) => ({ id, status: 'operational' }),
    }),
  },
});

for await (const delta of result.textStream) {
  process.stdout.write(delta);
}
```

## Custom Configuration

Use `createMalibu()` when passing an explicit key, custom headers, or a custom `fetch` wrapper:

```ts
import { createMalibu } from '@malibu-ai/ai-sdk-provider';

const malibu = createMalibu({
  apiKey: process.env.MALIBU_API_KEY,
  baseURL: 'https://api.malibu.tech/v1',
  headers: { 'x-app-name': 'my-nextjs-app' },
});
```

## Featured Models

| Model ID | Category | Notes |
|---|---|---|
| `deepseek/deepseek-v4.1-flash` | Coding & Reasoning | $0.020 in / $0.120 out per 1M tokens ($0.014 / $0.105 on Builder Plan) |
| `deepseek/deepseek-v4.1-flash-uncensored` | Uncensored | #4 of 51 on BasedBench (89% based) |
| `deepseek/deepseek-v4.1-flash-uncensored-tee` | Uncensored + TEE | Hardware-attested Intel TDX / NVIDIA Confidential Compute |
| `zai-org/glm-5.3-flash-uncensored` | Uncensored | 1M free tokens/day pool model |
| `moonshotai/kimi-k3.1-pro-uncensored` | Uncensored | Long-context reasoning and chat |
| `claude-sonnet-5-5` | Frontier | Unified credits across all models |
| `gpt-6.2-astra` | Frontier | Unified credits across all models |

Any model string listed at [malibu.tech/models](https://malibu.tech/models/) is accepted by `malibu(modelId)`.

On **Malibu Plans** (`Starter Plan`, `Builder Plan`, `Pro Plan`, `Max Plan`), 100% of your Base USDC deposit stays in your account as non-expiring universal credits across all 52+ models while unlocking 30-day discounted rates. See [malibu.tech/plans](https://malibu.tech/plans/).

## Links

- [Mint API Key (1M free tokens/day)](https://malibu.tech/console/keys/?ref=ghaisdk)
- [Model Catalog & Pricing](https://malibu.tech/models/)
- [TEE Verification](https://malibu.tech/verify/)
- [Agent Onboarding Skill](https://get.malibu.tech/skill.md)
