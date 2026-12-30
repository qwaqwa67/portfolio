/* Кто пишет пост. Есть ключ ANTHROPIC_API_KEY — Claude, нет ключа или Claude не ответил — бесплатная модель Cloudflare. */
import Anthropic from '@anthropic-ai/sdk';
import {betaJSONSchemaOutputFormat} from '@anthropic-ai/sdk/helpers/beta/json-schema';
import {RULES, SCHEMA, valid} from './post.mjs';

const CLAUDE = 'claude-opus-5-6';
const FREE = '@cf/google/gemma-4-26b-a4b-it';   // понимает картинки, входит в бесплатные 10 000 нейронов в день

async function claude(env, text, images) {
  const client = new Anthropic({apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_URL || undefined, timeout: 120_000, maxRetries: 1});
  const r = await client.beta.messages.parse({
    model: CLAUDE,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    thinking: {type: 'adaptive'},
    output_config: {effort: 'medium', format: betaJSONSchemaOutputFormat(SCHEMA)},
    system: RULES,
    messages: [{role: 'user', content: [
      ...images.map(i => ({type: 'image', source: {type: 'base64', media_type: i.type, data: i.data}})),
      {type: 'text', text},
    ]}],
  });
  if (r.stop_reason !== 'end_turn') throw new Error(`Claude: ${r.stop_reason}`);
  return r.parsed_output;
}

async function free(env, text, images) {
  const r = await env.AI.run(FREE, {
    messages: [
      {role: 'system', content: `${RULES}\n\nОтвечай только JSON по этой схеме:\n${JSON.stringify(SCHEMA)}`},
      {role: 'user', content: [
        ...images.map(i => ({type: 'image_url', image_url: {url: `data:${i.type};base64,${i.data}`}})),
        {type: 'text', text},
      ]},
    ],
    max_completion_tokens: 8000,
    response_format: {type: 'json_schema', json_schema: {name: 'posts', schema: SCHEMA, strict: true}},
  });
  const s = r?.choices?.[0]?.message?.content || '';
  return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
}

/* Две попытки: ответ не по схеме со второго раза обычно выходит */
async function twice(fn, ...a) {
  let err;
  for (let i = 0; i < 2; i++) try {
    const r = await fn(...a);
    if (valid(r)) return r;
    err = new Error('ответ не по схеме');
  } catch (e) { err = e; if (e instanceof Anthropic.APIError) break; }   // ошибки сети и лимитов SDK уже повторил сам
  throw err;
}

export async function write(env, text, images) {
  if (env.ANTHROPIC_API_KEY) try { return await twice(claude, env, text, images); } catch (e) {
    console.error('Claude не ответил:', e.message);
    const r = await twice(free, env, text, images);
    return {...r, note: `Claude не ответил, пост написала запасная модель, проверьте внимательнее. ${r.note}`.trim()};
  }
  return twice(free, env, text, images);
}
