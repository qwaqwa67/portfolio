/* Бот для постов в MAX: Илья присылает сырой текст или скриншоты, бот возвращает готовый пост.
   Работает на Cloudflare Workers, Telegram сам присылает сюда сообщения (webhook), поэтому ответ приходит сразу.
   Секреты: TG_TOKEN, TG_CHAT_ID (бот отвечает только этому чату), WEBHOOK_SECRET (его считает deploy.mjs), ANTHROPIC_API_KEY (по желанию). */
import {DurableObject} from 'cloudflare:workers';
import {write} from './ai.mjs';
import {esc, render} from './post.mjs';

const WAIT = 2000;                 // ждём, не придёт ли ещё часть: альбом и длинный текст Telegram делит на несколько сообщений
const MAX_IMG = 10;
const MAX_SIZE = 5e6;
const LAST_TTL = 24 * 3600e3;      // сколько помним прошлый пост для просьб «сделай короче»
const HELP = 'Пришлите сырой текст, письмо читателя или скриншоты, и я верну готовый пост с форматированием и ссылками.\n\n' +
  'Чтобы поправить пост, напишите, что изменить, например «короче» или «другой заголовок». Старый пост можно поправить, ответив на него.';

export default {
  async fetch(req, env) {
    if (req.method !== 'POST' || !env.WEBHOOK_SECRET || req.headers.get('X-Telegram-Bot-Api-Secret-Token') !== env.WEBHOOK_SECRET)
      return new Response('Not found', {status: 404});
    const {update_id, message} = await req.json();
    if (message && String(message.chat.id) === String(env.TG_CHAT_ID))
      await env.CHAT.get(env.CHAT.idFromName('chat')).add(update_id, message);
    return new Response('ok');
  },
};

export class Chat extends DurableObject {
  async add(id, message) {
    const st = this.ctx.storage, seen = (await st.get('seen')) || [];
    if (seen.includes(id)) return;   // Telegram повторяет сообщение, если не дождался ответа
    await st.put({seen: [...seen, id].slice(-50), [`m:${String(message.message_id).padStart(12, '0')}`]: message});
    await st.setAlarm(Date.now() + WAIT);
  }

  async alarm() {
    const st = this.ctx.storage, batch = await st.list({prefix: 'm:'});
    if (!batch.size) return;
    const typing = () => this.tg('sendChatAction', {action: 'typing'}).catch(() => {});
    typing();
    const timer = setInterval(typing, 4500);
    try { await this.answer([...batch.values()]); } catch (e) {
      console.error('Ошибка:', e.stack || e);
      const limit = /neuron|4006|daily free allocation/i.test(e.message);
      await this.say(limit ? '⚠️ Бесплатный дневной лимит закончился. Он обновится в 03:00 по Минску и Москве.'
        : '⚠️ Не получилось сделать пост. Пришлите материал ещё раз через минуту.').catch(() => {});
    } finally {
      clearInterval(timer);
      await st.delete([...batch.keys()]);
    }
  }

  async answer(messages) {
    if (messages.every(m => /^\/(start|help)\b/.test(m.text || ''))) return this.say(HELP);
    const parts = [], images = []; let replied = '', skipped = '';
    for (const m of messages) {
      if (m.reply_to_message?.text) replied = m.reply_to_message.text;
      const text = m.text || m.caption; if (text && !/^\/(start|help)\b/.test(text)) parts.push(text);
      const video = m.video || m.animation || m.video_note, doc = m.document;
      if (video) parts.push('[приложено видео, тебе виден только один его кадр]');
      const pic = m.photo ? m.photo.filter(p => Math.max(p.width, p.height) <= 2000).at(-1)
        : /^image\/(jpeg|png|webp)$/.test(doc?.mime_type) && doc.file_size <= MAX_SIZE ? {...doc, type: doc.mime_type}
        : (video || doc)?.thumbnail;
      if (pic && images.length < MAX_IMG) images.push(await this.file(pic));
      else if (pic) skipped = `Взял только первые ${MAX_IMG} картинок.`;
      if (m.voice || m.audio) skipped = 'Голосовые и аудио не слушаю, пришлите текстом.';
    }
    if (!parts.length && !images.length) return this.say(skipped || HELP);

    const last = await this.ctx.storage.get('last');
    const before = replied || (last && Date.now() - last.time < LAST_TTL ? JSON.stringify(last.posts) : '');
    const prompt = [
      before && `<прошлый_пост>\nНужен, только если редактор просит правку.\n${before}\n</прошлый_пост>`,
      `<сообщение_редактора картинок="${images.length}">\n${parts.join('\n\n') || '(только картинки)'}\n</сообщение_редактора>`,
    ].filter(Boolean).join('\n\n');

    const r = await write(this.env, prompt, images);
    for (const p of r.posts) await this.say(render(p));   // пост отдельным сообщением, чтобы копировать целиком
    if (r.posts.length) await this.ctx.storage.put('last', {time: Date.now(), posts: r.posts});
    const note = [r.note.trim(), skipped].filter(Boolean).join('\n');
    if (note) await this.say(`📝 ${esc(note)}`);
  }

  async file({file_id, type}) {
    const {file_path} = await this.tg('getFile', {file_id});
    const r = await fetch(`${this.api}/file/bot${this.env.TG_TOKEN}/${file_path}`, {signal: AbortSignal.timeout(30_000)});
    if (!r.ok) throw new Error(`файл из Telegram: ${r.status}`);
    return {type: type || 'image/jpeg', data: Buffer.from(await r.arrayBuffer()).toString('base64')};
  }

  say(text) { return this.tg('sendMessage', {text, parse_mode: 'HTML', link_preview_options: {is_disabled: true}}); }

  get api() { return this.env.TG_API || 'https://api.telegram.org'; }

  async tg(method, body) {
    const r = await fetch(`${this.api}/bot${this.env.TG_TOKEN}/${method}`, {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({chat_id: this.env.TG_CHAT_ID, ...body}), signal: AbortSignal.timeout(20_000),
    });
    const j = await r.json();
    if (!j.ok) throw new Error(`Telegram ${method}: ${j.description}`);
    return j.result;
  }
}
