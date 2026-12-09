import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MALIBU_DEFAULT_BASE_URL,
  MALIBU_FEATURED_MODELS,
  createMalibu,
  malibu,
} from '../dist/esm/index.js';

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function sseResponse(events) {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start(controller) {
      for (const event of events) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      }
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });
  return new Response(body, {
    status: 200,
    headers: { 'content-type': 'text/event-stream' },
  });
}

test('exports default provider and featured models without requiring key at import', () => {
  assert.equal(MALIBU_DEFAULT_BASE_URL, 'https://api.malibu.tech/v1');
  assert.equal(typeof malibu, 'function');
  assert.ok(MALIBU_FEATURED_MODELS.length >= 6);
  const model = malibu('deepseek/deepseek-v4.1-flash-uncensored');
  assert.equal(model.modelId, 'deepseek/deepseek-v4.1-flash-uncensored');
  assert.equal(model.provider, 'malibu.chat');
});

test('doGenerate sends request to https://api.malibu.tech/v1 with Bearer token and parses text', async () => {
  let seenUrl = '';
  let seenAuth = '';
  let seenBody = null;

  const provider = createMalibu({
    apiKey: 'mp_test_key',
    headers: { 'x-custom': 'yes' },
    fetch: async (url, init) => {
      seenUrl = String(url);
      const headers = new Headers(init?.headers);
      seenAuth = headers.get('authorization') ?? '';
      assert.equal(headers.get('x-custom'), 'yes');
      seenBody = JSON.parse(String(init?.body));
      return jsonResponse({
        id: 'chatcmpl-test',
        object: 'chat.completion',
        created: 1700000000,
        model: 'deepseek/deepseek-v4.1-flash',
        choices: [
          {
            index: 0,
            message: { role: 'assistant', content: 'Hello from Malibu' },
            finish_reason: 'stop',
          },
        ],
        usage: { prompt_tokens: 10, completion_tokens: 4, total_tokens: 14 },
      });
    },
  });

  const model = provider('deepseek/deepseek-v4.1-flash');
  const result = await model.doGenerate({
    prompt: [{ role: 'user', content: [{ type: 'text', text: 'Hi' }] }],
  });

  assert.equal(seenUrl, 'https://api.malibu.tech/v1/chat/completions');
  assert.equal(seenAuth, 'Bearer mp_test_key');
  assert.equal(seenBody.model, 'deepseek/deepseek-v4.1-flash');
  assert.equal(result.content[0].type, 'text');
  assert.equal(result.content[0].text, 'Hello from Malibu');
  assert.equal(result.usage.inputTokens.total, 10);
  assert.equal(result.usage.outputTokens.total, 4);
});

test('doGenerate forwards tools and parses tool-call responses', async () => {
  let seenBody = null;
  const provider = createMalibu({
    apiKey: 'mp_test_key',
    baseURL: 'https://api.malibu.tech/v1/',
    fetch: async (_url, init) => {
      seenBody = JSON.parse(String(init?.body));
      return jsonResponse({
        id: 'chatcmpl-tool',
        object: 'chat.completion',
        created: 1700000000,
        model: 'claude-sonnet-5-5',
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: null,
              tool_calls: [
                {
                  id: 'call_1',
                  type: 'function',
                  function: { name: 'getWeather', arguments: '{"city":"Tokyo"}' },
                },
              ],
            },
            finish_reason: 'tool_calls',
          },
        ],
      });
    },
  });

  const result = await provider('claude-sonnet-5-5').doGenerate({
    prompt: [{ role: 'user', content: [{ type: 'text', text: 'Tokyo weather?' }] }],
    tools: [
      {
        type: 'function',
        name: 'getWeather',
        description: 'Look up weather',
        inputSchema: {
          type: 'object',
          properties: { city: { type: 'string' } },
          required: ['city'],
        },
      },
    ],
  });

  assert.equal(seenBody.tools[0].function.name, 'getWeather');
  const toolCall = result.content.find((part) => part.type === 'tool-call');
  assert.ok(toolCall);
  assert.equal(toolCall.toolName, 'getWeather');
  assert.equal(toolCall.input, '{"city":"Tokyo"}');
});

test('doStream streams text deltas from Malibu SSE endpoint', async () => {
  const provider = createMalibu({
    apiKey: 'mp_test_key',
    fetch: async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      assert.equal(body.stream, true);
      assert.equal(body.stream_options?.include_usage, true);
      return sseResponse([
        {
          id: 'chatcmpl-stream',
          model: 'zai-org/glm-5.3-flash-uncensored',
          choices: [{ index: 0, delta: { role: 'assistant', content: 'Stream ' }, finish_reason: null }],
        },
        {
          id: 'chatcmpl-stream',
          model: 'zai-org/glm-5.3-flash-uncensored',
          choices: [{ index: 0, delta: { content: 'works' }, finish_reason: 'stop' }],
          usage: { prompt_tokens: 5, completion_tokens: 2, total_tokens: 7 },
        },
      ]);
    },
  });

  const { stream } = await provider('zai-org/glm-5.3-flash-uncensored').doStream({
    prompt: [{ role: 'user', content: [{ type: 'text', text: 'Say hi' }] }],
  });

  const parts = [];
  for await (const part of stream) {
    parts.push(part);
  }
  const text = parts
    .filter((p) => p.type === 'text-delta')
    .map((p) => p.delta)
    .join('');
  assert.equal(text, 'Stream works');
});

test('lazy MALIBU_API_KEY lookup fails only on call when missing', async () => {
  const prev = process.env.MALIBU_API_KEY;
  delete process.env.MALIBU_API_KEY;
  try {
    const provider = createMalibu({
      fetch: async () => jsonResponse({}),
    });
    await assert.rejects(
      () =>
        provider('gpt-6.2-astra').doGenerate({
          prompt: [{ role: 'user', content: [{ type: 'text', text: 'Hello' }] }],
        }),
      /MALIBU_API_KEY/,
    );
  } finally {
    if (prev !== undefined) process.env.MALIBU_API_KEY = prev;
  }
});
