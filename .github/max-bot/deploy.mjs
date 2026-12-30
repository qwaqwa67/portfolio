/* Выкладка бота (её запускает .github/workflows/max-bot.yml): wrangler deploy, секреты, адрес бота в Telegram. */
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const {TG_TOKEN, TG_CHAT_ID, ANTHROPIC_API_KEY, CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID} = process.env;
const missing = Object.entries({TG_TOKEN, TG_CHAT_ID, CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID}).filter(([, v]) => !v).map(([k]) => k);
if (missing.length) { console.log(`::error::Бот не выложен, в секретах репозитория не хватает: ${missing.join(', ')}`); process.exit(1); }

const WEBHOOK_SECRET = createHash('sha256').update(`max-bot:${TG_TOKEN}`).digest('hex');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'max-bot-')), secrets = path.join(dir, 'secrets.json'), out = path.join(dir, 'out.ndjson');
fs.writeFileSync(secrets, JSON.stringify({TG_TOKEN, TG_CHAT_ID, WEBHOOK_SECRET, ...(ANTHROPIC_API_KEY && {ANTHROPIC_API_KEY})}), {mode: 0o600});
try {
  execFileSync('npx', ['wrangler', 'deploy', '--secrets-file', secrets], {stdio: 'inherit', env: {...process.env, WRANGLER_OUTPUT_FILE_PATH: out}});
} finally { fs.rmSync(secrets, {force: true}); }
const url = fs.readFileSync(out, 'utf8').trim().split('\n').map(l => JSON.parse(l)).find(l => l.type === 'deploy')?.targets?.find(t => /workers\.dev/.test(t));
if (!url) { console.log('::error::Cloudflare не дал адрес workers.dev. Откройте в Cloudflare раздел Workers & Pages и запустите выкладку ещё раз.'); process.exit(1); }

async function tg(method, body = {}) {
  const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/${method}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  const j = await r.json();
  if (!j.ok) throw new Error(`Telegram ${method}: ${j.description}`);
  return j.result;
}
const hook = url.startsWith('http') ? url : `https://${url}`;
const first = (await tg('getWebhookInfo')).url !== hook;
await tg('setWebhook', {url: hook, secret_token: WEBHOOK_SECRET, allowed_updates: ['message'], max_connections: 1, drop_pending_updates: first});
if (first) await tg('sendMessage', {chat_id: TG_CHAT_ID, text: '✅ Теперь я делаю посты для MAX. Пришлите сырой текст или скриншот, и я верну готовый пост. Заказы на сайты больше не присылаю.'});
console.log('Бот выложен и подключён к Telegram.');
