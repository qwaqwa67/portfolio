import test from 'node:test';
import assert from 'node:assert/strict';
import {render, valid} from './post.mjs';
import {write} from './ai.mjs';

const P = {headline: '💸 Штраф на складе', body: 'Списали **1 500 ₽** за <брак> & «пик».', quote: '«Никто ничего не объяснил»', names_changed: true, question: 'А у вас так было? 👇'};
const answer = o => ({choices: [{message: {content: '```json\n' + JSON.stringify(o) + '\n```'}}]});

test('пост: разметка, экранирование, подпись', () => {
  assert.equal(render(P), [
    '<b>💸 Штраф на складе</b>', 'Списали <b>1 500 ₽</b> за &lt;брак&gt; &amp; «пик».', '<i>«Никто ничего не объяснил»</i>',
    '<i>Имена изменены</i>', 'А у вас так было? 👇',
    '<a href="https://max.ru/channel_wbjobnews">WB Job | Новости сотрудников</a>\n<a href="https://max.ru/id540134012007_bot?start=klw6TZyr0vU2cA">Прислать пост</a>',
  ].join('\n\n'));
  assert.ok(!render({...P, quote: '', names_changed: false}).includes('<i>'));
});

test('проверка ответа модели', () => {
  assert.ok(valid({posts: [P], note: ''}));
  assert.ok(!valid({posts: [], note: ''}));
  assert.ok(!valid({posts: [{headline: 'x'}], note: ''}));
});

test('без ключа Claude пишет бесплатная модель, плохой ответ повторяется', async () => {
  let n = 0;
  const env = {AI: {run: async (m, b) => {
    assert.equal(b.messages[1].content[0].image_url.url, 'data:image/jpeg;base64,QUJD');
    return n++ ? answer({posts: [P], note: ''}) : {choices: [{message: {content: 'извините'}}]};
  }}};
  assert.equal((await write(env, 'текст', [{type: 'image/jpeg', data: 'QUJD'}])).posts.length, 1);
  assert.equal(n, 2);
});
