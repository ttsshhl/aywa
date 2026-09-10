#!/usr/bin/env node
/*
  build-seo.mjs — раскладывает объявления по настоящим адресам,
  которые видят Яндекс и Google.

  Что делает:
    /p/<слаг>/index.html   — страница лота: заголовок, цифры, описание,
                             скриншоты, микроразметка Product + Offer
    /c/<слаг>/index.html   — страница категории под запросы вида
                             «купить телеграм канал»
    /sitemap.xml           — карта сайта со всеми адресами

  Запуск:
    SUPABASE_URL=https://xxx.supabase.co \
    SUPABASE_ANON_KEY=eyJ... \
    node tools/build-seo.mjs

  Локальная проверка без сети:
    node tools/build-seo.mjs --fixture tools/fixture.json
*/

import { mkdir, writeFile, rm } from 'node:fs/promises';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const SITE = (process.env.SITE_URL || 'https://aywamarket.ru').replace(/\/+$/, '');
const OUT = process.env.OUT_DIR || '.';
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const KEY = process.env.SUPABASE_ANON_KEY || '';

const KIND = {
  'Приложения': 'Приложение', 'Игры': 'Игра', 'Веб-сервисы': 'Веб-сервис',
  'Телеграм-боты': 'Телеграм-бот', 'Телеграм-каналы': 'Телеграм-канал', 'ИИ': 'ИИ-проект',
};
/* заголовки категорий пишем под то, как люди ищут */
const CAT_SEO = {
  'Приложения':      { h1: 'Купить готовое мобильное приложение', kw: 'готовые приложения с выручкой' },
  'Игры':            { h1: 'Купить готовую игру',                 kw: 'браузерные и мобильные игры' },
  'Телеграм-боты':   { h1: 'Купить Телеграм-бота',                kw: 'боты с подписчиками и выручкой' },
  'Телеграм-каналы': { h1: 'Купить Телеграм-канал',               kw: 'каналы с аудиторией' },
  'Веб-сервисы':     { h1: 'Купить готовый сайт или сервис',      kw: 'веб-сервисы с клиентами' },
  'ИИ':              { h1: 'Купить ИИ-проект',                    kw: 'проекты на нейросетях' },
};

/* ── вспомогательное ─────────────────────────────────────── */
const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = n => Number(n || 0).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' ₽';

const TRANSLIT = {
  а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',
  о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',
  э:'e',ю:'yu',я:'ya',
};
const slug = s => String(s || '').toLowerCase().split('')
  .map(ch => TRANSLIT[ch] ?? ch).join('')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'proekt';

/* ── данные ──────────────────────────────────────────────── */
async function fetchListings() {
  const fixArg = process.argv.indexOf('--fixture');
  if (fixArg > -1) {
    const file = process.argv[fixArg + 1];
    console.log('читаю из файла', file);
    return JSON.parse(readFileSync(file, 'utf8'));
  }
  if (!SUPABASE_URL || !KEY) {
    console.error('не заданы SUPABASE_URL и SUPABASE_ANON_KEY');
    process.exit(1);
  }
  const url = `${SUPABASE_URL}/rest/v1/listings`
    + `?select=*&status=eq.${encodeURIComponent('Опубликовано')}&order=created_at.desc`;
  const res = await fetch(url, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
  if (!res.ok) throw new Error(`Supabase ответил ${res.status}: ${await res.text()}`);
  return res.json();
}

/* ── общая обёртка страницы ──────────────────────────────── */
function page({ title, description, canonical, image, body, jsonld }) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:locale" content="ru_RU">
<meta property="og:site_name" content="Айва">
${image ? `<meta property="og:image" content="${esc(image)}">\n<meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<!-- Yandex.Metrika counter -->
<script type="text/javascript">
(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}
k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id=112450984','ym');
ym(112450984,'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:"dataLayer",accurateTrackBounce:true,trackLinks:true});
</script>
<noscript><div><img src="https://mc.yandex.ru/watch/112450984" style="position:absolute;left:-9999px" alt=""></div></noscript>
<!-- /Yandex.Metrika counter -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
<style>
:root{--paper:#F5F4EF;--card:#fff;--ink:#121412;--muted:#5E635E;--faint:#767B76;--line:#E6E4DA;
 --quince:#177346;--gold:#E7B23E;--on-gold:#20190A;
 --ui:'Onest',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;--mono:'JetBrains Mono',monospace}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--ui);font-size:15px;line-height:1.55}
.wrap{max-width:1080px;margin:0 auto;padding:0 28px}
header{border-bottom:1px solid var(--line);background:var(--paper)}
.head{display:flex;align-items:center;justify-content:space-between;height:60px}
.brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:inherit;font-weight:700;font-size:21px;letter-spacing:-.045em}
.btn{display:inline-block;padding:11px 18px;border-radius:8px;background:var(--gold);color:var(--on-gold);
 font-weight:600;text-decoration:none;font-size:14.5px;border:1px solid var(--gold)}
.btn-l{background:none;color:var(--ink);border-color:#D2CFC3}
h1{font-size:32px;line-height:1.15;letter-spacing:-.035em;margin:14px 0 8px}
.lede{font-size:17px;color:var(--muted);margin:0 0 26px;max-width:60ch}
.pill{display:inline-block;padding:4px 12px;border-radius:20px;background:#E6F1EA;color:#0F5733;font-size:12.5px;font-weight:500}
.grid{display:grid;grid-template-columns:1fr 300px;gap:48px;align-items:start;padding-bottom:60px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:0 0 30px}
.stat{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:13px 15px}
.stat span{font-size:12px;color:var(--faint);display:block}
.stat b{font-family:var(--mono);font-size:19px;letter-spacing:-.04em;display:block;margin-top:5px}
.panel{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px;position:sticky;top:20px}
.price{font-family:var(--mono);font-size:30px;font-weight:600;letter-spacing:-.05em;margin:4px 0 3px}
h2{font-size:16px;margin:26px 0 8px;letter-spacing:-.02em}
p{margin:0 0 12px;color:#2B302C}
.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:0 0 26px}
.shots img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:12px;border:1px solid var(--line);display:block}
.list{display:flex;flex-direction:column;gap:8px;padding-bottom:60px}
.row{display:flex;justify-content:space-between;align-items:center;gap:18px;background:var(--card);
 border:1px solid var(--line);border-radius:14px;padding:15px 18px;text-decoration:none;color:inherit}
.row b{display:block;font-size:17px;letter-spacing:-.03em}
.row span{font-size:13.5px;color:var(--muted)}
.row .p{font-family:var(--mono);font-size:22px;font-weight:600;letter-spacing:-.05em;white-space:nowrap}
.meta{font-family:var(--mono);font-size:11.5px;color:var(--faint);margin-top:7px}
.cats{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 26px}
.cats a{font-size:13.5px;padding:6px 12px;border-radius:20px;background:var(--card);border:1px solid var(--line);
 text-decoration:none;color:var(--muted)}
footer{border-top:1px solid var(--line);padding:22px 0 44px;font-size:12.5px;color:var(--faint)}
@media(max-width:820px){.wrap{padding:0 18px}.grid{grid-template-columns:1fr;gap:26px}.panel{position:static}h1{font-size:26px}}
</style>
</head>
<body>
<header><div class="wrap head">
  <a class="brand" href="/">Айва</a>
  <a class="btn btn-l" href="/">Все проекты</a>
</div></header>
<main class="wrap">
${body}
</main>
<footer class="wrap">Айва — площадка готовых проектов. Сделки проходят через безопасную сделку, комиссия 10%.</footer>
</body>
</html>`;
}

/* ── страница лота ───────────────────────────────────────── */
function listingPage(l, others) {
  const kind = KIND[l.cat] || l.cat || 'Проект';
  const url = `${SITE}/p/${slug(l.title)}-${slug(l.id)}/`;
  const shots = Array.isArray(l.shots) ? l.shots : [];
  const mrr = Number(l.mrr || 0);
  const title = `${l.title} — купить ${kind.toLowerCase()} за ${money(l.price)} | Айва`;
  const description = [
    `${kind}: ${l.tagline || l.title}.`,
    mrr > 0 ? `Выручка ${money(mrr)} в месяц.` : '',
    l.users_text ? `Аудитория: ${l.users_text}.` : '',
    `Цена ${money(l.price)}, сделка под защитой площадки.`,
  ].filter(Boolean).join(' ').slice(0, 300);

  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: l.title, description: l.description || l.tagline || '', category: l.cat,
    ...(shots.length ? { image: shots } : {}),
    offers: {
      '@type': 'Offer', price: Number(l.price || 0), priceCurrency: 'RUB',
      availability: 'https://schema.org/InStock', url,
      seller: { '@type': 'Person', name: l.seller_name || 'Продавец' },
    },
  };

  const body = `
  <nav class="meta" style="padding-top:18px"><a href="/" style="color:inherit">Каталог</a> · ${esc(kind)}</nav>
  <span class="pill">${esc(kind)}</span>
  <h1>${esc(l.title)}</h1>
  <p class="lede">${esc(l.tagline || '')}</p>
  <div class="grid">
    <div>
      ${shots.length ? `<div class="shots">${shots.slice(0, 6).map((u, i) =>
        `<img src="${esc(u)}" alt="Скриншот ${i + 1}: ${esc(l.title)}" loading="lazy">`).join('')}</div>` : ''}
      <div class="stats">
        <div class="stat"><span>Выручка / мес</span><b>${mrr > 0 ? money(mrr) : 'нет'}</b></div>
        <div class="stat"><span>Аудитория</span><b>${esc(l.users_text || '—')}</b></div>
        <div class="stat"><span>Возраст проекта</span><b>${esc(l.age_text || '—')}</b></div>
      </div>
      ${l.description ? `<h2>О проекте</h2><p>${esc(l.description).replace(/\n+/g, '</p><p>')}</p>` : ''}
      ${l.stack ? `<h2>На чём сделано</h2><p>${esc(l.stack)}</p>` : ''}
      ${l.why ? `<h2>Почему продаётся</h2><p>${esc(l.why)}</p>` : ''}
      <h2>Как проходит сделка</h2>
      <p>Покупатель оформляет заказ и платит через ЮKassa. Деньги хранятся на счёте Айвы,
      продавец передаёт доступы, и только после подтверждения передачи деньги уходят продавцу.
      Комиссия площадки — 10%, она удерживается с состоявшейся сделки.</p>
    </div>
    <aside class="panel">
      <div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--faint)">Цена проекта</div>
      <div class="price">${money(l.price)}</div>
      <div style="font-size:12.5px;color:var(--muted);margin-bottom:16px">${
        mrr > 0 ? `выручка ${money(mrr)} в месяц` : 'проект без выручки'}</div>
      <a class="btn" style="display:block;text-align:center" href="/#/p/${esc(l.id)}">Открыть и написать продавцу</a>
      <div style="margin-top:14px;font-size:12.5px;color:var(--muted)">Продавец: ${esc(l.seller_name || '—')}</div>
    </aside>
  </div>
  ${others.length ? `<h2>Другие проекты в категории</h2>
  <div class="list">${others.slice(0, 5).map(o => `
    <a class="row" href="/p/${slug(o.title)}-${slug(o.id)}/">
      <span><b>${esc(o.title)}</b><span>${esc(o.tagline || '')}</span></span>
      <span class="p">${money(o.price)}</span>
    </a>`).join('')}</div>` : ''}`;

  return { url, html: page({ title, description, canonical: url, image: shots[0], body, jsonld }) };
}

/* ── страница категории ──────────────────────────────────── */
function categoryPage(cat, items, allCats) {
  const seo = CAT_SEO[cat] || { h1: `Купить ${cat.toLowerCase()}`, kw: cat.toLowerCase() };
  const url = `${SITE}/c/${slug(cat)}/`;
  const withRev = items.filter(i => Number(i.mrr) > 0).length;
  const title = `${seo.h1} — ${items.length} ${plural(items.length, 'проект', 'проекта', 'проектов')} на Айве`;
  const description = `${seo.h1}: ${seo.kw}. ${items.length} ${plural(items.length, 'предложение', 'предложения', 'предложений')}`
    + `${withRev ? `, из них ${withRev} с подтверждённой выручкой` : ''}. Безопасная сделка, комиссия 10%.`;

  const jsonld = {
    '@context': 'https://schema.org', '@type': 'ItemList',
    itemListElement: items.map((l, i) => ({
      '@type': 'ListItem', position: i + 1, name: l.title,
      url: `${SITE}/p/${slug(l.title)}-${slug(l.id)}/`,
    })),
  };

  const body = `
  <h1 style="margin-top:22px">${esc(seo.h1)}</h1>
  <p class="lede">${esc(description)}</p>
  <div class="cats">${allCats.map(c => `<a href="/c/${slug(c)}/">${esc(c)}</a>`).join('')}</div>
  <div class="list">${items.map(l => `
    <a class="row" href="/p/${slug(l.title)}-${slug(l.id)}/">
      <span><b>${esc(l.title)}</b><span>${esc(l.tagline || '')}</span>
      <div class="meta">${[Number(l.mrr) > 0 ? money(l.mrr) + '/мес' : null, l.users_text, l.age_text]
        .filter(Boolean).map(esc).join(' · ')}</div></span>
      <span class="p">${money(l.price)}</span>
    </a>`).join('')}</div>`;

  return { url, html: page({ title, description, canonical: url, body, jsonld }) };
}

function plural(n, a, b, c) {
  const m = n % 100, k = n % 10;
  return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c;
}

/* ── сборка ──────────────────────────────────────────────── */
async function main() {
  const listings = await fetchListings();
  console.log('объявлений получено:', listings.length);

  const urls = [{ loc: SITE + '/', pri: '1.0', freq: 'daily' }];
  const cats = [...new Set(listings.map(l => l.cat).filter(Boolean))];

  await rm(path.join(OUT, 'p'), { recursive: true, force: true });
  await rm(path.join(OUT, 'c'), { recursive: true, force: true });

  for (const l of listings) {
    const others = listings.filter(o => o.cat === l.cat && o.id !== l.id);
    const { url, html } = listingPage(l, others);
    const dir = path.join(OUT, 'p', `${slug(l.title)}-${slug(l.id)}`);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'index.html'), html);
    urls.push({ loc: url, pri: '0.8', freq: 'weekly' });
  }

  for (const cat of cats) {
    const items = listings.filter(l => l.cat === cat);
    const { url, html } = categoryPage(cat, items, cats);
    const dir = path.join(OUT, 'c', slug(cat));
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'index.html'), html);
    urls.push({ loc: url, pri: '0.9', freq: 'daily' });
  }

  /* хаб разделов — по нему робот доходит от главной до каждого лота */
  const hub = page({
    title: 'Разделы каталога — Айва',
    description: 'Готовые проекты по категориям: приложения, игры, Телеграм-боты и каналы, веб-сервисы, ИИ-проекты.',
    canonical: `${SITE}/c/`,
    body: `<h1 style="margin-top:22px">Разделы каталога</h1>
      <p class="lede">Готовые проекты с аудиторией и выручкой. Сделка проходит через площадку.</p>
      <div class="list">${cats.map(c => {
        const items = listings.filter(l => l.cat === c);
        const seo = CAT_SEO[c] || { h1: `Купить ${c.toLowerCase()}` };
        return `<a class="row" href="/c/${slug(c)}/">
          <span><b>${esc(seo.h1)}</b><span>${items.length} ${plural(items.length, 'проект', 'проекта', 'проектов')}</span></span>
          <span class="p">→</span></a>`;
      }).join('')}</div>`,
  });
  await writeFile(path.join(OUT, 'c', 'index.html'), hub);
  urls.push({ loc: `${SITE}/c/`, pri: '0.9', freq: 'daily' });

  for (const d of ['rules', 'oferta', 'privacy', 'requisites'])
    urls.push({ loc: `${SITE}/docs/${d}/`, pri: '0.3', freq: 'monthly' });

  const today = new Date().toISOString().slice(0, 10);
  await writeFile(path.join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
    + urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod>`
        + `<changefreq>${u.freq}</changefreq><priority>${u.pri}</priority></url>`).join('\n')
    + `\n</urlset>\n`);

  console.log(`готово: ${listings.length} страниц лотов, ${cats.length} категорий, ${urls.length} адресов в sitemap`);
}

main().catch(e => { console.error(e); process.exit(1); });
