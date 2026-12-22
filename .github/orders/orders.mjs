/* Бот заказов: раз в 10 минут (GitHub Actions, .github/workflows/orders.yml) смотрит новые заказы на сайты
   на Onliner Услугах, FL.ru, freelance.ru и Kwork и присылает их Илье в Telegram с ценой, похожим демо и готовым откликом.
   Цены берутся из src/_seo/site.cjs (PRICES), поэтому совпадают с сайтом.
   Секреты репозитория: TG_TOKEN (токен бота от @BotFather), TG_CHAT_ID (id Ильи, его даёт @userinfobot).
   Что уже отправлено — в .orders-state/state.json (между запусками хранится в кэше Actions).
   Локальная проверка без Telegram: DRY=1 node .github/orders/orders.mjs (печатает заказы за 48 часов). */
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const {PRICES} = createRequire(import.meta.url)(path.join(ROOT, 'src/_seo/site.cjs'));
const SITE = 'https://ilyaweb.by';
const DRY = !!process.env.DRY;
const TOKEN = process.env.TG_TOKEN || '';
const CHAT = process.env.TG_CHAT_ID || '';
const STATE_FILE = path.join(ROOT, '.orders-state/state.json');
const MAX_AGE_H = DRY ? 48 : 6;      // старше — не присылаем (если кэш потерялся, не завалит старьём)
const MAX_SEND = 8;                  // не больше сообщений за один запуск
const VER = 2;                       // версия набора источников: при росте один раз пишем Илье, что добавилось
const NEWS = {2: '➕ Добавил источники: биржу freelance.ru и рубрики Kwork «Вёрстка» и «Веб-дизайн». Заказы оттуда приходят так же, с ценой и готовым откликом.'};
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

/* ---------- что считаем заказом на сайт ---------- */
const SITE_W = 'сайт|лендинг|landing|интернет[- ]?магазин|визитк|одностраничник';
const CREATE = new RegExp(
  `(созда|сдела|разраб|нуж[еан]|требуе|изготов|запуст|собрат|ищу|под ключ|с нуля)[^.!?\\n]{0,50}(${SITE_W})` +
  `|(${SITE_W})[^.!?\\n]{0,40}(под ключ|с нуля|для|нуж)|^\\s*(${SITE_W})`, 'i');
const SKIP = /1с[- ]?битрикс|bitrix|битрикс|(?<![\wа-яё])1[сc](?![\wа-яё])|laravel|django|react native|мобильн\S* приложени|\bios\b|android|telegram[- ]?бот|чат[- ]?бот|парсер|маркетплейс|ozon|wildberries|отзыв|регистрац\S* на сайте|контент[- ]?менеджер|копирайт|наполнени|smm|таргет/i;
const DESIGN = /баннер|логотип|иконк|обложк|аватар|ролик|презентац|инфографик|креатив/i;   // в названии — нужна картинка, а не сайт
const FIX = /доработ|исправ|перенес|перенос|поддержк|правк|ускор|обнов/i;

/* направление по тексту заказа → строка PRICES (визитка, лендинг, запись, компания, магазин) */
const KIND = [
  [4, /интернет[- ]?магазин|магазин|корзин|woocommerce|продаж\S* товар|оплат\S* онлайн|e-?commerce/i],
  [2, /онлайн[- ]?запис|запис\S* (клиент|на при[её]м|к мастер|на заняти)|бронирован|расписани/i],
  [1, /лендинг|landing|одностранич|одн[ау] страниц|промо[- ]?страниц/i],
  [0, /визитк/i],
  [3, /корпоратив|сайт компании|многостранич|\d\s*[-–]?\s*\d*\s*стр|каталог/i],
];
/* сфера → демо (для ссылки «рабочий пример») */
const NICHE = [
  ['salon', 'для салона красоты', /салон|маникюр|ресниц|бров|барбер|парикмах|красот|косметолог|массаж|spa|спа/i],
  ['dental', 'для стоматологии', /стомат|зуб|клиник|медицин|врач/i],
  ['fitness', 'для фитнес-студии', /фитнес|трениров|танц|йог|растяжк|спортзал|тренаж/i],
  ['autoservice', 'для автосервиса', /автосервис|\bсто\b|шиномонт|автомастер|ремонт авто|автоподбор|детейлинг|автомойк|авто/i],
  ['flowers', 'для цветочного магазина', /цвет[оы]|букет|флорист/i],
  ['clothes', 'для магазина одежды', /одежд|обув|бренд одежды|fashion/i],
  ['pets', 'для зоомагазина', /зоо|корм|питом|груминг|ветеринар|собак|кошк/i],
  ['tiles', 'для магазина плитки', /плитк|керамогранит|стройматериал|сантехник/i],
  ['ceilings', 'для натяжных потолков', /потол/i],
  ['tutor', 'для учебного центра', /репетит|школ|курс|обучен|егэ|огэ|\bцт\b|преподава|учебн/i],
  ['photographer', 'для фотографа', /фотограф|фотосесс|фотостуди|видеограф|свадеб/i],
  ['house', 'для строительства домов', /строительств\S* (?:\S+ ){0,2}(?:дом|коттедж|бан)|строит\S* компани|каркасн\S* дом|домостро|коттедж|\sсруб|дом\S* из (?:бруса|газобетон|кирпич)/i],
  ['renovation', 'для ремонта и отделки', /ремонт|отделк|строит|дизайн интерьер|септик|канализац|клининг|уборк/i],
  ['bakery', 'для пекарни и кондитерской', /пекар|кондитер|торт|кафе|кофейн|ресторан|доставк\S* еды|еда/i],
  ['law', 'для юристов', /юрист|адвокат|бухгалт|аудит|консалт|прав[оа]|нотари/i],
  ['furniture', 'для мебели на заказ', /мебел|кухн|шкаф|столяр|диван/i],
];

/* ---------- утилиты ---------- */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clean = s => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»')
  .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&#8381;/g, '₽').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const num = n => Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 60 ? `${m} мин назад` : `${Math.round(m / 60)} ч назад`; };
async function get(url, json, headers = {}, tries = 2) {
  const r = await fetch(url, {headers: {'User-Agent': UA, 'Accept-Language': 'ru-RU,ru;q=0.9', ...(json ? {Accept: 'application/json'} : {}), ...headers}, signal: AbortSignal.timeout(25000)});
  if (!r.ok) {
    if (tries > 1 && (r.status === 403 || r.status === 429 || r.status >= 500)) { await new Promise(f => setTimeout(f, 5000)); return get(url, json, headers, tries - 1); }
    throw new Error(`${r.status} ${url}`);
  }
  return json ? r.json() : r.text();
}

/* ---------- источники ---------- */
async function onliner() {
  const urls = ['https://s.api.onliner.by/tasks?sections[]=developer&status[]=active',
                'https://s.api.onliner.by/tasks?sections[]=webdesign&status[]=active',
                'https://s.api.onliner.by/tasks?status[]=active'];
  const out = new Map();
  for (const u of urls) for (const t of (await get(u, true)).tasks || []) {
    const sec = t.section?.slug || '';
    out.set(t.id, {src: 'Onliner', by: true, id: 'on' + t.id, url: t.html_url, title: clean(t.title), desc: clean(t.description),
      time: Date.parse(t.created_at), offers: t.proposals_qty, town: t.location?.town || '',
      budget: t.price ? {amount: +t.price.amount, cur: t.price.currency} : null, siteSection: sec === 'developer' || sec === 'webdesign'});
  }
  return [...out.values()];
}
async function fl() {
  const s = await get('https://www.fl.ru/rss/all.xml?category=2');
  const OK = /под ключ|Лендинг|Интернет-магазин|Корпоративный|Сайт-каталог|Wap\/PDA|Дизайн сайтов|Тильда|Конструктор/i;
  return [...s.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
    const f = k => clean((it.match(new RegExp(`<${k}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${k}>`)) || [])[1]);
    let title = f('title'); const link = f('link'); const cat = f('category');
    const b = title.match(/\(Бюджет:\s*([\d\s]+)\s*₽/);
    title = title.replace(/\s*\((Бюджет:[^)]*|для всех)\)\s*$/, '').trim();
    return {src: 'FL.ru', by: false, id: 'fl' + (link.match(/projects\/(\d+)/) || [])[1], url: link, title, desc: f('description'),
      time: Date.parse(f('pubDate')), offers: null, cat, budget: b ? {amount: +b[1].replace(/\s/g, ''), cur: 'RUB'} : null, siteSection: OK.test(cat)};
  }).filter(x => x.siteSection);
}
async function freelanceRu() {   // 4 — «Веб-разработка и IT», 40 — «Дизайн и Брендинг»
  const s = await get('https://freelance.ru/task?c%5B%5D=4&c%5B%5D=40');
  return [...s.matchAll(/<article class="task-card">([\s\S]*?)<\/article>/g)].map(([, a]) => {
    const t = a.match(/task-card__title-link" href="\/task\/view\/(\d+)" title="([^"]*)"/);
    if (!t) return null;
    const d = a.match(/title="(\d\d)\.(\d\d)\.(\d{4}) (\d\d):(\d\d)"/);     // время публикации, Москва
    const com = a.match(/fa-comments[\s\S]*?<strong>(\d+)/);
    const b = clean((a.match(/task-card__budget[^"]*">([\s\S]*?)<\/div>/) || [])[1]).match(/(\d[\d\s]*)\s*₽/);
    return {src: 'freelance.ru', by: false, id: 'fr' + t[1], url: `https://freelance.ru/task/view/${t[1]}`, title: clean(t[2]),
      desc: clean((a.match(/task-card__desc">([\s\S]*?)<\/p>/) || [])[1]).replace(/\.\.\.$/, '…'),
      time: d ? Date.parse(`${d[3]}-${d[2]}-${d[1]}T${d[4]}:${d[5]}:00+03:00`) : 0,
      offers: com ? +com[1] : null, budget: b ? {amount: +b[1].replace(/\s/g, ''), cur: 'RUB'} : null, siteSection: false};
  }).filter(Boolean);
}
/* Kwork: 37 — «Создание сайта», 79 — «Вёрстка» (весь раздел про сайты), 24 — «Веб и мобильный дизайн» (только если просят сайт) */
async function kwork() {
  const out = new Map();
  for (const [c, siteSection] of [[37, true], [79, true], [24, false]]) for (const o of await kworkCat(c, siteSection)) out.set(o.id, o);
  return [...out.values()];
}
async function kworkCat(c, siteSection) {
  const s = await get(`https://kwork.ru/projects?c=${c}`);
  const i = s.indexOf('window.stateData'); const j = s.indexOf('=', i) + 1;
  let depth = 0, k = j, start = -1;      // вырезаем JSON-объект по скобкам
  for (; k < s.length; k++) {
    const c = s[k];
    if (c === '"') { for (k++; k < s.length && s[k] !== '"'; k++) if (s[k] === '\\') k++; continue; }
    if (c === '{') { if (depth++ === 0) start = k; } else if (c === '}' && --depth === 0) break;
  }
  const d = JSON.parse(s.slice(start, k + 1));
  return (d.wantsListData?.wants || []).map(w => ({src: 'Kwork', by: false, id: 'kw' + w.id, url: `https://kwork.ru/projects/${w.id}`,
    title: clean(w.name), desc: clean(w.description), time: Date.parse((w.date_create || '').replace(' ', 'T') + '+03:00'),
    offers: +w.kwork_count || 0, budget: w.priceLimit ? {amount: +w.priceLimit, max: +w.possiblePriceLimit || 0, cur: 'RUB'} : null, siteSection}));
}
const SOURCES = {Onliner: onliner, 'FL.ru': fl, 'freelance.ru': freelanceRu, Kwork: kwork};

/* ---------- разбор заказа и текст отклика ---------- */
let RUB = 0;   // сколько RUB в 1 BYN (курс НБРБ)
const rub = byn => Math.max(500, Math.round(byn * RUB / 500) * 500);
const money = (byn, by) => by || !RUB ? `${num(byn)} BYN` : `${num(rub(byn))} ₽`;
function analyse(o) {
  const text = `${o.title}\n${o.desc}`;
  if (SKIP.test(text)) return null;
  const create = CREATE.test(text);
  if (o.offers > 40) return null;                                  // уже разобрали
  if (FIX.test(o.title) && !CREATE.test(o.title)) return null;     // доработка, перенос, правки — не новый сайт
  if (DESIGN.test(o.title)) return null;
  if (!create && !o.siteSection) return null;
  if (!create && !new RegExp(SITE_W, 'i').test(text)) return null;
  const kind = (KIND.find(([, re]) => re.test(text)) || [null])[0];
  const niche = NICHE.find(([, , re]) => re.test(text));
  return {kind, niche};
}
function reply(o, a) {
  const p = a.kind == null ? null : PRICES[a.kind];
  const demo = a.niche ? `Вот мой рабочий пример сайта ${a.niche[1]}: ${SITE}/${a.niche[0]}/ — там всё можно понажимать.`
    : `Мои рабочие примеры: ${SITE}/raboty/ — там всё можно понажимать.`;
  const price = p ? `${p[0]} — от ${money(p[2], o.by)}.`
    : `Сайт-визитка — от ${money(PRICES[0][2], o.by)}, лендинг — от ${money(PRICES[1][2], o.by)}, сайт компании — от ${money(PRICES[3][2], o.by)}.`;
  return ['Здравствуйте! Меня зовут Илья, я делаю сайты для малого бизнеса.', demo, price,
    'В цене: адаптив под телефон, кнопки мессенджеров, форма заявки с уведомлением в Telegram, базовое SEO и микроразметка. Если нужно — личный кабинет клиента и кабинет владельца со статистикой.',
    o.by ? '' : 'Работаю по безопасной сделке, оплата по этапам.',
    `Все работы и цены: ${SITE}. Расскажите чуть подробнее о задаче — назову точную стоимость и срок.`].filter(Boolean).join(' ');
}
function card(o, a, old) {
  const p = a.kind == null ? null : PRICES[a.kind];
  const head = [`<b>${esc(o.src)}</b>`, o.town && esc(o.town), o.offers != null && `откликов: ${o.offers}`, ago(o.time)].filter(Boolean).join(' · ');
  let budget = 'не указан';
  if (o.budget) budget = `${num(o.budget.amount)} ${o.budget.cur === 'BYN' ? 'BYN' : '₽'}` + (o.budget.max > o.budget.amount ? ` (допустимо до ${num(o.budget.max)} ₽)` : '');
  const min = p ? p[2] : PRICES[0][2];
  const cheap = o.budget && (o.budget.cur === 'BYN' ? o.budget.amount : RUB ? (o.budget.max || o.budget.amount) / RUB : 1e9) < min;
  let desc = o.desc.length > 600 ? o.desc.slice(0, 600).replace(/\s+\S*$/, '') + '…' : o.desc;
  return [
    `${old ? '🗂 Для примера (уже не новый)' : '🆕 Новый заказ'} · ${head}`,
    `<b>${esc(o.title)}</b>`,
    desc && esc(desc),
    `💰 Бюджет: ${budget}` + (cheap ? '\n⚠️ Бюджет ниже твоего прайса' : ''),
    `🎯 ${p ? `${esc(p[0])} — от ${money(p[2], o.by)}` : 'Тип сайта неясен — уточни'}` + (a.niche ? ` · демо: ${SITE}/${a.niche[0]}/` : ''),
    'Отклик (нажми на текст, чтобы скопировать):',
    `<pre>${esc(reply(o, a))}</pre>`,
  ].filter(Boolean).join('\n\n').slice(0, 4000);
}

/* ---------- Telegram ---------- */
async function tg(text, url) {
  if (DRY || !TOKEN || !CHAT) { console.log('\n' + '='.repeat(60) + '\n' + text.replace(/<[^>]+>/g, '') + (url ? `\n[${url}]` : '')); return true; }
  const body = {chat_id: CHAT, text, parse_mode: 'HTML', disable_web_page_preview: true};
  if (url) body.reply_markup = {inline_keyboard: [[{text: 'Открыть заказ', url}]]};
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body), signal: AbortSignal.timeout(20000)});
  const j = await r.json().catch(() => ({}));
  if (!j.ok) console.log('Telegram не принял сообщение:', r.status, j.description || '');
  return !!j.ok;
}

/* ---------- запуск ---------- */
async function main() {
  if (!DRY && (!TOKEN || !CHAT)) {   // бот не настроен: только проверяем, что источники читаются
    console.log('Нет секретов TG_TOKEN и TG_CHAT_ID — проверяю источники и выхожу.');
    for (const [name, fn] of Object.entries(SOURCES)) try { console.log(`${name}: ${(await fn()).length}`); } catch (e) { console.log(`${name}: ошибка ${e.message}`); }
    return;
  }
  let st = {seen: {}, src: {}};
  try { st = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch {}
  const first = !st.started && !DRY;
  try { const r = await get('https://api.nbrb.by/exrates/rates/RUB?parammode=2', true); RUB = r.Cur_Scale / r.Cur_OfficialRate; } catch (e) { console.log('Курс НБРБ:', e.message); }

  const now = Date.now(); let all = [];
  for (const [name, fn] of Object.entries(SOURCES)) {
    const s = st.src[name] ||= {}; s.since ||= now;
    try { const l = await fn(); all = all.concat(l); s.ok = now; console.log(`${name}: ${l.length}`); }
    catch (e) {
      console.log(`${name}: ошибка ${e.message}`);
      if (!DRY && now - (s.ok || s.since) > 12 * 3600e3 && now - (s.warn || 0) > 24 * 3600e3) {
        await tg(`⚠️ Уже больше 12 часов не получается прочитать заказы с ${esc(name)} (${esc(e.message.slice(0, 120))}). Остальные источники работают.`); s.warn = now;
      }
    }
  }
  const found = all.map(o => ({o, a: analyse(o)})).filter(x => x.a && x.o.time && now - x.o.time < (first ? 48 : MAX_AGE_H) * 3600e3)
    .sort((x, y) => y.o.time - x.o.time);

  if (first) {   // первый запуск: здороваемся, показываем до 3 свежих примеров, остальное считаем просмотренным
    await tg(`✅ Бот заказов запущен.\n\nКаждые 10 минут смотрю новые заказы на сайты на Onliner Услугах, FL.ru, freelance.ru и Kwork и сразу присылаю сюда: бюджет, похожее демо, цену по твоему прайсу и готовый отклик.\n\nКто откликнулся в первые минуты, того выбирают чаще — открывай сразу.`);
    for (const {o, a} of found.slice(0, 3)) await tg(card(o, a, true), o.url);
    for (const o of all) st.seen[o.id] = now;
    st.started = now; st.v = VER;
  } else {
    for (let v = (st.v || 1) + 1; v <= VER; v++) if (NEWS[v] && !DRY) await tg(NEWS[v]);
    st.v = VER;
    let sent = 0; const fresh = found.filter(x => !st.seen[x.o.id]);
    for (const {o, a} of fresh) {
      if (sent >= MAX_SEND) break;
      if (await tg(card(o, a), o.url)) { st.seen[o.id] = now; sent++; }
    }
    if (fresh.length > sent && !DRY) await tg(`Ещё ${fresh.length - sent} заказ(ов) пришлю в следующий раз.`);
    for (const o of all) if (!found.some(x => x.o.id === o.id)) st.seen[o.id] ||= now;   // неподходящие тоже помечаем
    console.log(`Подходящих новых: ${fresh.length}, отправлено: ${sent}`);
  }
  for (const [k, t] of Object.entries(st.seen)) if (now - t > 14 * 86400e3) delete st.seen[k];
  if (!DRY) { fs.mkdirSync(path.dirname(STATE_FILE), {recursive: true}); fs.writeFileSync(STATE_FILE, JSON.stringify(st)); }
}
main().catch(e => { console.log('Ошибка:', e.stack || e); });
