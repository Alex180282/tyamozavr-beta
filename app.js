(() => {
'use strict';
// ---------- utils ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#view');
const tabsEl = $('#tabs');
function capHtml(im) {
  let c = esc(im.caption);
  const a = (txt, url) => { c = c.replace(esc(txt), `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(txt)}</a>`); };
  if (im.lic_name && im.lic_url) a(im.lic_name, im.lic_url);
  if (im.url) a('Wikimedia Commons', im.url);
  return c;
}
function srcBlock(t) {
  let h = '';
  if (t.image) h += `<figure class="src-img" data-act="zoom" role="button" tabindex="0" aria-label="Збільшити зображення"><img src="${esc(t.image.src)}?v=${CAT.version}" alt="${esc(t.image.alt || t.image.caption || 'Ілюстрація до завдання')}" loading="lazy">${t.image.caption ? `<figcaption>${capHtml(t.image)}</figcaption>` : ''}</figure>`;
  if (t.source_text) h += `<blockquote class="src">${esc(t.source_text)}${t.source_ref ? `<cite>${esc(t.source_ref)}</cite>` : ''}</blockquote>`;
  return h;
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])).replace(/ – /g, ' – ');
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
const bonesTxt = n => n + ' ' + plural(n, 'кісточка', 'кісточки', 'кісточок');
const tasksTxt = n => n + ' ' + plural(n, 'завдання', 'завдання', 'завдань');
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const DAY0 = Date.UTC(2026, 0, 1);
const dn = (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - DAY0) / 864e5);
const TD = () => dn();
const dayLabel = n => { const d = new Date(DAY0 + n * 864e5); return d.getUTCDate() + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }

// ---------- constants ----------
const SUBJ = {
  uk_lang: {name: 'Українська мова', short: 'Українська', tint: 'mint', max: 45},
  history: {name: 'Історія України', short: 'Історія', tint: 'butter', max: 54},
  math: {name: 'Математика', short: 'Математика', tint: 'peach', max: 32},
  geo: {name: 'Географія', short: 'Географія', tint: 'peach', max: 46},
  en: {name: 'Англійська мова', short: 'Англійська', tint: 'mint', max: 32},
};
// префікси кодів: ІУ-05.2 – тема/підтема, IU-05.2-07 – завдання
const PREF = {UM: 'УМ', IU: 'ІУ', GE: 'ГЕ', EN: 'АН', MA: 'МА'};
const TYPE_NAME = {single: 'одна правильна відповідь', matching: 'відповідність', sequence: 'послідовність', multi3: 'три правильні відповіді', short: 'коротка відповідь числом'};
// набори з англійської: спільний текст і кілька пунктів по 1 балу
const SET_NAME = {read: 'читання, вибір відповіді', texts: 'читання, відповідність', gaps: 'пропущені частини тексту', cloze: 'текст з пропусками'};
// предмет на вибір: на НМТ складають один, тож інший можна сховати (S.elect: 'geo' | 'en' | 'both' | 'none' | '' – ще не питали)
const ELECTIVE = ['geo', 'en'];
const mySubj = () => Object.keys(SUBJ).filter(k => !ELECTIVE.includes(k) || !S.elect || S.elect === 'both' || S.elect === k);
const typeName = t => t.type === 'set' ? SET_NAME[t.mode] : TYPE_NAME[t.type];
const LEVELS = [[0, 'Яйце'], [100, 'Тріщинка'], [300, 'Малюк'], [700, 'Підліток'], [1500, 'Тямозавр'], [3000, 'Мудрозавр'], [6000, 'Легенда НМТ']];
const OUTFITS = [
  {id: 'glasses', name: 'Окуляри', lvl: 1},
  {id: 'scarf', name: 'Шарф', lvl: 2},
  {id: 'bow', name: 'Метелик', lvl: 3},
  {id: 'cap', name: 'Академічна шапочка', lvl: 4},
];
const INTERVALS = [1, 3, 7, 14];
const PRAISE = ['Так!', 'Влучно!', 'Саме так!', 'Є!', 'Чудово!', 'Точно!'];
// звертання: S.sex – 'm' (хлопець), 'f' (дівчина), 'n' (не важливо), '' (ще не питали)
const sx = (m, f, n) => S.sex === 'm' ? m : S.sex === 'f' ? f : n;
const gtxt = s => s.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => S.sex === 'f' ? f : m);
const praise = () => rnd(PRAISE.concat(sx(['Ти впорався!', 'Так тримати, друже!'], ['Ти впоралася!', 'Так тримати, подруго!'], [])));
// клас: історію з 1945 року (ІУ-26 і далі) проходять в 11 класі, тож учням 10 класу і молодшим план її не дає.
// Мову до НМТ вивчають до 9 класу включно, тож вона не обмежується.
// S.grade: 10 (10 клас або молодший), 11, 12 (школу закінчено), 0 – не вказано
const gradeOf = code => /^ІУ-(2[6-9]|3\d)/.test(String(code)) ? 11 : 0;
const studied = code => S.grade !== 10 || gradeOf(code) < 11;
const GRADES = [[10, '10 клас або молодший'], [11, '11 клас'], [12, 'Школу вже закінчено']];
const JOKES = [
  'Ще кілька таких – і я вилуплюся вдруге.',
  'Ця відповідь смачніша за кісточку. Майже.',
  'Записую в щоденник: людина знову права.',
  'Мій прапрадід бачив метеорит. А я бачу твої правильні відповіді.',
  'Тихо, не лякай екзаменатора своєю тямою.',
  'Дай п\'ять! Ну гаразд, три: більше пальців на лапі в мене немає.',
]
// жарти з data/jokes.json; показані запам'ятовуємо в S.jk, тож жоден не повториться, доки не вичерпаються всі
let JK = null;
async function loadJokes() { try { JK = await getJSON('data/jokes.json?v=' + CAT.version); } catch (e) { JK = null; } }
function pickJoke(subj) {
  if (!S.set.jokes) return '';
  const pool = JK ? [...JK.g, ...((subj === 'history' ? JK.h : subj === 'uk_lang' ? JK.u : subj === 'geo' ? JK.e : subj === 'en' ? JK.a : []) || [])] : JOKES.map((x, i) => ['f' + i, x]);
  const seen = new Set(S.jk || []);
  const all = pool.filter(j => !j[1].includes('{') || S.sex === 'm' || S.sex === 'f');
  let c = all.filter(j => !seen.has(j[0]));
  if (!c.length) { const ids = new Set(all.map(j => j[0])); S.jk = (S.jk || []).filter(id => !ids.has(id)); c = all; }
  const j = c[Math.floor(Math.random() * c.length)];
  S.jk = (S.jk || []).concat(j[0]);
  return gtxt(j[1]);
}
const SVG = {"yay": "<svg role=\"img\" aria-label=\"Тямозавр радіє і стрибає\" viewBox=\"0 0 160 160\"><g class=\"d-body\"><g stroke=\"#111111\" stroke-width=\"4\" stroke-linecap=\"round\"><path d=\"M14 36l12 8\"></path><path d=\"M8 66h14\"></path><path d=\"M150 24l-12 9\"></path><path d=\"M154 56h-12\"></path></g><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"><path d=\"M50 110C32 116 18 110 12 96c12 8 24 8 40 2z\" fill=\"#3A86FF\"></path><path d=\"M58 84L44 80L52 96Z\" fill=\"#FF3B3B\"></path><ellipse cx=\"62\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#2F6FD6\"></ellipse><ellipse cx=\"94\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#2F6FD6\"></ellipse><ellipse cx=\"78\" cy=\"104\" rx=\"30\" ry=\"28\" fill=\"#3A86FF\"></ellipse><path d=\"M66 36L64 20L78 30Z\" fill=\"#FF3B3B\"></path><path d=\"M80 30L86 14L94 28Z\" fill=\"#FF3B3B\"></path><path d=\"M96 28L106 14L110 29Z\" fill=\"#FF3B3B\"></path></g><ellipse cx=\"84\" cy=\"110\" rx=\"16\" ry=\"17\" fill=\"#FFE08A\"></ellipse><path d=\"M52 94C40 88 30 76 28 62\" stroke=\"#111111\" stroke-width=\"11\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M52 94C40 88 30 76 28 62\" stroke=\"#3A86FF\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M104 92c14-6 24-16 28-30\" stroke=\"#111111\" stroke-width=\"11\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M104 92c14-6 24-16 28-30\" stroke=\"#3A86FF\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"></path><ellipse cx=\"92\" cy=\"56\" rx=\"34\" ry=\"28\" fill=\"#3A86FF\" stroke=\"#111111\" stroke-width=\"3.5\"></ellipse><g class=\"d-eyes\"><ellipse cx=\"84\" cy=\"48\" rx=\"8\" ry=\"10\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"></ellipse><ellipse cx=\"106\" cy=\"46\" rx=\"8\" ry=\"10\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"></ellipse><circle cx=\"86\" cy=\"50\" r=\"4.5\" fill=\"#111111\"></circle><circle cx=\"108\" cy=\"48\" r=\"4.5\" fill=\"#111111\"></circle></g><path d=\"M86 64Q98 92 114 62Z\" fill=\"#111111\" stroke=\"#111111\" stroke-width=\"2\" stroke-linejoin=\"round\"></path><ellipse cx=\"100\" cy=\"74\" rx=\"6\" ry=\"3.5\" fill=\"#FF3B3B\"></ellipse></g></svg>", "oops": "<svg role=\"img\" aria-label=\"Тямозавр тримає табличку Не біда\" viewBox=\"0 0 160 160\"><g class=\"d-body\"><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"><path d=\"M50 110C32 116 18 110 12 96c12 8 24 8 40 2z\" fill=\"#3A86FF\"></path><path d=\"M58 84L44 80L52 96Z\" fill=\"#FF3B3B\"></path><ellipse cx=\"62\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#2F6FD6\"></ellipse><ellipse cx=\"94\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#2F6FD6\"></ellipse><ellipse cx=\"78\" cy=\"104\" rx=\"30\" ry=\"28\" fill=\"#3A86FF\"></ellipse><path d=\"M66 36L64 20L78 30Z\" fill=\"#FF3B3B\"></path><path d=\"M80 30L86 14L94 28Z\" fill=\"#FF3B3B\"></path><path d=\"M96 28L106 14L110 29Z\" fill=\"#FF3B3B\"></path></g><ellipse cx=\"92\" cy=\"56\" rx=\"34\" ry=\"28\" fill=\"#3A86FF\" stroke=\"#111111\" stroke-width=\"3.5\"></ellipse><path d=\"M77 39l12-4\" stroke=\"#111111\" stroke-width=\"3.5\" stroke-linecap=\"round\"></path><path d=\"M101 34l12 4\" stroke=\"#111111\" stroke-width=\"3.5\" stroke-linecap=\"round\"></path><g class=\"d-eyes\"><ellipse cx=\"84\" cy=\"50\" rx=\"7\" ry=\"8\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"></ellipse><ellipse cx=\"106\" cy=\"48\" rx=\"7\" ry=\"8\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"></ellipse><circle cx=\"85\" cy=\"52\" r=\"3.8\" fill=\"#111111\"></circle><circle cx=\"107\" cy=\"50\" r=\"3.8\" fill=\"#111111\"></circle></g><path d=\"M92 66q8 6 16 0\" stroke=\"#111111\" stroke-width=\"3.5\" stroke-linecap=\"round\" fill=\"none\"></path><rect x=\"50\" y=\"94\" width=\"70\" height=\"32\" rx=\"4\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3.5\"></rect><text x=\"85\" y=\"115\" text-anchor=\"middle\" font-family=\"Rubik, sans-serif\" font-size=\"12\" fill=\"#111111\">Не біда!</text><circle cx=\"50\" cy=\"110\" r=\"6\" fill=\"#3A86FF\" stroke=\"#111111\" stroke-width=\"3\"></circle><circle cx=\"120\" cy=\"110\" r=\"6\" fill=\"#3A86FF\" stroke=\"#111111\" stroke-width=\"3\"></circle></g></svg>", "party": "<svg role=\"img\" aria-label=\"Тямозавр у святковому ковпаку\" viewBox=\"0 0 160 160\"><g class=\"d-body\"><g stroke=\"#111111\" stroke-width=\"1.5\"><rect x=\"18\" y=\"30\" width=\"6\" height=\"10\" fill=\"#FF3B3B\" transform=\"rotate(20 21 35)\"></rect><rect x=\"136\" y=\"20\" width=\"6\" height=\"10\" fill=\"#FFD23F\" transform=\"rotate(-25 139 25)\"></rect><rect x=\"26\" y=\"92\" width=\"6\" height=\"10\" fill=\"#7CF29A\" transform=\"rotate(35 29 97)\"></rect><rect x=\"140\" y=\"70\" width=\"6\" height=\"10\" fill=\"#3A86FF\" transform=\"rotate(-15 143 75)\"></rect><rect x=\"120\" y=\"6\" width=\"5\" height=\"9\" fill=\"#7CF29A\" transform=\"rotate(40 122 10)\"></rect><rect x=\"44\" y=\"14\" width=\"5\" height=\"9\" fill=\"#3A86FF\" transform=\"rotate(-30 46 18)\"></rect></g><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"><path d=\"M50 110C32 116 18 110 12 96c12 8 24 8 40 2z\" fill=\"#3A86FF\"></path><path d=\"M58 84L44 80L52 96Z\" fill=\"#FF3B3B\"></path><ellipse cx=\"62\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#2F6FD6\"></ellipse><ellipse cx=\"94\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#2F6FD6\"></ellipse><ellipse cx=\"78\" cy=\"104\" rx=\"30\" ry=\"28\" fill=\"#3A86FF\"></ellipse></g><ellipse cx=\"84\" cy=\"110\" rx=\"16\" ry=\"17\" fill=\"#FFE08A\"></ellipse><path d=\"M52 94C40 88 30 76 28 62\" stroke=\"#111111\" stroke-width=\"11\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M52 94C40 88 30 76 28 62\" stroke=\"#3A86FF\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M104 92c14-6 24-16 28-30\" stroke=\"#111111\" stroke-width=\"11\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M104 92c14-6 24-16 28-30\" stroke=\"#3A86FF\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"></path><ellipse cx=\"92\" cy=\"56\" rx=\"34\" ry=\"28\" fill=\"#3A86FF\" stroke=\"#111111\" stroke-width=\"3.5\"></ellipse><path d=\"M84 30L96 4L108 28Z\" fill=\"#FF3B3B\" stroke=\"#111111\" stroke-width=\"3\" stroke-linejoin=\"round\"></path><path d=\"M89 20h14M92 12h8\" stroke=\"#FFE08A\" stroke-width=\"3\" stroke-linecap=\"round\"></path><circle cx=\"96\" cy=\"5\" r=\"4.5\" fill=\"#FFD23F\" stroke=\"#111111\" stroke-width=\"2.5\"></circle><path d=\"M78 50q6-7 12 0\" stroke=\"#111111\" stroke-width=\"3.5\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M100 48q6-7 12 0\" stroke=\"#111111\" stroke-width=\"3.5\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M86 62Q99 86 114 60Z\" fill=\"#111111\" stroke=\"#111111\" stroke-width=\"2\" stroke-linejoin=\"round\"></path><ellipse cx=\"100\" cy=\"70\" rx=\"6\" ry=\"3.2\" fill=\"#FF3B3B\"></ellipse></g></svg>", "hi": "<svg role=\"img\" aria-label=\"Тямозавр вітається\" viewBox=\"0 0 160 160\"><g class=\"d-body\"><g stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M142 40q6 4 6 12\"></path><path d=\"M148 32q9 6 9 18\"></path></g><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"><path d=\"M50 110C32 116 18 110 12 96c12 8 24 8 40 2z\" fill=\"#3A86FF\"></path><path d=\"M58 84L44 80L52 96Z\" fill=\"#FF3B3B\"></path><ellipse cx=\"62\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#2F6FD6\"></ellipse><ellipse cx=\"94\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#2F6FD6\"></ellipse><ellipse cx=\"78\" cy=\"104\" rx=\"30\" ry=\"28\" fill=\"#3A86FF\"></ellipse><path d=\"M66 36L64 20L78 30Z\" fill=\"#FF3B3B\"></path><path d=\"M80 30L86 14L94 28Z\" fill=\"#FF3B3B\"></path><path d=\"M96 28L106 14L110 29Z\" fill=\"#FF3B3B\"></path></g><ellipse cx=\"84\" cy=\"110\" rx=\"16\" ry=\"17\" fill=\"#FFE08A\"></ellipse><path d=\"M51 100c-10 0-14 6-8 12\" stroke=\"#111111\" stroke-width=\"11\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M51 100c-10 0-14 6-8 12\" stroke=\"#3A86FF\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"></path><g class=\"d-arm\"><path d=\"M104 92c14-6 24-16 28-30\" stroke=\"#111111\" stroke-width=\"11\" stroke-linecap=\"round\" fill=\"none\"></path><path d=\"M104 92c14-6 24-16 28-30\" stroke=\"#3A86FF\" stroke-width=\"5\" stroke-linecap=\"round\" fill=\"none\"></path><circle cx=\"132\" cy=\"58\" r=\"7\" fill=\"#3A86FF\" stroke=\"#111111\" stroke-width=\"3\"></circle></g><ellipse cx=\"92\" cy=\"56\" rx=\"34\" ry=\"28\" fill=\"#3A86FF\" stroke=\"#111111\" stroke-width=\"3.5\"></ellipse><g class=\"d-eyes\"><ellipse cx=\"84\" cy=\"48\" rx=\"8\" ry=\"10\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"></ellipse><ellipse cx=\"106\" cy=\"46\" rx=\"8\" ry=\"10\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"></ellipse><circle cx=\"86\" cy=\"50\" r=\"4.5\" fill=\"#111111\"></circle><circle cx=\"108\" cy=\"48\" r=\"4.5\" fill=\"#111111\"></circle></g><path d=\"M88 64Q99 80 112 62Z\" fill=\"#111111\" stroke=\"#111111\" stroke-width=\"2\" stroke-linejoin=\"round\"></path><ellipse cx=\"100\" cy=\"68.5\" rx=\"4.5\" ry=\"2.4\" fill=\"#FF3B3B\"></ellipse></g></svg>"};
const CH = {"tyamka": "<svg role=\"img\" aria-label=\"Тямка, подруга Тямозавра, з книжкою\" viewBox=\"0 0 160 160\"><g class=\"d-body\"><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"><path d=\"M48 108C30 116 16 112 10 98c12 6 24 6 38 0z\" fill=\"#9B6BFF\"/><path d=\"M26 104l-6-10 10 2zM16 101l-9-6 10-1z\" fill=\"#FFD23F\"/><path d=\"M50 84l-12-10 2 16z\" fill=\"#FFD23F\"/><path d=\"M54 70l-8-14 12 6z\" fill=\"#FFD23F\"/><ellipse cx=\"62\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#7A4FE0\"/><ellipse cx=\"94\" cy=\"136\" rx=\"10\" ry=\"7\" fill=\"#7A4FE0\"/><ellipse cx=\"78\" cy=\"104\" rx=\"30\" ry=\"28\" fill=\"#9B6BFF\"/><path d=\"M66 36L60 22L76 30Z\" fill=\"#FFD23F\"/><path d=\"M80 30L84 15L94 28Z\" fill=\"#FFD23F\"/><path d=\"M96 28L106 15L110 30Z\" fill=\"#FFD23F\"/></g><ellipse cx=\"84\" cy=\"110\" rx=\"16\" ry=\"17\" fill=\"#FFE08A\"/><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"><rect x=\"58\" y=\"96\" width=\"44\" height=\"30\" rx=\"3\" fill=\"#FF3B3B\" transform=\"rotate(-8 80 111)\"/><path d=\"M80 97v29\" stroke=\"#FFFFFF\" stroke-width=\"2.5\" transform=\"rotate(-8 80 111)\"/></g><circle cx=\"58\" cy=\"112\" r=\"6\" fill=\"#9B6BFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"102\" cy=\"106\" r=\"6\" fill=\"#9B6BFF\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"92\" cy=\"56\" rx=\"34\" ry=\"28\" fill=\"#9B6BFF\" stroke=\"#111111\" stroke-width=\"3.5\"/><path d=\"M108 30q8-6 14 2q-6 6-14-2z\" fill=\"#FF7AB6\" stroke=\"#111111\" stroke-width=\"3\"/><g class=\"d-eyes\"><ellipse cx=\"84\" cy=\"48\" rx=\"8\" ry=\"10\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"106\" cy=\"46\" rx=\"8\" ry=\"10\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"86\" cy=\"50\" r=\"4.5\" fill=\"#111111\"/><circle cx=\"108\" cy=\"48\" r=\"4.5\" fill=\"#111111\"/></g><g stroke=\"#111111\" stroke-width=\"2.5\" stroke-linecap=\"round\"><path d=\"M77 40l-4-4\"/><path d=\"M80 38l-2-5\"/><path d=\"M113 37l3-5\"/><path d=\"M116 40l4-4\"/></g><path d=\"M90 64q9 9 18 0\" stroke=\"#111111\" stroke-width=\"3.5\" stroke-linecap=\"round\" fill=\"none\"/><ellipse cx=\"78\" cy=\"62\" rx=\"5\" ry=\"3\" fill=\"#FF7AB6\" opacity=\".7\"/><ellipse cx=\"116\" cy=\"60\" rx=\"5\" ry=\"3\" fill=\"#FF7AB6\" opacity=\".7\"/></g></svg>", "koma": "<svg role=\"img\" aria-label=\"Кома, помічниця з пунктуації\" viewBox=\"0 0 160 160\"><g class=\"d-body\"><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M64 124l-8 18\"/><path d=\"M84 124l6 18\"/><path d=\"M48 92c-14-2-20-12-18-22\"/><path d=\"M104 88c12 0 20-10 22-22\"/></g><g fill=\"#FF3B3B\" stroke=\"#111111\" stroke-width=\"3\"><ellipse cx=\"54\" cy=\"144\" rx=\"9\" ry=\"5\"/><ellipse cx=\"92\" cy=\"144\" rx=\"9\" ry=\"5\"/></g><circle cx=\"30\" cy=\"68\" r=\"6\" fill=\"#2B2840\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"126\" cy=\"64\" r=\"6\" fill=\"#2B2840\" stroke=\"#111111\" stroke-width=\"3\"/><path d=\"M76 30c26 0 40 20 38 44c-2 30-22 52-50 66c10-14 14-24 12-32C54 104 40 90 40 68c0-22 16-38 36-38z\" fill=\"#2B2840\" stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/><g class=\"d-eyes\"><ellipse cx=\"66\" cy=\"62\" rx=\"10\" ry=\"12\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"92\" cy=\"60\" rx=\"10\" ry=\"12\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"69\" cy=\"64\" r=\"5\" fill=\"#111111\"/><circle cx=\"95\" cy=\"62\" r=\"5\" fill=\"#111111\"/><circle cx=\"71\" cy=\"61\" r=\"1.6\" fill=\"#FFFFFF\"/><circle cx=\"97\" cy=\"59\" r=\"1.6\" fill=\"#FFFFFF\"/></g><path d=\"M68 82q11 9 22 0\" stroke=\"#FFFFFF\" stroke-width=\"3.5\" stroke-linecap=\"round\" fill=\"none\"/></g></svg>", "sova": "<svg role=\"img\" aria-label=\"Сова Хроніка, помічниця з історії\" viewBox=\"0 0 160 160\"><g class=\"d-body\"><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"><path d=\"M42 58L34 22L60 42Z\" fill=\"#B5733A\"/><path d=\"M118 58L126 22L100 42Z\" fill=\"#B5733A\"/><ellipse cx=\"80\" cy=\"92\" rx=\"44\" ry=\"50\" fill=\"#C98B4A\"/><path d=\"M48 96c-14 8-16 26-6 36c6-14 10-24 6-36z\" fill=\"#9A5E2C\"/><path d=\"M112 96c14 8 16 26 6 36c-6-14-10-24-6-36z\" fill=\"#9A5E2C\"/><ellipse cx=\"80\" cy=\"110\" rx=\"26\" ry=\"28\" fill=\"#F3D9B1\"/></g><g stroke=\"#B5733A\" stroke-width=\"2.5\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M68 104q4 4 8 0\"/><path d=\"M84 104q4 4 8 0\"/><path d=\"M74 116q4 4 8 0\"/><path d=\"M68 126q4 4 8 0\"/><path d=\"M84 126q4 4 8 0\"/></g><g fill=\"#FFD23F\" stroke=\"#111111\" stroke-width=\"3\"><path d=\"M66 140l-4 10h10z\"/><path d=\"M94 140l-4 10h10z\"/></g><g class=\"d-eyes\"><circle cx=\"62\" cy=\"66\" r=\"17\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3.5\"/><circle cx=\"98\" cy=\"66\" r=\"17\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3.5\"/><path d=\"M79 64h2\" stroke=\"#111111\" stroke-width=\"3.5\"/><circle cx=\"64\" cy=\"68\" r=\"7\" fill=\"#111111\"/><circle cx=\"100\" cy=\"68\" r=\"7\" fill=\"#111111\"/><circle cx=\"66\" cy=\"65\" r=\"2\" fill=\"#FFFFFF\"/><circle cx=\"102\" cy=\"65\" r=\"2\" fill=\"#FFFFFF\"/></g><path d=\"M74 80l6 10 6-10z\" fill=\"#FFD23F\" stroke=\"#111111\" stroke-width=\"3\" stroke-linejoin=\"round\"/><g stroke=\"#111111\" stroke-width=\"3\" stroke-linejoin=\"round\"><rect x=\"104\" y=\"96\" width=\"44\" height=\"30\" rx=\"4\" fill=\"#FFF4D6\" transform=\"rotate(10 126 111)\"/><circle cx=\"104\" cy=\"98\" r=\"5\" fill=\"#F3D9B1\" transform=\"rotate(10 126 111)\"/><circle cx=\"148\" cy=\"98\" r=\"5\" fill=\"#F3D9B1\" transform=\"rotate(10 126 111)\"/></g><text x=\"126\" y=\"117\" text-anchor=\"middle\" font-family=\"Rubik, sans-serif\" font-weight=\"700\" font-size=\"13\" fill=\"#111111\" transform=\"rotate(10 126 111)\">1648</text></g></svg>"};   // tyamka – подруга Тямозавра, koma – помічниця з мови, sova – з історії
const AVA = [["fox", "Лисичка", "<svg role=\"img\" aria-label=\"Лисичка\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"47\" fill=\"#F5F2FF\"/><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"><path d=\"M24 40L20 12L44 30Z\" fill=\"#FF8A3D\"/><path d=\"M76 40L80 12L56 30Z\" fill=\"#FF8A3D\"/></g><ellipse cx=\"50\" cy=\"56\" rx=\"32\" ry=\"28\" fill=\"#FF8A3D\" stroke=\"#111111\" stroke-width=\"3.5\"/><path d=\"M30 66q20 22 40 0q-6 16-20 16t-20-16z\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"62\" r=\"3.5\" fill=\"#111111\"/><path d=\"M42 64q8 7 16 0\" stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/><ellipse cx=\"38\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"62\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"39\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/><circle cx=\"63\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/></svg>"], ["cat", "Котик", "<svg role=\"img\" aria-label=\"Котик\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"47\" fill=\"#F5F2FF\"/><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"><path d=\"M26 38L24 16L44 30Z\" fill=\"#A7B0C8\"/><path d=\"M74 38L76 16L56 30Z\" fill=\"#A7B0C8\"/></g><ellipse cx=\"50\" cy=\"56\" rx=\"32\" ry=\"28\" fill=\"#A7B0C8\" stroke=\"#111111\" stroke-width=\"3.5\"/><path d=\"M47 60h6l-3 4z\" fill=\"#FF7AB6\" stroke=\"#111111\" stroke-width=\"2\"/><g stroke=\"#111111\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M28 62h10M28 68l10-3M72 62H62M72 68l-10-3\"/></g><path d=\"M42 64q8 7 16 0\" stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/><ellipse cx=\"38\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"62\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"39\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/><circle cx=\"63\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/></svg>"], ["capy", "Капібара", "<svg role=\"img\" aria-label=\"Капібара\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"47\" fill=\"#F5F2FF\"/><g stroke=\"#111111\" stroke-width=\"3\" fill=\"#9A6A44\"><ellipse cx=\"27\" cy=\"30\" rx=\"6\" ry=\"5\"/><ellipse cx=\"73\" cy=\"30\" rx=\"6\" ry=\"5\"/></g><rect x=\"20\" y=\"28\" width=\"60\" height=\"58\" rx=\"24\" fill=\"#B9845A\" stroke=\"#111111\" stroke-width=\"3.5\"/><rect x=\"28\" y=\"56\" width=\"44\" height=\"28\" rx=\"13\" fill=\"#9A6A44\" stroke=\"#111111\" stroke-width=\"3\"/><g fill=\"#111111\"><ellipse cx=\"42\" cy=\"64\" rx=\"2.5\" ry=\"3.5\"/><ellipse cx=\"58\" cy=\"64\" rx=\"2.5\" ry=\"3.5\"/></g><path d=\"M44 76q6 3 12 0\" stroke=\"#111111\" stroke-width=\"2.5\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M32 44q5-4 10 0M58 44q5-4 10 0\" stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/></svg>"], ["axo", "Аксолотль", "<svg role=\"img\" aria-label=\"Аксолотль\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"47\" fill=\"#F5F2FF\"/><g stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"#FF6FA8\"><path d=\"M20 44c-10-4-14-12-12-18 6 2 10 8 12 18z\"/><path d=\"M18 56c-12 0-16-6-16-12 6 0 12 4 16 12z\"/><path d=\"M80 44c10-4 14-12 12-18-6 2-10 8-12 18z\"/><path d=\"M82 56c12 0 16-6 16-12-6 0-12 4-16 12z\"/></g><ellipse cx=\"50\" cy=\"56\" rx=\"32\" ry=\"28\" fill=\"#FF9EC7\" stroke=\"#111111\" stroke-width=\"3.5\"/><path d=\"M38 66q12 10 24 0\" stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/><ellipse cx=\"38\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"62\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"39\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/><circle cx=\"63\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/></svg>"], ["frog", "Жабка", "<svg role=\"img\" aria-label=\"Жабка\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"47\" fill=\"#F5F2FF\"/><g stroke=\"#111111\" stroke-width=\"3.5\"><circle cx=\"34\" cy=\"30\" r=\"12\" fill=\"#7CD36B\"/><circle cx=\"66\" cy=\"30\" r=\"12\" fill=\"#7CD36B\"/></g><ellipse cx=\"50\" cy=\"56\" rx=\"32\" ry=\"28\" fill=\"#7CD36B\" stroke=\"#111111\" stroke-width=\"3.5\"/><path d=\"M30 62q20 14 40 0\" stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/><circle cx=\"34\" cy=\"30\" r=\"6\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"2.5\"/><circle cx=\"66\" cy=\"30\" r=\"6\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"2.5\"/><circle cx=\"35\" cy=\"31\" r=\"3\" fill=\"#111111\"/><circle cx=\"67\" cy=\"31\" r=\"3\" fill=\"#111111\"/></svg>"], ["ptero", "Птеродактиль", "<svg role=\"img\" aria-label=\"Птеродактиль\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"47\" fill=\"#F5F2FF\"/><path d=\"M30 34L14 6L48 28Z\" fill=\"#FFB547\" stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\"/><ellipse cx=\"50\" cy=\"56\" rx=\"32\" ry=\"28\" fill=\"#4FC3F7\" stroke=\"#111111\" stroke-width=\"3.5\"/><path d=\"M58 60l30 6-30 6z\" fill=\"#FFB547\" stroke=\"#111111\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M36 66q6 5 12 0\" stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/><ellipse cx=\"38\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"62\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"39\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/><circle cx=\"63\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/></svg>"], ["raccoon", "Єнот", "<svg role=\"img\" aria-label=\"Єнот\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"47\" fill=\"#F5F2FF\"/><g stroke=\"#111111\" stroke-width=\"3.5\" stroke-linejoin=\"round\" fill=\"#9CA3AF\"><path d=\"M24 40L22 18L42 30Z\"/><path d=\"M76 40L78 18L58 30Z\"/></g><ellipse cx=\"50\" cy=\"56\" rx=\"32\" ry=\"28\" fill=\"#9CA3AF\" stroke=\"#111111\" stroke-width=\"3.5\"/><path d=\"M24 46q14-14 26 2q12-16 26-2q-4 12-14 10q-8-2-12-6q-4 4-12 6q-10 2-14-10z\" fill=\"#2B2840\"/><circle cx=\"50\" cy=\"64\" r=\"4\" fill=\"#111111\"/><path d=\"M42 64q8 7 16 0\" stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/><ellipse cx=\"38\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"62\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"39\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/><circle cx=\"63\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/></svg>"], ["bear", "Ведмежа", "<svg role=\"img\" aria-label=\"Ведмежа\" viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"47\" fill=\"#F5F2FF\"/><g stroke=\"#111111\" stroke-width=\"3.5\" fill=\"#C69C6D\"><circle cx=\"26\" cy=\"32\" r=\"10\"/><circle cx=\"74\" cy=\"32\" r=\"10\"/></g><ellipse cx=\"50\" cy=\"56\" rx=\"32\" ry=\"28\" fill=\"#C69C6D\" stroke=\"#111111\" stroke-width=\"3.5\"/><ellipse cx=\"50\" cy=\"64\" rx=\"13\" ry=\"10\" fill=\"#F3D9B1\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"50\" cy=\"60\" rx=\"5\" ry=\"3.5\" fill=\"#111111\"/><path d=\"M44 68q6 5 12 0\" stroke=\"#111111\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/><ellipse cx=\"38\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><ellipse cx=\"62\" cy=\"46\" rx=\"6\" ry=\"7\" fill=\"#FFFFFF\" stroke=\"#111111\" stroke-width=\"3\"/><circle cx=\"39\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/><circle cx=\"63\" cy=\"48\" r=\"3.4\" fill=\"#111111\"/></svg>"]];    // [id, назва, svg]
// пояснення з географії поки дає Тямка: вона мандрівниця й не розлучається з атласом
const HELPER = {uk_lang: {id: 'koma', name: 'Кома', voc: 'Комо'}, history: {id: 'sova', name: 'Сова Хроніка', voc: 'Сово'}, geo: {id: 'tyamka', name: 'Тямка', voc: 'Тямко'}, en: {id: 'koma', name: 'Кома', voc: 'Комо'}, math: {id: 'tyamka', name: 'Тямка', voc: 'Тямко'}};
const helperOf = subj => HELPER[subj] || HELPER.uk_lang;
const BONE = '<svg class="bone" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-35 12 12)" fill="#F4D58A" stroke="#8A6A1E" stroke-width="1.4"><circle cx="6" cy="9.4" r="2.7"/><circle cx="6" cy="14.6" r="2.7"/><circle cx="18" cy="9.4" r="2.7"/><circle cx="18" cy="14.6" r="2.7"/><rect x="6" y="9.6" width="12" height="4.8" rx="1.5" stroke="none"/></g></svg>';
const ICON = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h7"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/></svg>',
  line: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18"/><circle cx="7" cy="12" r="2"/><circle cx="14" cy="12" r="2"/><path d="M7 6v4M14 14v4M19 6v4"/></svg>',
  calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg>',
};

// dino with outfit
const OUTFIT_SVG = {
  glasses: '<g fill="none" stroke="#111" stroke-width="2.6"><circle cx="84" cy="49" r="11"/><circle cx="107" cy="47" r="11"/></g><path d="M95 48q1-2 1 0" stroke="#111" stroke-width="3" fill="none"/>',
  scarf: '<g stroke="#111" stroke-width="3" stroke-linejoin="round"><path d="M62 78q24 14 48-2l3 10q-26 17-53 3z" fill="#FF8FA3"/><path d="M68 89l-7 24 11-2 5-20z" fill="#FF8FA3"/></g>',
  bow: '<g stroke="#111" stroke-width="3" stroke-linejoin="round" fill="#6C63B5"><path d="M90 88L76 80v16z"/><path d="M90 88l14-8v16z"/><circle cx="90" cy="88" r="4.5"/></g>',
  cap: '<g stroke="#111" stroke-width="3" stroke-linejoin="round"><path d="M76 28v10q16 9 32 0V28" fill="#2B2840"/><path d="M62 24l30-13 30 13-30 13z" fill="#2B2840"/></g><path d="M92 24l22 6v14" stroke="#F4C430" stroke-width="3" fill="none"/><circle cx="114" cy="46" r="3.5" fill="#F4C430"/>',
};
function dino(pose, cls = '', outfit = S.outfit) {
  let svg = SVG[pose] || SVG.hi;
  if (outfit && OUTFIT_SVG[outfit] && pose !== 'oops') svg = svg.replace('</g></svg>', OUTFIT_SVG[outfit] + '</g></svg>');
  return `<div class="dino${S.set.anim ? ' alive ' + cls : ''}">${svg}</div>`;
}
// інші персонажі: ті самі анімації дихання й кліпання
function pal(id, cls = '') { return `<div class="dino pal pal-${id}${S.set.anim ? ' alive ' + cls : ''}">${CH[id]}</div>`; }
// Тямозавр і Тямка разом – на свята
const duo = (cls = 'jump') => `<div class="duo">${dino('party', cls)}${pal('tyamka', cls)}</div>`;
// аватар учня
const avaOf = id => AVA.find(a => a[0] === id);
function ava(cls = '') { const a = avaOf(S.ava); return a ? `<span class="ava ${cls}" title="${a[1]}">${a[2]}</span>` : ''; }
// коротка розмова: Тямозавр питає, помічник відповідає
const hashN = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function talk(subj, ask, title, text) {
  const h = helperOf(subj);
  return `<div class="talk">
    ${ask ? `<div class="say me">${dino('hi')}<p class="sb">${esc(ask)}</p></div>` : ''}
    <div class="say it"><div class="sb">${title ? `<b>${esc(title)}</b>` : ''}${text}</div>${pal(h.id)}</div></div>`;
}
const ASK = {
  uk_lang: ['Комо, яке тут правило?', 'Комо, поясни коротко, як це працює.', 'Комо, що тут треба знати?'],
  history: ['Сово, що тут головне?', 'Сово, розкажи коротко, що тут було.', 'Сово, що з цього треба знати на НМТ?'],
  en: ['Комо, на що тут звернути увагу?', 'Комо, як тут міркувати?', 'Комо, яке тут правило?'],
  geo: ['Тямко, що тут головне?', 'Тямко, поясни коротко, як це працює.', 'Тямко, що з цього треба знати на НМТ?'],
  math: ['Тямко, як тут рахувати?', 'Тямко, з чого почати?', 'Тямко, яке тут правило?'],
};
// розв'язаний приклад у теорії: кроки розділені « ;; », перший шматок – умова
const ruleHtml = text => {
  const p = text.split(' ;; ');
  return p.length < 2 ? `<p>${esc(text)}</p>` : `<p>${esc(p[0])}</p><ol class="steps">${p.slice(1).map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
};
const askFor = (subj, key) => { const a = ASK[subj] || ASK.uk_lang; return a[hashN(key) % a.length]; };
// конфеті на свята: засвоєна тема, денна мета, новий рівень, серія з 10
function confetti() {
  if (!S.set.anim || reduceMotion) return;
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const col = ['#3A86FF', '#FF3B3B', '#FFD23F', '#7CF29A', '#B79CFF', '#FF9F6B'];
  box.innerHTML = Array.from({length: 46}, (_, i) => `<i style="left:${Math.random() * 100}%;background:${col[i % col.length]};animation-delay:${(Math.random() * .5).toFixed(2)}s;animation-duration:${(1.4 + Math.random() * .9).toFixed(2)}s;transform:rotate(${Math.round(Math.random() * 360)}deg)"></i>`).join('');
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2700);
}

// ---------- state ----------
const KEY = 'tyama-trainer-v1';
const fresh = () => ({v: 1, upd: 0, onb: false, goal: 20, points: 0, okTotal: 0, streak: 0, lastDay: -99,
  plan: {d: -1, done: 0, bonus: false}, t: {}, sub: {}, days: {}, sims: [], nz: {}, set: {anim: true, jokes: true}, outfit: '', jk: [], ava: '', sex: '', grade: 0, meet: -1, elect: ''});
function loadLocal() { try { const r = localStorage.getItem(KEY); if (r) return Object.assign(fresh(), JSON.parse(r)); } catch (e) {} return fresh(); }
let S = loadLocal();
function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function save() { S.upd = Date.now(); saveLocal(); sync.push(); }

// progress sync through the artifact's per-person store (when available)
const sync = {
  ref: null, busy: false, dirty: false, timer: 0, on: false,
  async init(onRemote) {
    try {
      if (!window.claude || !window.claude.use) return;
      const [u, db] = await Promise.all([window.claude.use('user'), window.claude.use('db')]);
      if (!u || !db) return;
      const id = await u.id();
      if (!id) return;
      this.ref = db.doc('data/users/' + id + '/state');
      const snap = await this.ref.get();
      const remote = snap.exists ? snap.data() : null;
      this.on = true;
      if (remote && remote.s && (remote.upd || 0) > (S.upd || 0)) {
        S = Object.assign(fresh(), JSON.parse(JSON.stringify(remote.s)));
        saveLocal();
        onRemote();
      } else if (S.upd && (!remote || (remote.upd || 0) < S.upd)) {
        this.dirty = true; this.flush();
      }
    } catch (e) { this.ref = null; this.on = false; }
  },
  push() { if (!this.ref) return; this.dirty = true; clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 2000); },
  async flush() {
    if (!this.ref || this.busy || !this.dirty) return;
    this.busy = true; this.dirty = false;
    try { await this.ref.set({upd: S.upd, s: S}); }
    catch (e) { if (e && (e.code === 'invalid_argument' || e.code === 'revoked' || e.code === 'quota_exceeded')) { this.ref = null; this.on = false; } else this.dirty = true; }
    this.busy = false;
    if (this.dirty && this.ref) this.push();
  },
};

// ---------- data: звичайна версія читає JSON; закрита бета (meta tz-beta) – зашифровані .bin ----------
// Бета лежить на публічному хостингу, тож завдання зашифровані AES-GCM ключем із коду доступу (PBKDF2).
// Без коду файли даних – лише шифротекст.
const BETA = !!document.querySelector('meta[name="tz-beta"]');
let BKEY = null;
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const normCode = c => (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
async function decryptBuf(key, buf) { const u = new Uint8Array(buf); return crypto.subtle.decrypt({name: 'AES-GCM', iv: u.slice(0, 12)}, key, u.slice(12)); }
async function betaKey(code) {
  const meta = await (await fetch('data/beta.json', {cache: 'no-cache'})).json();
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(normCode(code)), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({name: 'PBKDF2', salt: b64(meta.salt), iterations: meta.iter, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, false, ['decrypt']);
  await decryptBuf(key, b64(meta.check));   // неправильний код – виняток
  return key;
}
async function getJSON(path, opts) {
  if (!BETA) return (await fetch(path, opts)).json();
  const r = await fetch(path.replace(/\.json(\?|$)/, '.bin$1'), opts);
  if (!r.ok) throw new Error('fetch ' + path);
  return JSON.parse(new TextDecoder().decode(await decryptBuf(BKEY, await r.arrayBuffer())));
}

// ---------- content ----------
let CAT = null;
const TOP = {}, SUB = {}, PACK = {}, LOADING = {}, TASK = {};
const ORDER = {uk_lang: [], history: [], math: [], geo: [], en: []};
async function loadCatalog() {
  CAT = await getJSON('data/catalog.json', {cache: 'no-cache'});
  for (const subj of Object.keys(SUBJ)) {
    const ts = (CAT.subjects[subj] || {topics: []}).topics;
    ts.forEach(t => { t.subj = subj; TOP[t.code] = t; t.subs.forEach(s => { s.topic = t.code; s.subj = subj; SUB[s.code] = s; }); });
    ORDER[subj] = ts.slice().sort((a, b) => a.prio - b.prio);
  }
  // предмет, якого немає в каталозі (ще наповнюється), ховаємо повністю
  for (const subj of Object.keys(SUBJ)) if (!CAT.subjects[subj]) { delete SUBJ[subj]; const i = ELECTIVE.indexOf(subj); if (i >= 0) ELECTIVE.splice(i, 1); }
}
const idTopic = id => { const p = id.split('-'); return PREF[p[0]] + '-' + p[1].split('.')[0]; };
function pack(code) {
  if (PACK[code]) return Promise.resolve(PACK[code]);
  if (!LOADING[code]) LOADING[code] = getJSON('data/' + TOP[code].file + '?v=' + CAT.version).then(p => { p.tasks.forEach(t => { TASK[t.id] = t; }); PACK[code] = p; return p; });
  return LOADING[code];
}
const ensure = ids => Promise.all([...new Set(ids.map(idTopic))].filter(c => TOP[c] && TOP[c].file).map(pack));
const ensureSubject = subj => Promise.all(CAT.subjects[subj].topics.filter(t => t.file).map(t => pack(t.code)));
const bankSize = () => Object.values(CAT.subjects).reduce((a, s) => a + s.n, 0);

// ---------- progress maths ----------
// S.t[id] = [attempts, correct, lastOk, lastDay, dueDay, step, awardDay]
function subStat(code) {
  const r = S.sub[code] || '';
  const ok = r.split('1').length - 1;
  return {n: r.length, ok, pct: r.length ? Math.round(ok / r.length * 100) : null};
}
function isGap(code) {
  const r = S.sub[code] || '';
  if (r.length < 3) return false;
  return subStat(code).pct < 60 || (r.slice(-5).split('0').length - 1) >= 2;
}
function solvedCount(ids) { return ids.filter(id => S.t[id] && S.t[id][1] > 0).length; }
function topicStat(t) {
  const ids = t.subs.flatMap(s => s.ids);
  const tried = t.subs.map(s => subStat(s.code)).filter(x => x.n);
  const pct = tried.length ? Math.round(tried.reduce((a, x) => a + x.pct, 0) / tried.length) : null;
  return {total: ids.length, solved: solvedCount(ids), pct, gaps: t.subs.filter(s => isGap(s.code)).length};
}
const dueIds = () => Object.keys(S.t).filter(id => S.t[id][4] && S.t[id][4] <= TD() && SUB[subOfId(id)]);
const wrongIds = () => Object.keys(S.t).filter(id => S.t[id][0] && !S.t[id][2] && SUB[subOfId(id)]);
function subOfId(id) { const p = id.split('-'); return PREF[p[0]] + '-' + p[1]; }
function level(p = S.points) {
  let i = 0; while (i + 1 < LEVELS.length && p >= LEVELS[i + 1][0]) i++;
  const cur = LEVELS[i], nx = LEVELS[i + 1];
  return {i, name: cur[1], pct: nx ? Math.round((p - cur[0]) / (nx[0] - cur[0]) * 100) : 100, left: nx ? nx[0] - p : 0, next: nx ? nx[1] : ''};
}
function planToday() { if (S.plan.d !== TD()) S.plan = {d: TD(), done: 0, bonus: false}; return S.plan; }

// record one answer; returns points gained
function record(task, ok, {award = true} = {}) {
  const td = TD();
  const r = S.t[task.id] || [0, 0, 0, 0, 0, 0, -1];
  const sc = task.subtopics[0];
  const wasWrong = r[0] > 0 && !r[2];
  const gapBefore = isGap(sc);
  r[0]++; if (ok) r[1]++; r[2] = ok ? 1 : 0; r[3] = td;
  if (!ok) { r[4] = td + 1; r[5] = 0; }
  else if (r[4] && r[4] <= td) { r[5]++; r[4] = r[5] >= INTERVALS.length ? 0 : td + INTERVALS[r[5]]; }
  S.sub[sc] = ((S.sub[sc] || '') + (ok ? '1' : '0')).slice(-10);
  const d = S.days[td] || [0, 0]; d[0]++; if (ok) d[1]++; S.days[td] = d;
  if (S.lastDay !== td) { S.streak = S.lastDay === td - 1 ? S.streak + 1 : 1; S.lastDay = td; }
  let gain = 0;
  if (ok) {
    S.okTotal++;
    if (award && r[6] !== td) { gain = [0, 10, 15, 20][task.difficulty] + (wasWrong || gapBefore ? 5 : 0); r[6] = td; }
  }
  S.t[task.id] = r;
  S.points += gain;
  return gain;
}
function addPoints(n) { const before = level().i; S.points += n; return level().i > before; }

// ---------- routing ----------
let R = {name: 'today', p: {}};
const MAIN = ['today', 'subjects', 'mistakes', 'stats', 'profile'];
const SCREENS = {};
function go(name, p = {}) {
  R = {name, p};
  const full = !MAIN.includes(name);
  document.querySelector('.app').classList.toggle('full', full);
  tabsEl.hidden = full;
  SCREENS[name](p);
  renderTabs();
  if (!p.keepScroll) scrollTo(0, 0);
  if (MAIN.includes(name) && location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
}
function renderTabs() {
  if (tabsEl.hidden) return;
  const due = dueIds().length;
  const items = [['today', 'Сьогодні', ICON.home], ['subjects', 'Предмети', ICON.book], ['mistakes', 'Помилки', ICON.repeat], ['stats', 'Статистика', ICON.chart], ['profile', 'Профіль', ICON.user]];
  tabsEl.innerHTML = `<nav>${items.map(([n, l, ic]) => `<button data-go="${n}" class="${R.name === n ? 'on' : ''}" aria-label="${l}">${n === 'profile' && avaOf(S.ava) ? ava('tab') : ic}${n === 'mistakes' && due ? `<span class="dot">${due}</span>` : ''}<span>${l}</span></button>`).join('')}</nav>`;
}
const topbar = (title, back = 'today', right = '') => `<div class="top"><button class="icon" data-go="${back}" aria-label="Назад">${ICON.back}</button><span class="top-title">${title}</span><span style="margin-left:auto">${right}</span></div>`;
const brand = () => `<div class="brand"><span>Тренажер НМТ <span class="beta">тест</span></span><span class="bones">${BONE}${fmt(S.points)}${ava('sm')}</span></div>`;
const avaPick = () => `<div class="avapick" role="group" aria-label="Аватар">${AVA.map(a => `<button data-ava="${a[0]}" class="${S.ava === a[0] ? 'on' : ''}" aria-pressed="${S.ava === a[0]}" aria-label="${a[1]}">${a[2]}<span>${a[1]}</span></button>`).join('')}</div>`;

// ---------- onboarding ----------
SCREENS.onboarding = () => {
  view.innerHTML = `<div class="res"><div class="duo">${dino('hi', 'wave')}${pal('tyamka')}</div>
    <h1 class="title" style="text-align:center">Привіт! Ми Тямозавр і Тямка</h1>
    <p class="big">Допоможемо підготуватися до НМТ з української мови, історії України та географії: щодня трохи практики, повторення помилок і симулятор справжнього тесту. А правила пояснять Кома, Сова Хроніка і Тямка.</p>
    <h2 class="h" style="text-align:center">Скільки завдань на день?</h2>
    <div class="goalpick" style="justify-content:center">${[10, 20, 30, 40].map(n => `<button data-goal="${n}" class="${S.goal === n ? 'on' : ''}">${n}</button>`).join('')}</div>
    <p class="muted small">Для старту радимо 20 – це приблизно 15 хвилин. Змінити можна в профілі.</p>
    <h2 class="h" style="text-align:center">Оберіть аватар</h2>
    ${avaPick()}
    <p class="muted small">Аватар буде поруч із вашими балами. Можна пропустити і обрати пізніше в профілі.</p>
    <button class="btn primary wide" data-act="startApp">Почнімо</button></div>`;
};

// ---------- знайомство: звертання і клас ----------
const SEXES = [['m', 'Як до хлопця'], ['f', 'Як до дівчини'], ['n', 'Не важливо']];
const sexPick = () => `<div class="pick" role="group" aria-label="Звертання">${SEXES.map(([k, l]) => `<button data-sex="${k}" class="${S.sex === k ? 'on' : ''}" aria-pressed="${S.sex === k}">${l}</button>`).join('')}</div>`;
const gradePick = () => `<div class="pick" role="group" aria-label="Клас">${GRADES.map(([k, l]) => `<button data-grade="${k}" class="${S.grade === k ? 'on' : ''}" aria-pressed="${S.grade === k}">${l}</button>`).join('')}</div>`;
const ELECTS = [['geo', 'Географія'], ['en', 'Англійська'], ['both', 'Обидва'], ['none', 'Інший предмет']];
const electOpts = () => ELECTS.filter(([k]) => k === 'none' || (k === 'both' ? ELECTIVE.length > 1 : ELECTIVE.includes(k)));
const electPick = () => `<div class="pick" role="group" aria-label="Предмет на вибір">${electOpts().map(([k, l]) => `<button data-elect="${k}" class="${S.elect === k ? 'on' : ''}" aria-pressed="${S.elect === k}">${l}</button>`).join('')}</div>`;
const attempts = () => Object.values(S.t).reduce((a, r) => a + r[0], 0);
// питаємо не одразу: після першого заняття (≈10 відповідей) або коли учень береться за план з історії, а клас невідомий
function meetCard() {
  if ((S.sex && S.grade && S.elect) || S.meet === TD()) return '';
  const early = attempts() < 10;   // до першого заняття питаємо лише клас і лише для історії
  if (early && !(planSubj() === 'history' && !S.grade)) return '';
  return `<section class="card meet"><div class="meet-head">${pal('tyamka')}<div><b>Познайомимося ближче?</b>
      <p class="muted small">${early ? 'Так ми не даватимемо тем, яких у школі ще не було.' : 'Кілька запитань, щоб тренажер підлаштувався під тебе.'}</p></div></div>
    ${S.sex || early ? '' : `<p class="lbl">Як до тебе звертатися?</p>${sexPick()}`}
    ${S.grade ? '' : `<p class="lbl">У якому ти класі?</p>${gradePick()}`}
    ${S.elect || early ? '' : `<p class="lbl">Який предмет на вибір складатимеш на НМТ?</p>${electPick()}`}
    <button class="link" data-act="meetLater">Пізніше</button></section>`;
}

// ---------- today ----------
function greeting() {
  const h = new Date().getHours();
  const g = h < 5 ? 'Доброї ночі' : h < 12 ? 'Доброго ранку' : h < 18 ? 'Добрий день' : 'Добрий вечір';
  const pl = planToday();
  const line = pl.done >= S.goal ? 'План на сьогодні виконано. Я пишаюся!' : S.points ? (pl.done ? 'Продовжимо план?' : sx('Готовий до нових завдань?', 'Готова до нових завдань?', 'Беремося за нові завдання?')) : 'Почнімо з плану на сьогодні?';
  return `<b>${g}!</b>${line}`;
}
SCREENS.today = () => {
  const pl = planToday();
  const ps = planSubj(), nf = nextFocus();
  const due = dueIds().filter(id => SUB[subOfId(id)].subj === ps).length;
  const lv = level();
  const done = Math.min(pl.done, S.goal);
  view.innerHTML = `${brand()}
  <header class="hello">${TD() % 2 ? pal('tyamka', 'wave') : dino('hi', 'wave')}<div class="bubble">${greeting()}</div></header>
  ${meetCard()}
  <section class="card plan">
    <div class="between"><h2>План на сьогодні</h2><span class="pill ${pl.done >= S.goal ? 'mint' : 'line'}">${done} з ${S.goal}</span></div>
    <div class="seg" role="group" aria-label="Предмет плану">${mySubj().map(k => `<button data-act="psubj" data-s="${k}" class="${k === ps ? 'on' : ''}" aria-pressed="${k === ps}">${SUBJ[k].short}</button>`).join('')}</div>
    <div class="meta"><span>${due ? `${tasksTxt(due)} на повторення` : 'Найімовірніші теми НМТ'}</span><span>${S.streak > 1 && S.lastDay >= TD() - 1 ? `${S.streak} ${plural(S.streak, 'день', 'дні', 'днів')} поспіль` : ''}</span></div>
    <div class="bar"><i style="width:${Math.round(done / S.goal * 100)}%"></i></div>
    <p class="muted small focus">${nf ? `Наступна тема: <b>${esc(focusLabel(nf))}</b>. Одна тема за раз, від легших завдань до складніших.` : ps === 'history' && S.grade === 10 ? 'Усі теми, які проходять до 11 класу, засвоєно. Історію з 1945 року можна тренувати в розділі «Предмети».' : 'Усі теми цього предмета засвоєно. Час для симулятора НМТ!'}</p>
    <button class="btn primary wide" data-act="plan">${pl.done >= S.goal ? 'Ще кілька завдань' : pl.done ? 'Продовжити' : 'Почати'}</button>
  </section>
  <div class="grid2">
    <button class="tile" data-go="simStart"><span class="ic pri">${ICON.timer}</span><b>Симулятор НМТ</b><span>30 завдань, 60 хвилин</span></button>
    <button class="tile" data-go="timeline"><span class="ic butter">${ICON.line}</span><b>Стрічка часу</b><span>Дати від давнини до сьогодні</span></button>
    <button class="tile" data-go="calc"><span class="ic mint">${ICON.calc}</span><b>Калькулятор бала</b><span>Конкурсний бал на вступ</span></button>
    <button class="tile" data-go="stats"><span class="ic peach">${ICON.spark}</span><b>Найдешевші бали</b><span>Що підтягнути першим</span></button>
  </div>
  <section class="card" style="margin-top:12px"><div class="between"><b>${lv.name}</b><span class="muted small">${lv.left ? `ще ${bonesTxt(lv.left)} до рівня «${lv.next}»` : 'найвищий рівень'}</span></div><div class="bar" style="margin-top:8px"><i style="width:${lv.pct}%"></i></div></section>
  <p class="muted tiny">Тестова версія. У базі ${tasksTxt(bankSize())}, наповнення триває: теми, що ще готуються, позначені «скоро».</p>`;
};

// ---------- частота на НМТ ----------
const shortTitle = t => { const x = t.split(/[:,(]/)[0].trim(); return x.length > 40 ? x.slice(0, 38).trim() + '…' : x; };
// загальні назви підтем з історії («Політичне і соціально-економічне становище») замінюємо назвою теми
const focusLabel = s => {
  if (s.subj === 'history' && /^(Політичн|Соціальн|Культур|Економічн|Повсякден|Суспільн|Внутрішн|Зовнішн|Наука|Освіта)/.test(s.title)) {
    const t = TOP[s.topic].title.replace(/^Україна в (роки|період|умовах) /, '').replace(/^Україна в /, '');
    return shortTitle(t.charAt(0).toUpperCase() + t.slice(1));
  }
  return shortTitle(s.title);
};
const FQ_CLS = {'майже щоразу': 'fq3', 'часто': 'fq2', 'іноді': 'fq1', 'рідко': 'fq0'};
const fqPill = s => s.ft ? `<span class="fq ${FQ_CLS[s.ft] || 'fq0'}" title="Як часто ця підтема трапляється на НМТ">${s.ft === 'майже щоразу' ? 'на НМТ майже щоразу' : s.ft === 'рідко' ? 'на НМТ рідко' : 'на НМТ ' + s.ft}</span>` : '';
const wTxt = w => w >= 0.95 ? `≈${String(Math.round(w * 10) / 10).replace('.', ',')} завд. у тесті` : w >= 0.15 ? `у ${Math.round((1 - Math.exp(-w)) * 20) * 5} % тестів` : 'рідко';

// ---------- subjects ----------
SCREENS.subjects = p => {
  const subj = p.subj || SCREENS.subjects.last || 'uk_lang';
  SCREENS.subjects.last = subj;
  const topics = CAT.subjects[subj].topics;
  view.innerHTML = `${brand()}<h1 class="title">Предмети</h1>
  <div class="seg">${mySubj().map(s => `<button data-go="subjects" data-subj="${s}" class="${s === subj ? 'on' : ''}">${SUBJ[s].short}</button>`).join('')}</div>
  ${topics.map(t => {
    const st = topicStat(t);
    const off = !t.n;
    return `<button class="topic ${off ? 'off' : ''}" data-go="topic" data-code="${t.code}">
      <span><span class="code">${t.code} · ${t.b ? 'база 5–6 класу' : studied(t.code) ? wTxt(t.w) : 'тема 11 класу'}${st.gaps ? ` · <span class="state gap">${st.gaps} ${plural(st.gaps, 'прогалина', 'прогалини', 'прогалин')}</span>` : ''}</span><br><b>${esc(t.title)}</b></span>
      <span class="pct">${off ? '<span class="pill line">скоро</span>' : st.pct === null ? `<span class="muted small">${t.n}</span>` : st.pct + '%'}</span>
      ${off ? '' : `<span class="bar"><i style="width:${st.total ? Math.round(st.solved / st.total * 100) : 0}%"></i></span>`}
    </button>`;
  }).join('')}`;
};
SCREENS.topic = p => {
  const t = TOP[p.code];
  const st = topicStat(t);
  view.innerHTML = `${topbar(SUBJ[t.subj].short, 'subjects')}
  <p class="meta-line">${t.code}</p><h1 class="title">${esc(t.title)}</h1>
  ${t.n ? `<div class="card"><div class="between"><span>Розв'язано ${st.solved} з ${st.total}</span><span class="pill ${st.pct === null ? 'line' : st.pct >= 80 ? 'mint' : st.pct < 60 ? 'peach' : 'butter'}">${st.pct === null ? 'ще не пробували' : 'точність ' + st.pct + '%'}</span></div>
    <div class="bar" style="margin-top:10px"><i style="width:${st.total ? Math.round(st.solved / st.total * 100) : 0}%"></i></div>
    <div class="row"><button class="btn primary" data-act="trainTopic" data-code="${t.code}">Тренувати тему</button>${t.theory ? `<button class="btn quiet" data-go="theory" data-code="${t.code}">Теорія</button>` : ''}</div></div>` :
    `<div class="card empty">${dino('hi')}<p>Цю тему ще наповнюємо. Скоро тут з'являться завдання і теорія.</p></div>`}
  <h2 class="h">Підтеми</h2>
  <div class="card">${t.subs.map(s => {
    const ss = subStat(s.code); const gap = isGap(s.code);
    const state = !s.ids.length ? 'скоро' : ss.n ? (gap ? `прогалина · ${ss.pct}%` : `${ss.pct}% правильних`) : `${tasksTxt(s.ids.length)}`;
    return `<div class="subrow"><div><p>${esc(s.title)}</p><span class="state ${gap ? 'gap' : ss.pct >= 80 ? 'st-ok' : ''}">${state}</span>${fqPill(s)}</div>
      ${s.ids.length ? `<button class="btn ${gap ? 'primary' : 'quiet'}" data-act="trainSub" data-code="${s.code}">${gap ? 'Підтягнути' : 'Тренувати'}</button>` : ''}</div>`;
  }).join('')}</div>`;
};
SCREENS.theory = async p => {
  const t = TOP[p.code];
  view.innerHTML = `${topbar('Теорія', p.back ? 'resume' : 'topic')}<p class="muted">Завантаження…</p>`;
  if (!p.back) $('.top .icon').dataset.code = p.code;
  const pk = await pack(p.code);
  const th = pk.theory;
  const rules = th.rules.filter(r => !p.sub || !r.subtopic || r.subtopic === p.sub);
  view.innerHTML = `${topbar('Теорія · ' + SUBJ[t.subj].short, p.back ? 'resume' : 'topic')}
    <p class="meta-line">${t.code}</p><h1 class="title">${esc(th.title)}</h1>
    ${th.intro ? talk(t.subj, '', helperOf(t.subj).name, `<span>${esc(th.intro)}</span>`) : ''}
    ${rules.map(r => `<section class="card rule ${p.sub && r.subtopic === p.sub ? 'hl' : ''}"><h3>${esc(r.title)}</h3>${ruleHtml(r.text)}</section>`).join('')}
    ${p.sub ? `<button class="link" data-go="theory" data-code="${t.code}">Уся теорія теми</button>` : ''}
    <button class="btn primary wide" data-act="${p.back ? 'resume' : 'trainTopic'}" data-code="${t.code}">${p.back ? 'Повернутися до завдань' : 'До завдань'}</button>`;
  if (!p.back) $('.top .icon').dataset.code = p.code;
};

// ---------- mistakes ----------
SCREENS.mistakes = () => {
  const due = dueIds(), wrong = wrongIds();
  const gaps = Object.values(SUB).filter(s => s.ids.length && isGap(s.code));
  const later = Object.keys(S.t).filter(id => S.t[id][4] > TD()).length;
  view.innerHTML = `${brand()}<h1 class="title">Помилки</h1>
  <section class="card"><div class="between"><h2 style="font-size:20px">Повторення на сьогодні</h2><span class="pill ${due.length ? 'peach' : 'mint'}">${due.length}</span></div>
    <p class="muted small" style="margin:8px 0 0">Завдання, де ви помилилися, повертаються через 1, 3, 7 і 14 днів. Помилка на повторенні – знову через день.${later ? ` Ще ${tasksTxt(later)} чекають своєї черги.` : ''}</p>
    ${due.length ? `<button class="btn primary wide" data-act="trainIds" data-kind="due">Повторити ${tasksTxt(due.length)}</button>` : ''}</section>
  <h2 class="h">Прогалини</h2>
  ${gaps.length ? `<div class="card">${gaps.map(s => `<div class="subrow"><div><p>${esc(s.title)}</p><span class="state gap">${SUBJ[s.subj].short} · ${subStat(s.code).pct}% правильних</span></div><button class="btn primary" data-act="trainSub" data-code="${s.code}">Підтягнути</button></div>`).join('')}</div>`
    : `<div class="card empty">${dino('hi')}<p>Прогалин немає. Прогалина з'являється, коли в підтемі менше 60 % правильних або дві помилки з останніх п'яти.</p></div>`}
  ${wrong.length ? `<button class="btn quiet wide" data-act="trainIds" data-kind="wrong">Усі завдання з останньою помилкою (${wrong.length})</button>` : ''}`;
};

// ---------- stats ----------
function cheapest() {
  const rows = [];
  for (const s of Object.values(SUB)) {
    if (!s.ids.length || !studied(s.code)) continue;
    const t = TOP[s.topic];
    const ss = subStat(s.code);
    rows.push({s, t, ss, score: (s.v || s.l || 0.05) / MAXPTS[s.subj] * (1 - mastery(s.code))});
  }
  return rows.filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, 5);
}
const freqTxt = s => { if (s.b) return 'база 5–6 класу'; const p = Math.round((s.p != null ? s.p : 1 - Math.exp(-(s.l || 0.05))) * 100); return p >= 85 ? 'трапляється майже в кожному тесті' : `трапляється приблизно в ${Math.max(5, Math.round(p / 5) * 5)} % тестів`; };
SCREENS.stats = () => {
  const ids = Object.keys(S.t);
  const att = ids.reduce((a, id) => a + S.t[id][0], 0), ok = ids.reduce((a, id) => a + S.t[id][1], 0);
  const td = TD();
  const days = Array.from({length: 14}, (_, i) => td - 13 + i);
  const mx = Math.max(5, ...days.map(d => (S.days[d] || [0])[0]));
  const cheap = cheapest();
  const subjBlock = subj => {
    const topics = CAT.subjects[subj].topics.filter(t => t.n);
    const total = topics.reduce((a, t) => a + t.n, 0);
    const solved = topics.reduce((a, t) => a + topicStat(t).solved, 0);
    const tried = topics.map(t => ({t, st: topicStat(t)})).filter(x => x.st.pct !== null).sort((a, b) => a.st.pct - b.st.pct);
    return `<section class="card"><div class="between"><h2 style="font-size:18px">${SUBJ[subj].name}</h2><span class="muted small">${solved} з ${total}</span></div>
      <div class="bar mint" style="margin:10px 0 6px"><i style="width:${total ? Math.round(solved / total * 100) : 0}%"></i></div>
      ${tried.length ? tried.map(x => `<div class="mrow2"><span style="text-align:left;font-weight:400">${esc(x.t.title)}</span><span>${x.st.pct}%</span><div class="bar"><i style="width:${x.st.pct}%"></i></div></div>`).join('') : '<p class="muted small" style="margin:6px 0 0">Тут з\'явиться точність за темами, щойно ви розв\'яжете перші завдання.</p>'}</section>`;
  };
  const sims = S.sims.slice(-5).reverse();
  view.innerHTML = `${brand()}<h1 class="title">Статистика</h1>
  <div class="kpis">
    <div class="kpi"><b>${fmt(att)}</b><span>відповідей усього</span></div>
    <div class="kpi"><b>${att ? Math.round(ok / att * 100) : 0}%</b><span>правильних</span></div>
    <div class="kpi"><b>${solvedCount(ids)}</b><span>${plural(solvedCount(ids), 'завдання розв\'язано', 'завдання розв\'язано', 'завдань розв\'язано')}</span></div>
    <div class="kpi"><b>${S.lastDay >= td - 1 ? S.streak : 0}</b><span>${plural(S.streak, 'день', 'дні', 'днів')} поспіль</span></div>
  </div>
  <section class="card" style="margin-top:12px"><b>Активність за 2 тижні</b>
    <div class="days">${days.map(d => { const v = (S.days[d] || [0])[0]; return `<div class="${v ? '' : 'zero'}" style="height:${v ? Math.max(6, Math.round(v / mx * 100)) : 3}%" title="${dayLabel(d)}: ${v}"></div>`; }).join('')}</div>
    <div class="daylbl"><span>${dayLabel(days[0])}</span><span>сьогодні</span></div></section>
  <h2 class="h">Де найдешевше взяти бали</h2>
  <section class="card">${cheap.map((r, i) => `<div class="cheap"><span class="n">${i + 1}</span><div><p><b>${esc(r.s.title)}</b></p>
      <p class="muted small">${SUBJ[r.s.subj].short} · ${freqTxt(r.s)} · ${r.ss.n >= 3 ? `ваша точність ${r.ss.pct}%` : 'ще не пробували'}</p>
      <button class="link" data-act="trainSub" data-code="${r.s.code}">Тренувати</button></div></div>`).join('') || '<p class="muted">Розв\'яжіть кілька завдань, і тут з\'явиться список.</p>'}
    <p class="muted tiny" style="margin:8px 0 0">Рахуємо, скільки балів підтема в середньому дає на НМТ (як часто трапляється і скільки балів коштує завдання) і наскільки впевнено ви її знаєте.</p></section>
  ${mySubj().map(subjBlock).join('')}
  ${sims.length ? `<h2 class="h">Симулятори</h2><section class="card">${sims.map(x => `<div class="between" style="padding:6px 0"><span>${SUBJ[x.subj].short} · ${dayLabel(x.d)}</span><b>${x.score} з ${x.max}</b></div>`).join('')}</section>` : ''}`;
};

// ---------- profile ----------
SCREENS.profile = () => {
  const lv = level();
  view.innerHTML = `${brand()}<div class="res" style="padding-top:0">${dino('hi')}<h1 class="title" style="text-align:center;margin-bottom:4px">${lv.name}</h1>
    <p class="muted">${bonesTxt(S.points)}${lv.left ? ` · ще ${lv.left} до рівня «${lv.next}»` : ''}</p>
    <div class="bar" style="margin:8px 0 4px"><i style="width:${lv.pct}%"></i></div></div>
  <h2 class="h">Ваш аватар</h2>
  ${avaPick()}
  <h2 class="h">Гардероб Тямозавра</h2>
  <div class="wardrobe">${[{id: '', name: 'Без нічого', lvl: 0}, ...OUTFITS].map(o => `<button class="item ${S.outfit === o.id ? 'on' : ''}" data-outfit="${o.id}" ${lv.i < o.lvl ? 'disabled' : ''}><b>${o.name}</b><span class="muted small">${lv.i < o.lvl ? 'з рівня «' + LEVELS[o.lvl][1] + '»' : S.outfit === o.id ? 'одягнено' : 'одягнути'}</span></button>`).join('')}</div>
  <h2 class="h">Налаштування</h2>
  <section class="card">
    <div class="setting"><span>Завдань на день</span><div class="goalpick">${[10, 20, 30, 40].map(n => `<button data-goal="${n}" class="${S.goal === n ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    <div class="setting col"><span>Звертання</span>${sexPick()}</div>
    <div class="setting col"><span>Клас</span>${gradePick()}</div>
    <div class="setting col"><span>Предмет на вибір</span>${electPick()}</div>
    <div class="setting"><span>Анімації</span><button class="toggle ${S.set.anim ? 'on' : ''}" data-toggle="anim" aria-label="Анімації" aria-pressed="${S.set.anim}"></button></div>
    <div class="setting"><span>Жарти Тямозавра</span><button class="toggle ${S.set.jokes ? 'on' : ''}" data-toggle="jokes" aria-label="Жарти" aria-pressed="${S.set.jokes}"></button></div>
  </section>
  <p class="muted small">${sync.on ? 'Прогрес зберігається у вашому акаунті Claude, тож однаковий на телефоні й комп\'ютері.' : 'Прогрес зберігається в цьому браузері.'}</p>
  <button class="link" data-act="reset">Почати все спочатку</button>`;
};

// ---------- task rendering shared by training and simulator ----------
// набір з англійської: текст з пропусками {n}, окремі тексти або запитання; варіанти – свої (A–D) або спільні (A–H)
function setBody(t) {
  const gap = n => `<span class="gap" data-gap="${n}"><b>${n}</b><span class="gv"></span></span>`;
  const para = p => `<p>${esc(p).replace(/\{(\d+)\}/g, (_, n) => gap(n))}</p>`;
  let h = t.passage ? `<div class="passage">${t.passage.map(para).join('')}</div>` : '';
  if (t.shared) h += `<div class="rightlist">${t.shared.map(o => `<div class="ritem"><span class="k">${o.key}</span><span>${esc(o.text)}</span></div>`).join('')}</div>`;
  h += t.items.map(it => {
    const head = t.mode === 'texts' ? `<div class="stext"><span class="k">${it.n}</span><div>${esc(it.text)}</div></div>`
      : `<p class="sq"><b>${it.n}</b>${it.q ? ' ' + esc(it.q) : ''}</p>`;
    const btns = it.options
      ? `<div class="sopts">${it.options.map(o => `<button class="opt sopt" data-act="spick" data-n="${it.n}" data-k="${o.key}"><span class="k">${o.key}</span><span>${esc(o.text)}</span></button>`).join('')}</div>`
      : `<div class="chips">${t.shared.map(o => `<button class="chip" data-act="spick" data-n="${it.n}" data-k="${o.key}" aria-label="${it.n} – ${o.key}">${o.key}</button>`).join('')}</div>`;
    return `<div class="sitem">${head}${btns}</div>`;
  }).join('');
  return h;
}
function taskBody(t) {
  if (t.type === 'set') return setBody(t);
  const opt = o => `<button class="opt" data-act="opt" data-k="${o.key}"><span class="k">${o.key}</span><span>${esc(o.text)}</span></button>`;
  if (t.type === 'single' || t.type === 'multi3') return `<div class="opts">${t.options.map(opt).join('')}</div>`;
  if (t.type === 'sequence') return `<p class="meta-line">Торкайтеся подій у тому порядку, в якому вони відбувалися.</p><div class="opts">${t.items.map(opt).join('')}</div>`;
  // кнопка «±»: на телефонній цифровій клавіатурі часто немає мінуса
  if (t.type === 'short') return `<div class="shortans"><input class="numans" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="Відповідь числом" aria-label="Відповідь числом"><button type="button" class="pm" data-act="pm" aria-label="Змінити знак числа">±</button></div>
    <p class="meta-line">Запишіть лише число, без одиниць. Десятковий дріб – через кому.</p>`;
  return `<div class="rightlist">${t.right.map(r => `<div class="ritem"><span class="k">${r.key}</span><span>${esc(r.text)}</span></div>`).join('')}</div>
    ${t.left.map(l => `<div class="mrow"><div class="mleft"><span class="k">${l.key}</span><span>${esc(l.text)}</span></div>
    <div class="chips">${t.right.map(r => `<button class="chip" data-act="chip" data-l="${l.key}" data-k="${r.key}" aria-label="${l.key} – ${r.key}">${r.key}</button>`).join('')}</div></div>`).join('')}`;
}
const emptyPick = t => t.type === 'matching' || t.type === 'set' ? {} : t.type === 'single' ? null : t.type === 'short' ? '' : [];
// число з відповіді учня: кома або крапка, пробіли між розрядами прибираємо
const numOf = s => { const x = String(s || '').replace(/\s/g, '').replace(',', '.'); return /^[-−]?\d+(\.\d+)?$/.test(x) ? Number(x.replace('−', '-')) : NaN; };
function applyPick(t, pick, el) {
  const k = el.dataset.k;
  if (t.type === 'single') return k;
  if (t.type === 'matching') { const p = Object.assign({}, pick); p[el.dataset.l] = k; return p; }
  if (t.type === 'set') { const p = Object.assign({}, pick), n = el.dataset.n; if (p[n] === k) delete p[n]; else p[n] = k; return p; }
  const p = pick.slice(), i = p.indexOf(k);
  if (i >= 0) p.splice(i, 1);
  else if (t.type === 'sequence' || p.length < 3) p.push(k);
  return p;
}
function paintPick(t, pick, root = view) {
  if (t.type === 'single') $$('.opt', root).forEach(b => b.classList.toggle('sel', b.dataset.k === pick));
  if (t.type === 'multi3') $$('.opt', root).forEach(b => b.classList.toggle('sel', pick.includes(b.dataset.k)));
  if (t.type === 'sequence') $$('.opt', root).forEach(b => { const n = pick.indexOf(b.dataset.k); b.classList.toggle('sel', n >= 0); b.querySelector('.k').textContent = n >= 0 ? n + 1 : b.dataset.k; });
  if (t.type === 'matching') $$('.chip', root).forEach(c => c.classList.toggle('sel', pick[c.dataset.l] === c.dataset.k));
  if (t.type === 'short') { const i = $('.numans', root); if (i && i.value !== pick) i.value = pick || ''; }
  if (t.type === 'set') {
    $$('[data-act="spick"]', root).forEach(b => b.classList.toggle('sel', pick[b.dataset.n] === b.dataset.k));
    $$('.gap', root).forEach(g => {
      const n = g.dataset.gap, k = pick[n], it = t.items.find(x => String(x.n) === n);
      const txt = !k ? '' : it && it.options ? (it.options.find(o => o.key === k) || {}).text : k;
      g.querySelector('.gv').textContent = txt ? ' ' + txt : '';
      g.classList.toggle('filled', !!k);
    });
  }
}
const complete = (t, p) => t.type === 'set' ? Object.keys(p || {}).length === t.items.length : t.type === 'short' ? !isNaN(numOf(p)) : t.type === 'single' ? !!p : t.type === 'multi3' ? p.length === 3 : t.type === 'sequence' ? p.length === t.items.length : Object.keys(p).length === t.left.length;
const maxOf = t => t.type === 'set' ? t.items.length : t.type === 'matching' ? t.left.length : ({single: 1, sequence: 3, multi3: 3, short: 2})[t.type];
function scoreOf(t, p) {
  if (p == null) return 0;
  if (t.type === 'short') return Math.abs(numOf(p) - numOf(t.answer)) < 1e-9 ? 2 : 0;
  if (t.type === 'set') return t.items.filter(it => p[it.n] === t.answer[it.n]).length;
  if (t.type === 'single') return p === t.answer ? 1 : 0;
  if (t.type === 'multi3') return p.filter(k => t.answer.includes(k)).length;
  if (t.type === 'matching') return Object.keys(t.answer).filter(k => p[k] === t.answer[k]).length;
  if (p.length < 4) return 0;
  if (p.join() === t.answer.join()) return 3;
  const first = p[0] === t.answer[0], last = p[3] === t.answer[3];
  return first && last ? 2 : first || last ? 1 : 0;
}
function markResult(t, p, root = view) {
  $$('.opt,.chip,.numans,.pm', root).forEach(b => { b.disabled = true; });
  if (t.type === 'short') { const i = $('.numans', root); if (i) i.classList.add(scoreOf(t, p) ? 'good' : 'bad'); return; }
  if (t.type === 'set') {
    $$('[data-act="spick"]', root).forEach(b => { b.disabled = true; });
    t.items.forEach(it => {
      const a = t.answer[it.n], mine = (p || {})[it.n];
      const b = k => $(`[data-act="spick"][data-n="${it.n}"][data-k="${k}"]`, root);
      if (mine) b(mine).classList.add(mine === a ? 'good' : 'bad');
      if (mine !== a) b(a).classList.add('miss');
      const g = $(`.gap[data-gap="${it.n}"]`, root); if (g) g.classList.add(mine === a ? 'good' : 'bad');
    });
    return;
  }
  const by = k => $(`.opt[data-k="${k}"]`, root);
  if (t.type === 'single') { by(t.answer).classList.add('good'); if (p && p !== t.answer) by(p).classList.add('bad'); }
  if (t.type === 'multi3') t.options.forEach(o => { const inA = t.answer.includes(o.key), pk = (p || []).includes(o.key); by(o.key).classList.add(inA && pk ? 'good' : pk ? 'bad' : inA ? 'miss' : 'x'); });
  if (t.type === 'sequence') (p || []).forEach((k, i) => by(k).classList.add(t.answer[i] === k ? 'good' : 'bad'));
  if (t.type === 'matching') Object.entries(t.answer).forEach(([l, k]) => {
    const mine = p && p[l] ? $(`.chip[data-l="${l}"][data-k="${p[l]}"]`, root) : null;
    if (mine) mine.classList.add(p[l] === k ? 'good' : 'bad');
    if (!p || p[l] !== k) $(`.chip[data-l="${l}"][data-k="${k}"]`, root).classList.add('miss');
  });
}
function answerText(t) {
  const txt = (list, k) => (list.find(o => o.key === k) || {}).text;
  if (t.type === 'short') return t.answer;
  if (t.type === 'set') return t.items.map(it => { const k = t.answer[it.n], o = (it.options || t.shared).find(x => x.key === k); return `${it.n} – ${k}${o && t.mode !== 'texts' ? ' (' + o.text + ')' : ''}`; }).join('; ');
  if (t.type === 'single') return t.answer + ' – ' + txt(t.options, t.answer);
  if (t.type === 'multi3') return t.answer.map(k => k + ' – ' + txt(t.options, k)).join('; ');
  if (t.type === 'sequence') return t.answer.map(k => txt(t.items, k)).join(' → ');
  return Object.entries(t.answer).map(([l, k]) => txt(t.left, l) + ' – ' + txt(t.right, k)).join('; ');
}
function gptUrl(t) {
  if (t.type === 'set') {
    const body = (t.passage ? t.passage.join('\n') : t.items.map(it => it.n + ') ' + it.text).join('\n')).slice(0, 1800);
    const opts = t.shared ? 'Варіанти: ' + t.shared.map(o => o.key + ') ' + o.text).join('; ') : t.items.map(it => it.n + ': ' + it.options.map(o => o.key + ') ' + o.text).join('; ')).join('\n');
    const q = `Я готуюся до НМТ з англійської. Поясни українською, чому правильні саме ці відповіді, і дай кілька порад.\n\n${t.prompt || ''}\n${body}\n${opts}\nПравильні відповіді: ${answerText(t)}`;
    return 'https://chatgpt.com/?q=' + encodeURIComponent(q);
  }
  const list = t.type === 'short' ? 'Відповідь треба записати числом.' : t.type === 'matching'
    ? 'Перелік 1: ' + t.left.map(o => o.key + ') ' + o.text).join('; ') + '\nПерелік 2: ' + t.right.map(o => o.key + ') ' + o.text).join('; ')
    : 'Варіанти: ' + (t.options || t.items).map(o => o.key + ') ' + o.text).join('; ');
  const q = `Я готуюся до НМТ. Поясни мені простими словами це завдання, ніби я ${sx('пропустив', 'пропустила', 'пропустив(-ла)')} тему, і дай ще один схожий приклад.\n\nЗавдання: ${t.prompt}${t.source_text ? '\n' + t.source_text : ''}\n${list}\nПравильна відповідь: ${answerText(t)}\nПояснення з тренажера: ${t.explanation_full}`;
  return 'https://chatgpt.com/?q=' + encodeURIComponent(q);
}

// ---------- choosing tasks ----------
const neverTried = id => !S.t[id];
// ---------- що тренувати першим ----------
// Цінність підтеми = скільки балів НМТ вона в середньому приносить (v: імовірність × бали за формою)
// × частка, яку учень іще не вміє (1 − впевненість за останніми спробами), у частках від максимуму предмета.
const MAXPTS = {uk_lang: 45, history: 54, math: 32, geo: 46, en: 32};
function mastery(code) {
  const r = (S.sub[code] || '').slice(-8);
  const ok = r.split('1').length - 1;
  return (ok + 1.1) / (r.length + 2);
}
const todayCount = s => s.ids.filter(id => S.t[id] && S.t[id][3] === TD()).length;
function subValue(s) {
  const v = (s.v || s.l || 0.05) / MAXPTS[s.subj];
  return v * (1 - mastery(s.code)) / (1 + 0.35 * todayCount(s));
}
function rankedSubs(subj) {
  return Object.values(SUB).filter(s => s.subj === subj && s.ids.length && studied(s.code)).map(s => [s, subValue(s)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
const isDue = id => S.t[id] && S.t[id][4] && S.t[id][4] <= TD();

// ---------- план: один предмет, одна підтема за раз ----------
// Слабкому учневі важко, коли завдання стрибають з теми на тему. Тому план бере одну підтему
// і дає завдання з неї поспіль, від легших до складніших, а наприкінці – завдання на відповідність.
// Підтема засвоєна, коли з останніх 5 спроб правильні щонайменше 4. Повторення – коротким блоком у кінці.
const BLK_MIN = 5, BLK_MAX = 8;
const planSubj = () => mySubj().includes(S.psubj) ? S.psubj : 'uk_lang';
const okOf = r => r.split('1').length - 1;
const learned = code => { const r = (S.sub[code] || '').slice(-5); return r.length >= 5 && okOf(r) >= 4; };
const solved = id => S.t[id] && S.t[id][2];
const ddOf = (s, id) => +((s.dd || '')[s.ids.indexOf(id)] || 2);
const hasFresh = s => s.ids.some(id => !solved(id));
function nextBlockCode(subj, prev = null, skip = []) {
  const ok = s => s.ids.length && hasFresh(s) && !learned(s.code) && s.code !== prev && !skip.includes(s.code);
  const ranked = rankedSubs(subj).filter(ok);
  if (!ranked.length) return null;
  const best = subValue(ranked[0]), worth = s => ok(s) && subValue(s) >= best * 0.4;
  // спершу наступна підтема тієї самої теми: в історії це хронологія, у мові – від простішого до складнішого
  if (prev) {
    const subs = TOP[SUB[prev].topic].subs, k = subs.findIndex(s => s.code === prev);
    const cont = subs.slice(k + 1).find(worth);
    if (cont) return cont.code;
  }
  const first = TOP[ranked[0].topic].subs.find(worth);
  return (first || ranked[0]).code;
}
// набори з англійської довгі (5–6 пунктів), тож у блоці їх лише два
const newBlock = code => ({code, served: [], res: [], lvl: 1, run: 0, mDone: false, cap: SUB[code] && SUB[code].st ? 2 : 0});
function blockDone(b) {
  if (b.cap) return b.res.length >= b.cap;
  const r = b.res.slice(-5);
  return b.res.length >= BLK_MAX || (b.res.length >= BLK_MIN && r.filter(Boolean).length >= 4);
}
function blockRes(b, ok) {
  b.res.push(ok ? 1 : 0);
  if (ok) { b.run++; if (b.run >= 2) { b.lvl = Math.min(3, b.lvl + 1); b.run = 0; } }
  else { b.lvl = Math.max(1, b.lvl - 1); b.run = 0; }
}
function pickInBlock(b) {
  const s = SUB[b.code], mf = new Set(s.mf || []), nf = new Set(s.nf || []);
  const pool = s.ids.filter(id => !b.served.includes(id) && !mf.has(id) && !solved(id));
  if (!pool.length) return null;
  // нові завдання, потім ті, де вже помилялися, потім форми, яких немає на НМТ
  const tier = id => neverTried(id) ? (nf.has(id) ? 2 : 0) : 1;
  const top = Math.min(...pool.map(tier));
  const dist = id => { const d = ddOf(s, id); return d <= b.lvl ? b.lvl - d : (d - b.lvl) * 1.5; };
  return shuffle(pool.filter(id => tier(id) === top)).sort((x, y) => dist(x) - dist(y))[0];
}
function matchInBlock(b) {
  const c = (SUB[b.code].mf || []).filter(id => !b.served.includes(id) && !solved(id));
  return shuffle(c.filter(neverTried))[0] || shuffle(c)[0] || null;
}
function startPlan() {
  const pl = planToday();
  sess = {ids: [], i: 0, ok: 0, earned: 0, wrong: [], inRow: 0, miss: {}, kind: 'plan', subj: planSubj(), title: '', lvl: level().i, levelUp: false, planDone: false,
    goalAt: pl.done < S.goal ? S.goal : pl.done + BLK_MAX, blk: null, last: null, skip: [], rev: null, revI: 0, intro: null};
  R = {name: 'train', p: {}}; tabsEl.hidden = true; document.querySelector('.app').classList.add('full');
  planAdvance();
}
async function serve(id) {
  if (sess.blk) sess.blk.served.push(id);
  await ensure([id]);
  if (!TASK[id]) return planAdvance();
  sess.ids.push(id); sess.i = sess.ids.length - 1;
  showTask();
}
function planAdvance() {
  const b = sess.blk;
  if (b) {
    let id = null;
    if (!b.mDone) {
      id = blockDone(b) ? null : pickInBlock(b);
      if (!id && !b.cap) {
        // до мети дня лишилося 1–2 завдання: доберемо їх із цієї ж теми, а не з нової
        const left = sess.goalAt - planToday().done - (matchInBlock(b) ? 1 : 0);
        if (left > 0 && left <= 2) { b.cap = b.res.length + left; id = pickInBlock(b); }
      }
      // завдання на відповідність – останнє в блоці
      if (!id) { b.mDone = true; id = matchInBlock(b); }
    }
    if (id) return serve(id);
    sess.last = b; sess.blk = null;
  }
  const left = sess.goalAt - planToday().done;
  if (left > 0 && (left >= 3 || !sess.ids.length)) {
    const code = nextBlockCode(sess.subj, sess.last && sess.last.code, sess.skip);
    if (code) return planIntro(code);
  }
  if (sess.rev === null) {
    sess.rev = shuffle(dueIds().filter(id => SUB[subOfId(id)].subj === sess.subj && !sess.ids.includes(id))).slice(0, 3);
    if (sess.rev.length) return planIntro('rev');
  }
  if (sess.revI < sess.rev.length) return serve(sess.rev[sess.revI++]);
  if (!sess.ids.length) { sess = null; go('today'); toast('Тут усе засвоєно. Спробуйте симулятор НМТ'); return; }
  resultScreen();
}
async function planIntro(what) {
  sess.intro = what;
  R = {name: 'train', p: {}};
  const last = sess.last && !sess.last.shown ? sess.last : null;
  if (last) last.shown = true;
  const won = last && learned(last.code);
  const lastLine = last ? `<p class="muted">${won ? `Тему «${esc(focusLabel(SUB[last.code]))}» засвоєно!` : `До теми «${esc(focusLabel(SUB[last.code]))}» ще повернемося.`}</p>` : '';
  if (won) setTimeout(confetti, 200);
  const top = `<div class="top"><button class="icon" data-act="quit" aria-label="Вийти">${ICON.back}</button>
    <div class="bar thin"><i style="width:${Math.min(100, planToday().done / sess.goalAt * 100)}%"></i></div>
    <span class="bones">${BONE}<span id="pts">${fmt(S.points)}</span></span></div>`;
  if (what === 'rev') {
    view.innerHTML = `${top}<div class="res">${dino('hi', 'wave')}${lastLine}<h1>Коротке повторення</h1>
      <p class="big">${tasksTxt(sess.rev.length)}, які ви вже бачили. Так знання тримаються довше.</p>
      <button class="btn primary wide" data-act="blkGo">Почати</button></div>`;
    return scrollTo(0, 0);
  }
  const s = SUB[what], t = TOP[s.topic];
  view.innerHTML = `${top}<p class="muted" style="padding-top:40px;text-align:center">Завантаження…</p>`;
  const pk = await pack(t.code);
  if (!sess || sess.intro !== what) return;
  const rules = pk.theory ? pk.theory.rules.filter(r => r.subtopic === what) : [];
  const exN = rules.slice(1).some(r => r.text.includes(' ;; ')) ? 1 : 0;   // розв'язаний приклад показуємо одразу
  // засвоєну тему святкують Тямозавр і Тямка; правило пояснює Кома або Сова у відповідь на питання Тямозавра
  const head = won ? `<div class="blk-won">${duo()}${lastLine}</div>` : rules[0] ? lastLine : `<div class="blk-head">${dino('hi', 'wave')}<div>${lastLine || '<p class="muted">Нова тема.</p>'}</div></div>`;
  view.innerHTML = `${top}<div class="blk">${head}
    <p class="meta-line">${SUBJ[s.subj].short} · ${esc(shortTitle(t.title))}</p>
    <h1 class="title">${esc(s.title)}</h1>${fqPill(s)}
    ${rules[0] ? talk(s.subj, askFor(s.subj, what), rules[0].title, `<span>${esc(rules[0].text)}</span>`) : ''}
    ${rules.slice(1).filter(r => r.text.includes(' ;; ')).slice(0, 1).map(r => `<section class="card rule ex"><h3>Розв’язаний приклад</h3>${ruleHtml(r.text)}</section>`).join('')}
    ${rules.length > 1 + exN ? `<button class="link" data-go="theory" data-code="${t.code}" data-sub="${what}" data-back="1">Ще ${rules.length - 1 - exN} ${plural(rules.length - 1 - exN, 'правило', 'правила', 'правил')} з цієї теми</button>` : ''}
    <p class="muted small">${BLK_MIN}–${BLK_MAX + 1} завдань: спершу легші, далі складніші${(s.mf || []).length ? (s.subj === 'geo' ? ', наприкінці – «три з семи», як на НМТ' : ', наприкінці – на відповідність, як на НМТ') : ''}.</p>
    <button class="btn primary wide" data-act="blkGo">Почати</button>
    <button class="btn quiet wide" data-act="blkSkip">Інша тема</button></div>`;
  scrollTo(0, 0);
}
function blkGo() {
  if (!sess) return go('today');
  if (sess.intro && sess.intro !== 'rev') sess.blk = newBlock(sess.intro);
  sess.intro = null;
  planAdvance();
}
function blkSkip() {
  if (!sess || !sess.intro) return;
  sess.skip.push(sess.intro); sess.intro = null;
  planAdvance();
}
// наступна тема плану – для підказки на головному екрані
const nextFocus = () => { const c = nextBlockCode(planSubj()); return c ? SUB[c] : null; };
function subQueue(code, n = 10) {
  const ids = SUB[code].ids;
  const a = ids.filter(neverTried), b = ids.filter(id => S.t[id] && !S.t[id][2]), c = shuffle(ids.filter(id => S.t[id] && S.t[id][2]));
  return [...a, ...b, ...c].slice(0, n);
}
function topicQueue(code, n = 12) {
  const lists = TOP[code].subs.map(s => subQueue(s.code, n));
  const q = [];
  while (q.length < n && lists.some(l => l.length)) lists.forEach(l => { if (l.length && q.length < n) q.push(l.shift()); });
  return q;
}

// ---------- training session ----------
let sess = null;
async function startSession(ids, kind, title, parent = null) {
  if (!ids.length) { toast('Тут поки немає завдань'); return; }
  sess = {ids, i: 0, ok: 0, earned: 0, wrong: [], inRow: 0, miss: {}, kind, title, lvl: level().i, levelUp: false, planDone: false, parent};
  view.innerHTML = `<p class="muted" style="padding-top:40px;text-align:center">Завантаження…</p>`;
  R = {name: 'train', p: {}}; tabsEl.hidden = true; document.querySelector('.app').classList.add('full');
  await ensure(ids);
  sess.ids = ids.filter(id => TASK[id]);
  if (kind === 'repair') return repairIntro();
  showTask();
}
// ---------- ремонт навички 5–6 класу ----------
// Хибний варіант у математиці – це модель типової помилки: діагноз пояснює, що сталося,
// а якщо причина в старій прогалині (десяткові дроби, пропорція), учень іде на 3–4 вправи з неї
// і повертається туди, де зупинився.
function diagOf(t, p) {
  if (t.type === 'single') { const o = (t.options || []).find(o => o.key === p); return o && o.d ? o : null; }
  if (t.type === 'short') return (t.miss || []).find(m => Math.abs(numOf(m.v) - numOf(p)) < 1e-9) || null;
  return null;
}
async function repair(code) {
  if (!sess || !SUB[code]) return;
  const par = sess;
  par.i++;   // поточне завдання вже перевірене – після ремонту йдемо до наступного
  S.rep = S.rep || {}; S.rep[code] = (S.rep[code] || 0) + 1; save();
  await startSession(subQueue(code, 4), 'repair', SUB[code].title, par);
}
async function repairIntro() {
  const code = TASK[sess.ids[0]].subtopics[0], s = SUB[code], t = TOP[s.topic];
  R = {name: 'train', p: {}};
  const pk = await pack(t.code);
  const rules = pk.theory ? pk.theory.rules.filter(r => r.subtopic === code) : [];
  const main = rules.find(r => !r.text.includes(' ;; ')), ex = rules.find(r => r.text.includes(' ;; '));
  view.innerHTML = `<div class="top"><button class="icon" data-act="quit" aria-label="Повернутися">${ICON.back}</button><span class="top-title">Повторимо базу</span></div>
    <div class="blk"><p class="meta-line">${SUBJ[s.subj].short} · навичка 5–6 класу</p>
    <h1 class="title">${esc(s.title)}</h1>
    ${main ? talk(s.subj, askFor(s.subj, code), main.title, `<span>${esc(main.text)}</span>`) : ''}
    ${ex ? `<section class="card rule ex"><h3>Розв’язаний приклад</h3>${ruleHtml(ex.text)}</section>` : ''}
    <p class="muted small">${tasksTxt(sess.ids.length)} на цю навичку, а потім повернемося туди, де ви зупинилися.</p>
    <button class="btn primary wide" data-act="repGo">Почати</button>
    <button class="btn quiet wide" data-act="quit">Повернутися без вправ</button></div>`;
  scrollTo(0, 0);
}
function showTask() {
  const t = TASK[sess.ids[sess.i]];
  sess.pick = emptyPick(t); sess.checked = false;
  const plan = sess.kind === 'plan';
  R = {name: 'train', p: {}};
  view.innerHTML = `<div class="top"><button class="icon" data-act="quit" aria-label="Вийти">${ICON.back}</button>
    <div class="bar thin"><i style="width:${plan ? Math.min(100, planToday().done / sess.goalAt * 100) : sess.i / sess.ids.length * 100}%"></i></div>
    <span class="bones">${BONE}<span id="pts">${fmt(S.points)}</span></span></div>
  <p class="meta-line">${SUBJ[t.subject].short} · ${plan ? esc(focusLabel(SUB[t.subtopics[0]])) : `${sess.i + 1} з ${sess.ids.length}`} · ${typeName(t)}</p>
  <h1 class="q${t.type === 'set' ? ' instr' : ''}">${esc(t.prompt || '')}</h1>
  ${srcBlock(t)}
  ${taskBody(t)}
  <div id="act">${t.type === 'single' ? '' : `<button class="btn primary wide" data-act="check" disabled>Перевірити</button>`}</div>
  <div id="fb"></div>`;
  scrollTo(0, 0);
}
function trainPick(el) {
  if (sess.checked) return;
  const t = TASK[sess.ids[sess.i]];
  sess.pick = applyPick(t, sess.pick, el);
  if (t.type === 'single') return check();
  paintPick(t, sess.pick);
  const b = $('[data-act="check"]'); if (b) b.disabled = !complete(t, sess.pick);
}
function check() {
  if (sess.checked) return;
  const t = TASK[sess.ids[sess.i]], p = sess.pick;
  sess.checked = true;
  const sc0 = scoreOf(t, p), ok = t.type === 'set' ? sc0 >= maxOf(t) - 1 : sc0 === maxOf(t);
  const sc = t.subtopics[0];
  let gain = record(t, ok), bonus = '';
  if (ok) {
    sess.ok++; sess.inRow++; sess.miss[sc] = 0;
    if (sess.inRow % 5 === 0 && gain) { gain += 20; S.points += 20; bonus = '5 поспіль!'; }
  } else {
    sess.inRow = 0; sess.miss[sc] = (sess.miss[sc] || 0) + 1;
    if (!sess.wrong.includes(t.id)) sess.wrong.push(t.id);
  }
  let goalNow = false;
  if (sess.kind === 'plan') {
    if (sess.blk && sess.blk.served.includes(t.id)) blockRes(sess.blk, ok);
    const pl = planToday(); pl.done += t.type === 'set' ? t.items.length : 1;
    if (pl.done >= S.goal && !pl.bonus) { pl.bonus = true; S.points += 50; sess.earned += 50; sess.planDone = true; goalNow = true; }
  }
  sess.earned += gain;
  if (level().i > sess.lvl) { sess.levelUp = true; sess.lvl = level().i; }
  const joke = ok && S.okTotal % 7 === 0 ? pickJoke(t.subject) : '';
  save();
  markResult(t, p);
  // реакція Тямозавра: підскок, на серії 5, 10, 15… – сальто, на помилку – здригається
  const r = sess.inRow, streak = ok && r === 3 ? 3 : 0;   // 5, 10… уже позначає бонус «5 поспіль!»
  const react = !ok ? 'flinch' : r >= 5 && r % 5 === 0 ? 'flip' : 'hop';
  if (goalNow || (ok && r >= 10 && r % 5 === 0)) setTimeout(confetti, 150);
  $('#act').innerHTML = '';
  $('#pts').textContent = fmt(S.points);
  const dg = ok ? null : diagOf(t, p);
  const rs = dg && dg.r && SUB[dg.r] && SUB[dg.r].ids.length && sess.kind !== 'repair' ? SUB[dg.r] : null;
  $('#fb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}">
    <div class="fb-head">${dino(ok ? 'yay' : 'oops', react)}
      <div><p class="fb-title">${t.type === 'set' ? `${sc0} з ${maxOf(t)}. ${ok ? praise() : sc0 ? 'Розберімо помилки' : 'Не біда, розберімося'}` : ok ? praise() : sc0 ? 'Майже! Розберімося' : 'Не біда, розберімося'}${streak ? `<span class="streak">${streak} поспіль</span>` : ''}</p>${gain ? `<p class="gain">+${bonesTxt(gain)}${bonus ? ' · ' + bonus : ''}</p>` : ''}</div></div>
    ${!ok && t.type === 'short' ? `<p>Правильна відповідь: <b>${esc(t.answer)}</b></p>` : ''}
    ${dg ? `<p class="diag"><b>Що, схоже, сталося.</b> ${esc(dg.d)}</p>` : ''}
    <p>${esc(t.explanation_short)}</p>
    ${rs ? `<div class="repair"><p class="small">Ця помилка – з 5–6 класу. Кілька коротких вправ, і повернемося сюди.</p><button class="btn accent wide" data-act="repair" data-code="${rs.code}">Підтягнути: ${esc(rs.title.toLowerCase())}</button></div>` : ''}
    ${ok && t.mnemonic ? `<p class="memo"><b>Як запам’ятати.</b> ${esc(t.mnemonic)}</p>` : ''}
    ${joke ? `<p class="joke">${esc(joke)}</p>` : ''}
    <div id="more"></div>
    <div class="row">${ok ? '' : '<button class="btn quiet" data-act="more">Не зрозуміло</button>'}<button class="btn primary" data-act="next">Далі</button></div>
  </div>`;
  $('#fb').scrollIntoView({behavior: reduceMotion || !S.set.anim ? 'auto' : 'smooth', block: 'nearest'});
}
function more() {
  const t = TASK[sess.ids[sess.i]];
  S.nz[t.id] = (S.nz[t.id] || 0) + 1; save();
  const b = $('[data-act="more"]'); if (b) b.remove();
  const h = helperOf(t.subject);
  $('#more').innerHTML = `<div class="detail">${talk(t.subject, `${h.voc}, поясни, будь ласка, детальніше.`, '', `<span>${esc(t.explanation_full)}</span>`)}
    ${t.mnemonic ? `<p class="memo"><b>Як запам’ятати.</b> ${esc(t.mnemonic)}</p>` : ''}
    <p class="hint">Все одно незрозуміло? ChatGPT пояснить ще простіше і дасть схожий приклад.</p>
    <a class="btn accent wide" href="${gptUrl(t)}" target="_blank" rel="noopener">Пояснити в ChatGPT</a></div>`;
}
function next() {
  const t = TASK[sess.ids[sess.i]];
  const sc = t.subtopics[0];
  sess.i++;
  if (sess.levelUp) { sess.levelUp = false; return levelUpScreen(); }
  if ((sess.miss[sc] || 0) >= 2 && TOP[t.topic].theory) { sess.miss[sc] = 0; return hintScreen(t.topic, sc); }
  resume();
}
function resume() {
  if (!sess) return go('today');
  if (sess.kind === 'plan') { if (sess.intro) return planIntro(sess.intro); return sess.i < sess.ids.length ? showTask() : planAdvance(); }
  if (sess.i >= sess.ids.length) resultScreen(); else showTask();
}
function hintScreen(topic, sub) {
  R = {name: 'train', p: {}};
  const h = helperOf(TOP[topic].subj);
  view.innerHTML = `<div class="res">${pal(h.id, 'wave')}<h1>Дві помилки поспіль</h1>
    <p class="big">${h.name}: «Глянемо правило? Це хвилина, а далі піде легше».</p>
    <button class="btn primary wide" data-go="theory" data-code="${topic}" data-sub="${sub}" data-back="1">Відкрити теорію</button>
    <button class="btn quiet wide" data-act="resume">Продовжити без теорії</button></div>`;
  scrollTo(0, 0);
}
function levelUpScreen() {
  const lv = level();
  const item = OUTFITS.find(o => o.lvl === lv.i);
  setTimeout(confetti, 200);
  view.innerHTML = `<div class="res">${duo()}<h1>Новий рівень!</h1>
    <p class="big">Тепер ви – «${lv.name}».</p>
    ${item ? `<p class="muted">У гардеробі з'явилася нова річ: ${item.name.toLowerCase()}.</p><button class="btn primary wide" data-outfit="${item.id}" data-then="resume">Одягнути</button>` : ''}
    <button class="btn ${item ? 'quiet' : 'primary'} wide" data-act="resume">Далі</button></div>`;
  scrollTo(0, 0);
}
function resultScreen() {
  const n = sess.ids.length, w = sess.wrong.length;
  // жарт – лише після вдалого заняття: більшість жартів хвалять правильні відповіді
  const joke = n >= 3 && sess.ok >= n * 0.6 ? pickJoke(sess.subj || (TASK[sess.ids[0]] || {}).subject) : '';
  if (joke) save();
  R = {name: 'train', p: {}};
  if (sess.planDone || (n >= 5 && sess.ok === n)) setTimeout(confetti, 200);
  view.innerHTML = `<div class="res">${sess.planDone ? duo() : dino(sess.ok >= n / 2 ? 'yay' : 'hi', 'jump')}
    <h1>${sess.planDone ? 'План виконано!' : sess.ok === n ? 'Ідеально!' : 'Готово!'}</h1>
    <p class="big">${sess.ok} з ${n} правильно</p>
    ${sess.earned ? `<p class="gain">+${bonesTxt(sess.earned)}${sess.planDone ? ' (з них 50 за план дня)' : ''}</p>` : ''}
    ${joke ? `<p class="joke">${esc(joke)}</p>` : ''}
    ${sess.parent ? `<button class="btn primary wide" data-act="quit">Повернутися до завдань</button>` : `${w ? `<p class="muted">Завдання з помилками повернуться завтра на повторення.</p><button class="btn primary wide" data-act="redo">Розібрати помилки зараз (${w})</button>` : ''}
    <button class="btn ${w ? 'quiet' : 'primary'} wide" data-go="today">На головну</button>`}</div>`;
  scrollTo(0, 0);
}

// ---------- simulator ----------
const FORMAT = {uk_lang: [['single', 25], ['matching', 5]], history: [['single', 20], ['matching', 4], ['sequence', 3], ['multi3', 3]], geo: [['single', 20], ['short', 4], ['multi3', 6]], en: [['set', 6]]};
const FMT_TXT = {en: 'читання (4 тексти, 22 завдання) і використання мови (2 тексти з пропусками, 10 завдань), максимум 32 бали', uk_lang: '25 завдань з однією правильною відповіддю і 5 на відповідність, максимум 45 балів', history: '20 завдань з однією відповіддю, 4 на відповідність, 3 на послідовність і 3 «три із семи», максимум 54 бали', geo: '20 завдань з однією відповіддю, 4 задачі з короткою відповіддю числом і 6 «три із семи», максимум 46 балів'};
let SIM = null;
SCREENS.simStart = async p => {
  // математика поки лише в тренуванні (пілотна тема), симулятора з неї ще немає
  const subj = FORMAT[p.subj] ? p.subj : FORMAT[SCREENS.simStart.last] ? SCREENS.simStart.last : 'uk_lang';
  SCREENS.simStart.last = subj;
  view.innerHTML = `${topbar('Симулятор НМТ')}<p class="muted">Завантаження…</p>`;
  await ensureSubject(subj);
  const all = Object.values(TASK).filter(t => t.subject === subj);
  const lacks = FORMAT[subj].filter(([ty, n]) => all.filter(t => t.type === ty).length < n);
  const fmtTxt = FMT_TXT[subj];
  view.innerHTML = `${topbar('Симулятор НМТ')}
  <div class="seg">${mySubj().filter(s => FORMAT[s]).map(s => `<button data-go="simStart" data-subj="${s}" class="${s === subj ? 'on' : ''}">${SUBJ[s].short}</button>`).join('')}</div>
  <div class="res" style="padding-top:0">${dino('hi')}<h1 class="title" style="text-align:center">${SUBJ[subj].name}</h1></div>
  <section class="card"><p style="margin:0">${subj === 'en' ? '32 завдання в шести текстах' : '30 завдань'} як на НМТ: ${fmtTxt}. На все – 60 хвилин. Відповіді можна змінювати, а результат і пояснення побачите в кінці.</p>
  ${subj === 'history' && S.grade === 10 ? '<p class="muted small">На справжньому НМТ є й історія з 1945 року, яку проходять в 11 класі, тож у симуляторі вона теж трапиться.</p>' : ''}
  ${lacks.length || all.length < (subj === 'en' ? 6 : 30) ? `<p class="muted small">Поки база наповнюється, симулятор збирає тест з наявних тем (${tasksTxt(all.length)}). Деяких форматів може бракувати.</p>` : ''}
  <button class="btn primary wide" data-act="simGo" data-subj="${subj}" ${all.length < (subj === 'en' ? 3 : 10) ? 'disabled' : ''}>Почати тест</button></section>`;
};
// зважений випадковий порядок: частіші на НМТ теми й підтеми потрапляють у симулятор частіше
const wkey = w => Math.pow(Math.random(), 1 / Math.max(w, 0.02));
// англійська: шість наборів у порядку НМТ (1–5, 6–10, 11–16, 17–22, 23–27, 28–32)
const EN_SIM = [['АН-01.1'], ['АН-02.1'], ['АН-03.1'], ['АН-04.1'], ['АН-05.1', 'АН-05.2'], ['АН-06.1']];
async function buildSim(subj) {
  await ensureSubject(subj);
  const all = Object.values(TASK).filter(t => t.subject === subj);
  const recent = new Set(S.sims.slice(-3).flatMap(s => s.ids || []));
  if (subj === 'en') return EN_SIM.map(codes => {
    const c = shuffle(all.filter(t => t.type === 'set' && codes.includes(t.subtopics[0])));
    return (c.find(t => !recent.has(t.id) && !S.t[t.id]) || c.find(t => !recent.has(t.id)) || c[0] || {}).id;
  }).filter(Boolean);
  const out = [];
  for (const [type, n] of FORMAT[subj]) {
    const byTopic = {};
    all.filter(t => t.type === type).map(t => [t, wkey((SUB[t.subtopics[0]] || {}).l || 0.05)])
      .sort((a, b) => (recent.has(a[0].id) - recent.has(b[0].id)) || (b[1] - a[1])).forEach(([t]) => { (byTopic[t.topic] = byTopic[t.topic] || []).push(t); });
    const keys = Object.keys(byTopic).map(k => [k, wkey(TOP[k] ? TOP[k].w : 0.3)]).sort((a, b) => b[1] - a[1]).map(x => x[0]), pick = [];
    while (pick.length < n && keys.some(k => byTopic[k].length)) for (const k of keys) if (byTopic[k].length && pick.length < n) pick.push(byTopic[k].shift());
    pick.sort((a, b) => a.topic.localeCompare(b.topic));
    out.push(...pick);
  }
  if (out.length < 30) { const used = new Set(out.map(t => t.id)); out.push(...shuffle(all.filter(t => !used.has(t.id) && t.type === 'single')).slice(0, 30 - out.length)); }
  return out.slice(0, 30).map(t => t.id);
}
async function simGo(subj) {
  const ids = await buildSim(subj);
  SIM = {subj, ids, i: 0, picks: {}, start: Date.now(), dur: 60 * 60 * 1000, confirm: false};
  clearInterval(simGo.timer);
  simGo.timer = setInterval(tick, 1000);
  simShow();
}
function tick() {
  if (!SIM || SIM.done) return clearInterval(simGo.timer);
  const left = SIM.dur - (Date.now() - SIM.start);
  if (left <= 0) { toast('Час вийшов'); return simFinish(); }
  const el = $('#timer'); if (el) { el.textContent = mmss(left); el.classList.toggle('low', left < 5 * 60 * 1000); }
}
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function simShow() {
  R = {name: 'sim', p: {}}; tabsEl.hidden = true; document.querySelector('.app').classList.add('full');
  const t = TASK[SIM.ids[SIM.i]];
  const p = SIM.picks[t.id] ?? emptyPick(t);
  const answered = SIM.ids.filter(id => SIM.picks[id] != null && complete(TASK[id], SIM.picks[id])).length;
  const last = SIM.i === SIM.ids.length - 1;
  view.innerHTML = `<div class="top"><button class="icon" data-act="simAsk" aria-label="Завершити">${ICON.back}</button>
    <span class="top-title">${SUBJ[SIM.subj].short} · ${SIM.i + 1} з ${SIM.ids.length}</span>
    <span class="timer" id="timer" style="margin-left:auto">${mmss(SIM.dur - (Date.now() - SIM.start))}</span></div>
  <p class="meta-line">${typeName(t)} · ${maxOf(t)} ${plural(maxOf(t), 'бал', 'бали', 'балів')}</p>
  <h1 class="q${t.type === 'set' ? ' instr' : ''}">${esc(t.prompt || '')}</h1>
  ${srcBlock(t)}
  ${taskBody(t)}
  <div class="row"><button class="btn quiet" data-act="simPrev" ${SIM.i ? '' : 'disabled'}>Назад</button><button class="btn primary" data-act="${last ? 'simAsk' : 'simNext'}">${last ? 'Завершити тест' : 'Далі'}</button></div>
  <div class="cells">${SIM.ids.map((id, i) => `<button class="cell ${SIM.picks[id] != null && complete(TASK[id], SIM.picks[id]) ? 'done' : ''} ${i === SIM.i ? 'cur' : ''}" data-act="simJump" data-i="${i}" aria-label="Завдання ${i + 1}">${i + 1}</button>`).join('')}</div>
  ${SIM.confirm ? `<section class="card"><p style="margin:0">${answered < SIM.ids.length ? `Без відповіді ще ${SIM.ids.length - answered}. ` : ''}Завершити тест і подивитися результат?</p><div class="row"><button class="btn quiet" data-act="simCancel">Ні, ще подумаю</button><button class="btn primary" data-act="simFinish">Завершити</button></div></section>` : `<p class="muted small">Відповіли на ${answered} з ${SIM.ids.length}. Відповіді можна змінювати до кінця тесту.</p>`}`;
  paintPick(t, p);
  if (SIM.confirm) $('.card:last-of-type').scrollIntoView({block: 'nearest'});
}
function simPick(el) {
  const t = TASK[SIM.ids[SIM.i]];
  SIM.picks[t.id] = applyPick(t, SIM.picks[t.id] ?? emptyPick(t), el);
  paintPick(t, SIM.picks[t.id]);
  const c = $(`.cell[data-i="${SIM.i}"]`); if (c) c.classList.toggle('done', complete(t, SIM.picks[t.id]));
}
function simFinish() {
  if (!SIM || SIM.done) return;
  SIM.done = true; clearInterval(simGo.timer);
  let score = 0, max = 0, answered = 0;
  SIM.res = SIM.ids.map(id => {
    const t = TASK[id], p = SIM.picks[id];
    const has = p != null && p !== '' && (Array.isArray(p) ? p.length : typeof p === 'object' ? Object.keys(p).length : true);
    const s = has ? scoreOf(t, p) : 0;
    score += s; max += maxOf(t);
    if (has) { answered++; record(t, s === maxOf(t), {award: false}); }
    return {id, s, has};
  });
  SIM.score = score; SIM.max = max;
  SIM.mins = Math.round((Date.now() - SIM.start) / 60000);
  SIM.bonus = answered >= 15 ? 100 : 0;
  const lvl = level().i;
  S.points += SIM.bonus;
  SIM.levelUp = level().i > lvl;
  S.sims.push({subj: SIM.subj, d: TD(), score, max, mins: SIM.mins, ids: SIM.ids});
  S.sims = S.sims.slice(-20);
  save();
  simResult();
}
function pickText(t, p) {
  if (p == null) return 'без відповіді';
  if (t.type === 'single' || t.type === 'short') return p || 'без відповіді';
  if (t.type === 'set') return t.items.map(it => `${it.n} – ${p[it.n] || '?'}`).join(', ');
  if (t.type === 'multi3') return p.join(', ') || 'без відповіді';
  if (t.type === 'sequence') return p.join(', ') || 'без відповіді';
  return Object.keys(t.answer).map(l => l + '–' + (p[l] || '?')).join(', ');
}
function simResult() {
  R = {name: 'simResult', p: {}};
  const pct = Math.round(SIM.score / SIM.max * 100);
  view.innerHTML = `${topbar('Результат симулятора')}
  <div class="res" style="padding-top:0">${dino(pct >= 50 ? 'yay' : 'hi', 'jump')}
    <p class="score">${SIM.score}<span class="muted" style="font-size:24px"> з ${SIM.max}</span></p>
    <p class="big">тестових балів · ${pct}%</p>
    <p class="muted small">${SIM.mins} хв${SIM.bonus ? ` · +${bonesTxt(SIM.bonus)}` : ''}</p></div>
  <p class="muted small">Таблицю переведення в шкалу 100–200 щороку затверджують окремо, тому тут показуємо тестовий бал – його й порівнюйте від спроби до спроби.</p>
  <h2 class="h">Розбір завдань</h2>
  <section class="card">${SIM.res.map((r, i) => { const t = TASK[r.id]; const mx = maxOf(t); return `<details class="review"><summary><span>${i + 1}. ${esc(t.prompt.split('\n')[0].slice(0, 70))}${t.prompt.length > 70 ? '…' : ''}</span><b class="state ${r.s === mx ? 'st-ok' : 'st-bad'}" style="white-space:nowrap">${r.s} з ${mx}</b></summary>
    ${srcBlock(t)}
    <p class="small">Ваша відповідь: <b>${esc(pickText(t, SIM.picks[r.id]))}</b><br>Правильна: <b>${esc(answerText(t))}</b></p>
    <p class="small">${esc(t.explanation_short)}</p>
    ${r.s < mx ? `<p class="small" style="margin:6px 0 0">${esc(t.explanation_full)}</p><a class="link" href="${gptUrl(t)}" target="_blank" rel="noopener">Пояснити в ChatGPT</a>` : ''}</details>`; }).join('')}</section>
  ${SIM.levelUp ? `<button class="btn primary wide" data-go="profile">Новий рівень! Подивитися гардероб</button>` : ''}
  <button class="btn primary wide" data-go="stats">Найдешевші бали</button>
  <button class="btn quiet wide" data-go="today">На головну</button>`;
  scrollTo(0, 0);
}

// ---------- timeline ----------
const ERAS = [['Давнина', 0, 1], ['Русь', 2, 3], ['Литва і Польща', 4, 6], ['Козацька доба', 7, 10], ['XIX століття', 11, 16], ['1900–1921', 17, 21], ['Міжвоєння', 22, 24], ['Друга світова', 25, 25], ['1945–1991', 26, 29], ['Незалежність', 30, 31]];
let TL = null, TLG = null;
const eraOf = code => { const n = +code.split('-')[1]; return ERAS.findIndex(e => n >= e[1] && n <= e[2]); };
async function loadTL() { if (!TL) TL = await getJSON('data/timeline.json?v=' + CAT.version); return TL; }
SCREENS.timeline = async p => {
  const era = p.era === undefined ? (SCREENS.timeline.era ?? -1) : +p.era;
  SCREENS.timeline.era = era;
  view.innerHTML = `${topbar('Стрічка часу')}<p class="muted">Завантаження…</p>`;
  const tl = await loadTL();
  const list = tl.filter(e => era < 0 || eraOf(e.c) === era);
  let lastEra = -2;
  view.innerHTML = `${topbar('Стрічка часу')}
  <div class="chipsrow" role="tablist"><button data-go="timeline" data-era="-1" class="${era < 0 ? 'on' : ''}">Усе</button>${ERAS.map((e, i) => `<button data-go="timeline" data-era="${i}" class="${era === i ? 'on' : ''}">${e[0]}</button>`).join('')}</div>
  <button class="btn primary wide" data-act="tlGame" style="margin:4px 0 16px">Гра «Що було раніше?»</button>
  <div class="tl">${list.map(e => { const er = eraOf(e.c); const head = er !== lastEra && era < 0 ? `<p class="era">${ERAS[er][0]}</p>` : ''; lastEra = er; return `${head}<div class="ev"><span class="y">${esc(e.y)}</span><p>${esc(e.t)}</p></div>`; }).join('')}</div>`;
};
function tlGame() {
  const era = SCREENS.timeline.era ?? -1;
  const pool = TL.filter(e => era < 0 || eraOf(e.c) === era);
  TLG = {round: 0, ok: 0, pool, cur: null};
  tlRound();
}
function tlRound() {
  const pool = TLG.pool;
  let a, b, guard = 0;
  do { a = rnd(pool); b = rnd(pool); guard++; } while ((Math.abs(a.s - b.s) < 1 || a === b) && guard < 200);
  TLG.cur = [a, b]; TLG.answered = false;
  R = {name: 'tlgame', p: {}}; tabsEl.hidden = true; document.querySelector('.app').classList.add('full');
  view.innerHTML = `${topbar('Що було раніше?', 'timeline')}
  <p class="meta-line">Раунд ${TLG.round + 1} з 10 · правильно ${TLG.ok}</p>
  <h1 class="q">Яка подія відбулася раніше?</h1>
  <div class="duel">${[a, b].map((e, i) => `<button class="opt" data-act="tlPick" data-i="${i}"><span>${esc(e.t)}</span></button>`).join('')}</div><div id="fb"></div>`;
}
function tlPick(el) {
  if (TLG.answered) return;
  TLG.answered = true;
  const [a, b] = TLG.cur, i = +el.dataset.i;
  const right = a.s < b.s ? 0 : 1, ok = i === right;
  if (ok) TLG.ok++;
  $$('.duel .opt').forEach((x, j) => { x.disabled = true; x.classList.add(j === right ? 'good' : j === i ? 'bad' : 'x'); x.insertAdjacentHTML('beforeend', `<span class="pill line" style="margin-left:auto">${esc(TLG.cur[j].y)}</span>`); });
  TLG.round++;
  const end = TLG.round >= 10;
  $('#fb').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><div class="fb-head">${dino(ok ? 'yay' : 'oops', ok ? 'jump' : '')}<div><p class="fb-title">${ok ? praise() : 'Навпаки'}</p>${end ? `<p class="gain">${TLG.ok} з 10</p>` : ''}</div></div>
    <div class="row">${end ? `<button class="btn quiet" data-go="timeline">До стрічки</button><button class="btn primary" data-act="tlGame">Ще раз</button>` : `<button class="btn primary" data-act="tlNext">Далі</button>`}</div></div>`;
}

// ---------- competitive score calculator ----------
const CALC_DEF = {p1: 170, p2: 160, p3: 180, p4: 165, k1: 0.3, k2: 0.4, k3: 0.2, k4: 0.3, k4max: 0.5, rk: 1, gk: false, ou: 0};
function calcKB(c) {
  const den = c.k1 + c.k2 + c.k3 + (c.k4max + c.k4) / 2;
  if (!den) return 0;
  let kb = (c.k1 * c.p1 + c.k2 * c.p2 + c.k3 * c.p3 + c.k4 * c.p4) / den + c.ou;
  kb = kb * c.rk * (c.gk ? 1.02 : 1);
  return Math.min(200, Math.round(kb * 1000) / 1000);
}
SCREENS.calc = () => {
  const c = Object.assign({}, CALC_DEF, S.calc || {});
  const num = (id, label, v, step = 1, min = 0, max = 200) => `<input id="${id}" inputmode="decimal" type="number" step="${step}" min="${min}" max="${max}" value="${v}" aria-label="${label}">`;
  view.innerHTML = `${topbar('Калькулятор конкурсного бала')}
  <section class="card" style="text-align:center"><p class="muted small" style="margin:0">Конкурсний бал</p><p class="kb" id="kb">–</p><p class="muted small" style="margin:0" id="kbnote"></p></section>
  <section class="card form">
    <div class="two head"><span>Предмет НМТ</span><span>Бал</span><span>Коеф.</span></div>
    ${[['p1', 'k1', 'Українська мова'], ['p2', 'k2', 'Математика'], ['p3', 'k3', 'Історія України'], ['p4', 'k4', 'Предмет на вибір']].map(([p, k, l]) => `<div class="two"><label for="${p}">${l}</label>${num(p, l + ', бал', c[p], 1, 100, 200)}${num(k, l + ', коефіцієнт', c[k], 0.05, 0, 1)}</div>`).join('')}
    <div class="field"><label for="k4max">Найбільший коефіцієнт серед предметів на вибір для цієї спеціальності (К4макс)</label>${num('k4max', 'К4макс', c.k4max, 0.05, 0, 1)}</div>
    <div class="field"><label for="rk">Регіональний коефіцієнт</label>${num('rk', 'Регіональний коефіцієнт', c.rk, 0.01, 1, 1.1)}</div>
    <div class="field"><label for="ou">Бал за підготовчі курси (0–10)</label>${num('ou', 'Бал за курси', c.ou, 1, 0, 10)}</div>
    <label class="check"><input type="checkbox" id="gk" ${c.gk ? 'checked' : ''}> Галузевий коефіцієнт 1,02 (спеціальність з особливою підтримкою, пріоритет 1 або 2)</label>
  </section>
  <section class="card"><b>Що дасть +10 балів НМТ</b><div class="whatif" id="whatif"></div></section>
  <p class="muted small">Формула за правилами вступу 2026 року: (К1·П1 + К2·П2 + К3·П3 + К4·П4) / (К1 + К2 + К3 + (К4макс + К4) / 2) + бал за курси, далі множимо на регіональний і галузевий коефіцієнти, максимум 200. Значення за замовчуванням – лише приклад: точні коефіцієнти для вашої спеціальності є в додатку до Порядку прийому. Коли затвердять правила 2027 року, ми оновимо калькулятор.</p>`;
  calcUpdate();
};
function calcRead() {
  const c = {};
  ['p1', 'p2', 'p3', 'p4', 'k1', 'k2', 'k3', 'k4', 'k4max', 'rk', 'ou'].forEach(k => { const v = parseFloat(String($('#' + k).value).replace(',', '.')); c[k] = isFinite(v) ? v : 0; });
  c.gk = $('#gk').checked;
  return c;
}
function calcUpdate() {
  const c = calcRead();
  const bad = ['p1', 'p2', 'p3', 'p4'].some(k => c[k] < 100 || c[k] > 200);
  const kb = calcKB(c);
  $('#kb').textContent = bad ? '–' : kb.toFixed(3).replace('.', ',');
  $('#kbnote').textContent = bad ? 'Бали НМТ мають бути від 100 до 200' : kb >= 200 ? 'Більше 200 бути не може' : '';
  const subs = [['p1', 'Українська'], ['p2', 'Математика'], ['p3', 'Історія'], ['p4', 'Предмет на вибір']];
  $('#whatif').innerHTML = bad ? '' : subs.map(([k, l]) => { const d = calcKB(Object.assign({}, c, {[k]: Math.min(200, c[k] + 10)})) - kb; return `<span>${l}</span><span>+${d.toFixed(2).replace('.', ',')}</span>`; }).join('');
  S.calc = c; saveLocal();
}

// ---------- actions ----------
SCREENS.resume = () => resume();
const ACT = {
  zoom: el => el.classList.toggle('zoomed'),
  startApp: () => { S.onb = true; save(); go('today'); },
  plan: () => startPlan(),
  meetLater: () => { S.meet = TD(); save(); go('today', {keepScroll: true}); },
  blkGo: () => blkGo(),
  blkSkip: () => blkSkip(),
  psubj: el => { S.psubj = el.dataset.s; save(); go('today', {keepScroll: true}); },
  trainTopic: el => startSession(topicQueue(el.dataset.code), 'topic'),
  trainSub: el => startSession(subQueue(el.dataset.code), 'sub'),
  trainIds: el => startSession(shuffle(el.dataset.kind === 'due' ? dueIds() : wrongIds()).slice(0, 20), el.dataset.kind),
  opt: el => R.name === 'sim' ? simPick(el) : trainPick(el),
  chip: el => R.name === 'sim' ? simPick(el) : trainPick(el),
  spick: el => R.name === 'sim' ? simPick(el) : trainPick(el),
  check: () => { const t = TASK[sess.ids[sess.i]]; if (complete(t, sess.pick)) check(); },
  more, next,
  resume: () => resume(),
  quit: () => { if (sess && sess.parent) { sess = sess.parent; return resume(); } sess = null; go('today'); },
  repair: el => repair(el.dataset.code),
  pm: el => {
    const i = el.parentElement.querySelector('.numans'); if (!i || i.disabled) return;
    const v = i.value.trim();
    i.value = /^[-−]/.test(v) ? v.slice(1) : '−' + v;
    i.dispatchEvent(new Event('input', {bubbles: true})); i.focus();
  },
  repGo: () => showTask(),
  redo: () => startSession(sess.wrong.slice(), 'wrong'),
  reset: el => { if (el.dataset.sure) { const keep = {onb: true, goal: S.goal, set: S.set, ava: S.ava, sex: S.sex, grade: S.grade, elect: S.elect}; S = Object.assign(fresh(), keep); save(); go('today'); toast('Прогрес очищено'); } else { el.dataset.sure = '1'; el.textContent = 'Натисніть ще раз, щоб стерти весь прогрес'; } },
  simGo: el => simGo(el.dataset.subj),
  simNext: () => { SIM.i = Math.min(SIM.ids.length - 1, SIM.i + 1); SIM.confirm = false; simShow(); scrollTo(0, 0); },
  simPrev: () => { SIM.i = Math.max(0, SIM.i - 1); SIM.confirm = false; simShow(); scrollTo(0, 0); },
  simJump: el => { SIM.i = +el.dataset.i; SIM.confirm = false; simShow(); scrollTo(0, 0); },
  simAsk: () => { SIM.confirm = true; simShow(); },
  simCancel: () => { SIM.confirm = false; simShow(); },
  simFinish: () => simFinish(),
  tlGame: async () => { await loadTL(); tlGame(); },
  tlPick: el => tlPick(el),
  tlNext: () => tlRound(),
};
document.addEventListener('click', e => {
  if (e.target.closest('a[href]')) return;
  const el = e.target.closest('[data-act],[data-go],[data-goal],[data-toggle],[data-outfit],[data-ava],[data-sex],[data-grade],[data-elect]');
  if (!el || el.disabled) return;
  if (el.dataset.act) { if (ACT[el.dataset.act]) ACT[el.dataset.act](el); return; }
  if (el.dataset.go) { const p = Object.assign({}, el.dataset); delete p.go; if (el.dataset.go === 'resume') return resume(); return go(el.dataset.go, p); }
  if (el.dataset.ava !== undefined) { S.ava = S.ava === el.dataset.ava ? '' : el.dataset.ava; save(); return go(R.name, {keepScroll: true}); }
  if (el.dataset.sex || el.dataset.grade || el.dataset.elect) {
    const was = !!(S.sex && S.grade && S.elect);
    if (el.dataset.sex) S.sex = el.dataset.sex; else if (el.dataset.grade) S.grade = +el.dataset.grade; else S.elect = el.dataset.elect;
    if (!mySubj().includes(S.psubj)) S.psubj = 'uk_lang';
    save(); go(R.name, {keepScroll: true});
    if (!was && S.sex && S.grade && S.elect && R.name === 'today') toast('Дякую! Тепер ми знаємо тебе трохи краще.');
    return;
  }
  if (el.dataset.goal) { S.goal = +el.dataset.goal; save(); return go(R.name, {keepScroll: true}); }
  if (el.dataset.toggle) { const k = el.dataset.toggle; S.set[k] = !S.set[k]; document.body.classList.toggle('calm', !S.set.anim); save(); return go('profile', {keepScroll: true}); }
  if (el.dataset.outfit !== undefined) { S.outfit = el.dataset.outfit; save(); if (el.dataset.then === 'resume') { toast('Тямозаврові личить!'); return resume(); } return go('profile', {keepScroll: true}); }
});
document.addEventListener('input', e => {
  if (R.name === 'calc' && e.target.closest('.form')) calcUpdate();
  // коротка відповідь числом: зберігаємо введене як вибір
  if (e.target.matches('.numans')) {
    const v = e.target.value;
    if (R.name === 'sim' && SIM) { const t = TASK[SIM.ids[SIM.i]]; SIM.picks[t.id] = v; const c = $(`.cell[data-i="${SIM.i}"]`); if (c) c.classList.toggle('done', complete(t, v)); }
    else if (R.name === 'train' && sess && !sess.checked) { sess.pick = v; const b = $('[data-act="check"]'); if (b) b.disabled = !complete(TASK[sess.ids[sess.i]], v); }
  }
});
document.addEventListener('keydown', e => {
  if (e.target.matches('.numans') && e.key === 'Enter') {
    e.preventDefault();
    if (R.name === 'train' && sess && !sess.checked && complete(TASK[sess.ids[sess.i]], sess.pick)) check();
    else if (R.name === 'train' && $('[data-act="next"]')) next();
    return;
  }
  if (e.target.matches('input,select,textarea')) return;
  if (R.name === 'train' && sess) {
    const nb = $('[data-act="next"]');
    if (e.key === 'Enter' && nb) { e.preventDefault(); return next(); }
    const map = {'1': 0, '2': 1, '3': 2, '4': 3, 'а': 0, 'б': 1, 'в': 2, 'г': 3};
    const t = TASK[sess.ids[sess.i]], k = e.key.toLowerCase();
    if (t && t.type === 'single' && !sess.checked && k in map && $('.opt')) { sess.pick = t.options[map[k]].key; check(); }
  }
});
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (MAIN.includes(h) && h !== R.name && S.onb && R.name !== 'train' && R.name !== 'sim') go(h); });

// ---------- закрита бета: код доступу (один раз на пристрої; можна передати посиланням …/#k=КОД) ----------
async function betaGate() {
  let code = '';
  const m = location.hash.match(/^#k=([A-Za-z0-9-]+)/);
  if (m) { code = m[1]; history.replaceState(null, '', location.pathname + location.search); }
  else { try { code = localStorage.getItem('tz_beta') || ''; } catch (e) {} }
  if (code) { try { BKEY = await betaKey(code); try { localStorage.setItem('tz_beta', normCode(code)); } catch (e) {} return; } catch (e) {} }
  return new Promise(res => {
    view.innerHTML = `<div class="card gate"><h1>Закрита бета</h1><p>Введіть код доступу, який вам дав учитель.</p>
      <input id="bcode" class="gatein" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" aria-label="Код доступу">
      <button class="btn primary" id="bgo">Увійти</button><p id="berr" class="muted" role="alert"></p></div>`;
    const tryCode = async () => {
      const c = $('#bcode').value;
      $('#berr').textContent = 'Перевіряю…';
      try { BKEY = await betaKey(c); try { localStorage.setItem('tz_beta', normCode(c)); } catch (e) {} res(); }
      catch (e) { $('#berr').textContent = 'Код не підходить. Перевірте його або спитайте в учителя.'; }
    };
    $('#bgo').onclick = tryCode;
    $('#bcode').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); tryCode(); } });
  });
}

// ---------- start ----------
(async () => {
  document.body.classList.toggle('calm', !S.set.anim);
  if (BETA) await betaGate();
  try { await loadCatalog(); loadJokes(); }
  catch (e) { view.innerHTML = '<div class="empty"><p>Не вдалося завантажити завдання. Перевірте з\'єднання й оновіть сторінку.</p></div>'; return; }
  const h = location.hash.slice(1);
  go(!S.onb ? 'onboarding' : MAIN.includes(h) ? h : 'today');
  sync.init(() => { if (MAIN.includes(R.name) || R.name === 'onboarding') { document.body.classList.toggle('calm', !S.set.anim); go(S.onb ? R.name === 'onboarding' ? 'today' : R.name : 'onboarding', {keepScroll: true}); } });
})();

})();
