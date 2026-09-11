#!/usr/bin/env node
/*
  build-docs.mjs — собирает страницы документов площадки.
  Запуск: node tools/build-docs.mjs
  Данные для подстановки — в блоке ORG ниже, заполните их своими.
*/

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT = process.env.OUT_DIR || '.';
const SITE = (process.env.SITE_URL || 'https://aywamarket.ru').replace(/\/+$/, '');

/* ─────────── ЗАПОЛНИТЕ СВОИМИ ДАННЫМИ ─────────── */
const ORG = {
  name: 'Индивидуальный предприниматель Власов Андрей Викторович',
  short: 'ИП Власов А. В.',
  inn: '000000000000',              // ИНН
  ogrnip: '000000000000000',        // ОГРНИП
  address: 'г. Москва',             // адрес регистрации
  email: 'fixakk@yandex.ru',
  support: 'https://t.me/houetoon',
  site: 'aywamarket.ru',
  fee: 10,                          // комиссия площадки, %
  updated: '9 сентября 2026 года',
};
/* ──────────────────────────────────────────────── */

const esc = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function page({ slug, title, description, body }) {
  const url = `${SITE}/docs/${slug}/`;
  return `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} — Айва</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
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
<style>
:root{--paper:#F5F4EF;--card:#fff;--ink:#121412;--muted:#5E635E;--faint:#767B76;--line:#E6E4DA;--gold:#E7B23E;--on-gold:#20190A;
 --ui:'Onest',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;--mono:'JetBrains Mono',monospace}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--ui);font-size:15.5px;line-height:1.65;-webkit-text-size-adjust:100%}
.wrap{max-width:760px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid var(--line);background:var(--card)}
.head{display:flex;align-items:center;justify-content:space-between;height:58px;max-width:760px;margin:0 auto;padding:0 20px}
.brand{font-weight:700;font-size:20px;letter-spacing:-.045em;text-decoration:none;color:inherit}
.head a.b{padding:9px 15px;border-radius:8px;background:var(--gold);color:var(--on-gold);font-weight:600;font-size:14px;text-decoration:none}
h1{font-size:28px;line-height:1.2;letter-spacing:-.035em;margin:32px 0 6px}
.upd{color:var(--faint);font-size:13px;margin-bottom:28px}
h2{font-size:17px;letter-spacing:-.02em;margin:30px 0 8px}
p,li{color:#2B302C}
ul{padding-left:20px}
li{margin-bottom:6px}
.note{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px;font-size:14px;color:var(--muted);margin:22px 0}
table{border-collapse:collapse;width:100%;margin:12px 0;font-size:14.5px}
td{border-bottom:1px solid var(--line);padding:9px 0;vertical-align:top}
td:first-child{color:var(--muted);width:42%}
.docs{display:flex;gap:14px;flex-wrap:wrap;margin:34px 0 0;font-size:13.5px}
.docs a{color:var(--muted)}
footer{border-top:1px solid var(--line);margin-top:40px;padding:20px 0 50px;font-size:12.5px;color:var(--faint)}
@media(max-width:600px){h1{font-size:23px}td:first-child{width:auto;display:block;border:0;padding-bottom:0}td{display:block}}
</style>
</head>
<body>
<header><div class="head"><a class="brand" href="/">Айва</a><a class="b" href="/">В каталог</a></div></header>
<main class="wrap">
${body}
<div class="docs">
  <a href="/docs/rules/">Правила площадки</a>
  <a href="/docs/oferta/">Оферта</a>
  <a href="/docs/privacy/">Персональные данные</a>
  <a href="/docs/requisites/">Реквизиты</a>
</div>
</main>
<footer class="wrap">${esc(ORG.short)}, ${esc(ORG.site)} · <a href="mailto:${esc(ORG.email)}" style="color:inherit">${esc(ORG.email)}</a></footer>
</body>
</html>`;
}

const docs = [
{
  slug: 'rules',
  title: 'Правила площадки',
  description: 'Как проходит сделка на Айве: проверка объявлений, безопасная сделка, приёмка проекта, споры и возвраты.',
  body: `
<h1>Правила площадки</h1>
<div class="upd">Обновлено ${esc(ORG.updated)}</div>

<p>Айва — площадка, где владельцы готовых проектов находят покупателей.
Площадка не является стороной сделки: она проверяет объявления, хранит деньги
до передачи доступов и помогает разрешать споры.</p>

<h2>Размещение объявления</h2>
<ul>
  <li>Разместить объявление может зарегистрированный пользователь, которому проект принадлежит.</li>
  <li>Каждое объявление проходит проверку. Мы вправе отклонить его без объяснения причин,
      например при недостоверных цифрах выручки или сомнениях в правах на проект.</li>
  <li>Указывать контакты в тексте объявления нельзя: переписка ведётся внутри площадки.
      Это защищает обе стороны при споре.</li>
  <li>Изменение объявления отправляет его на повторную проверку.</li>
</ul>

<h2>Как проходит сделка</h2>
<ul>
  <li>Покупатель оформляет заказ и оплачивает его через ЮKassa.</li>
  <li>Деньги удерживаются площадкой и не передаются продавцу сразу.</li>
  <li>Продавец передаёт доступы: исходный код, домен, аккаунты в магазинах приложений,
      базу данных, права на графику — всё, что перечислено в объявлении.</li>
  <li>Покупатель проверяет полученное и подтверждает приёмку.</li>
  <li>После подтверждения площадка перечисляет продавцу сумму за вычетом комиссии ${ORG.fee}%.</li>
</ul>

<h2>Если что-то пошло не так</h2>
<ul>
  <li>Покупатель вправе открыть спор, если доступы не переданы или проект существенно
      отличается от описания в объявлении.</li>
  <li>Спор рассматривается по переписке и материалам внутри площадки, поэтому важно
      вести общение здесь, а не в личных мессенджерах.</li>
  <li>Если продавец не передал доступы, деньги возвращаются покупателю полностью.</li>
  <li>Возврат идёт тем же способом, которым прошла оплата. Срок зачисления зависит от банка,
      обычно до 10 рабочих дней.</li>
</ul>

<h2>Чего делать нельзя</h2>
<ul>
  <li>Продавать проекты, права на которые вам не принадлежат.</li>
  <li>Продавать проекты, нарушающие закон: с запрещённым контентом, обманными схемами,
      нарушением чужих товарных знаков.</li>
  <li>Завышать показатели, подделывать статистику и выписки.</li>
  <li>Уводить сделку за пределы площадки, чтобы не платить комиссию: в этом случае
      обе стороны остаются без защиты, а аккаунты блокируются.</li>
</ul>

<h2>Комиссия</h2>
<p>Размещение объявлений бесплатное. Комиссия площадки — ${ORG.fee}% от суммы сделки,
удерживается только при состоявшейся продаже. Комиссию платит продавец: покупатель
платит ровно ту цену, что указана в объявлении.</p>

<div class="note">Вопросы по сделке — в поддержку:
<a href="${esc(ORG.support)}" style="color:inherit">${esc(ORG.support)}</a>
или на почту <a href="mailto:${esc(ORG.email)}" style="color:inherit">${esc(ORG.email)}</a>.</div>`,
},
{
  slug: 'oferta',
  title: 'Публичная оферта',
  description: 'Условия оказания услуг площадки Айва: предмет договора, права и обязанности сторон, расчёты и ответственность.',
  body: `
<h1>Публичная оферта</h1>
<div class="upd">Обновлено ${esc(ORG.updated)}</div>

<p>Настоящий документ является публичной офертой ${esc(ORG.name)}
(далее — Площадка) и содержит условия оказания услуг сервиса ${esc(ORG.site)}.
Регистрация на сайте означает полное и безоговорочное принятие этих условий.</p>

<h2>1. Термины</h2>
<ul>
  <li><b>Площадка</b> — сервис ${esc(ORG.site)}, обеспечивающий размещение объявлений и проведение расчётов.</li>
  <li><b>Продавец</b> — пользователь, размещающий объявление о продаже проекта.</li>
  <li><b>Покупатель</b> — пользователь, приобретающий проект.</li>
  <li><b>Проект</b> — приложение, игра, бот, канал, сайт или иной цифровой актив вместе с правами на него.</li>
  <li><b>Сделка</b> — оформленный на Площадке заказ на приобретение Проекта.</li>
</ul>

<h2>2. Предмет</h2>
<p>Площадка оказывает услуги по размещению объявлений, обеспечению коммуникации между
Продавцом и Покупателем и организации расчётов по Сделке. Площадка не является продавцом
Проектов, не выступает стороной договора между Продавцом и Покупателем и не гарантирует
достижение Покупателем каких-либо показателей после приобретения Проекта.</p>

<h2>3. Порядок расчётов</h2>
<ul>
  <li>Оплата производится Покупателем через платёжного партнёра ЮKassa.</li>
  <li>Полученные средства удерживаются до подтверждения Покупателем передачи доступов.</li>
  <li>Вознаграждение Площадки составляет ${ORG.fee}% от суммы Сделки и удерживается
      из суммы, причитающейся Продавцу.</li>
  <li>Остаток перечисляется Продавцу по указанным им реквизитам в срок до 5 рабочих дней
      с момента подтверждения приёмки.</li>
  <li>Продавец самостоятельно уплачивает налоги с полученного дохода.</li>
</ul>

<h2>4. Обязанности Продавца</h2>
<ul>
  <li>Обладать законными правами на Проект и подтвердить их по запросу Площадки.</li>
  <li>Указывать достоверные сведения о Проекте, включая показатели выручки и аудитории.</li>
  <li>Передать Покупателю все указанные в объявлении материалы и доступы.</li>
</ul>

<h2>5. Обязанности Покупателя</h2>
<ul>
  <li>Проверить полученные материалы и подтвердить приёмку либо открыть спор
      в течение 5 календарных дней с момента передачи доступов.</li>
  <li>Не использовать полученные доступы до подтверждения приёмки иначе как для проверки.</li>
</ul>

<h2>6. Ответственность</h2>
<p>Площадка не отвечает за действия пользователей, за качество и дальнейшую работу
приобретённого Проекта, за решения магазинов приложений и иных сторонних сервисов
в отношении Проекта. Ответственность Площадки ограничена суммой удержанного вознаграждения
по соответствующей Сделке.</p>

<h2>7. Изменение условий</h2>
<p>Площадка вправе изменять настоящую оферту. Новая редакция вступает в силу с момента
публикации на этой странице. К уже начатым Сделкам применяется редакция, действовавшая
на момент их оформления.</p>

<h2>8. Реквизиты</h2>
<p>${esc(ORG.name)}, ИНН ${esc(ORG.inn)}, ОГРНИП ${esc(ORG.ogrnip)},
${esc(ORG.address)}, ${esc(ORG.email)}.</p>`,
},
{
  slug: 'privacy',
  title: 'Политика обработки персональных данных',
  description: 'Какие данные собирает Айва, зачем, кому передаёт и как их удалить.',
  body: `
<h1>Политика обработки персональных данных</h1>
<div class="upd">Обновлено ${esc(ORG.updated)}</div>

<p>Оператор персональных данных — ${esc(ORG.name)} (${esc(ORG.address)}, ИНН ${esc(ORG.inn)}).
Политика составлена в соответствии с Федеральным законом № 152-ФЗ «О персональных данных».</p>

<h2>Какие данные обрабатываются</h2>
<table>
  <tr><td>Адрес электронной почты</td><td>вход в аккаунт, уведомления о сделках</td></tr>
  <tr><td>Имя, указанное пользователем</td><td>отображение в объявлениях и переписке</td></tr>
  <tr><td>Идентификатор Яндекс ID</td><td>вход через Яндекс, если выбран этот способ</td></tr>
  <tr><td>Содержание объявлений и переписки</td><td>работа сервиса, рассмотрение споров</td></tr>
  <tr><td>Данные о платежах</td><td>проведение расчётов; реквизиты карт Площадке не передаются</td></tr>
  <tr><td>Технические данные: IP-адрес, сведения о браузере</td><td>безопасность и защита от злоупотреблений</td></tr>
</table>

<h2>Основания и цели</h2>
<p>Данные обрабатываются на основании согласия пользователя, выраженного при регистрации,
и для исполнения договора, заключённого на условиях публичной оферты. Цели — оказание услуг
Площадки, проведение расчётов, разрешение споров и исполнение требований закона.</p>

<h2>Кому передаются данные</h2>
<ul>
  <li><b>ЮKassa</b> — для проведения платежей и возвратов.</li>
  <li><b>Другой стороне сделки</b> — имя и содержание переписки, необходимые для сделки.</li>
  <li><b>Поставщику облачной инфраструктуры</b> — в объёме, необходимом для хранения данных.</li>
  <li><b>Сервису рассылки писем</b> — адрес электронной почты, чтобы доставить уведомление о сделке или сообщении.</li>
  <li><b>Яндекс Метрике</b> — обезличенные сведения о посещениях: страницы, источник перехода,
      данные браузера. Метрика использует файлы cookie и записывает действия на странице
      для анализа удобства сервиса.</li>
</ul>
<p>В иных случаях данные не передаются третьим лицам, кроме случаев, предусмотренных законом.</p>

<h2>Срок хранения</h2>
<p>Данные хранятся, пока существует аккаунт, а сведения о сделках — в течение сроков,
установленных законодательством о бухгалтерском учёте и налогах.</p>

<h2>Файлы cookie и локальное хранилище</h2>
<p>Сайт сохраняет в браузере данные о сессии, чтобы не запрашивать вход при каждом посещении.
Эти данные не передаются третьим лицам и удаляются при очистке данных сайта в браузере.</p>

<h2>Права пользователя</h2>
<p>Пользователь вправе запросить сведения об обработке своих данных, потребовать их уточнения,
блокирования или удаления, а также отозвать согласие на обработку. Для этого напишите на
<a href="mailto:${esc(ORG.email)}" style="color:inherit">${esc(ORG.email)}</a>.
Ответ направляется в течение 30 дней. Удаление аккаунта возможно при отсутствии незавершённых сделок.</p>

<h2>Защита данных</h2>
<p>Доступ к данным ограничен, передача осуществляется по защищённому соединению,
пароли хранятся в виде необратимых хешей.</p>`,
},
{
  slug: 'requisites',
  title: 'Реквизиты и контакты',
  description: 'Реквизиты продавца услуг и способы связи с площадкой Айва.',
  body: `
<h1>Реквизиты и контакты</h1>
<div class="upd">Обновлено ${esc(ORG.updated)}</div>

<table>
  <tr><td>Наименование</td><td>${esc(ORG.name)}</td></tr>
  <tr><td>Сокращённо</td><td>${esc(ORG.short)}</td></tr>
  <tr><td>ИНН</td><td>${esc(ORG.inn)}</td></tr>
  <tr><td>ОГРНИП</td><td>${esc(ORG.ogrnip)}</td></tr>
  <tr><td>Адрес</td><td>${esc(ORG.address)}</td></tr>
  <tr><td>Электронная почта</td><td><a href="mailto:${esc(ORG.email)}" style="color:inherit">${esc(ORG.email)}</a></td></tr>
  <tr><td>Поддержка</td><td><a href="${esc(ORG.support)}" style="color:inherit">${esc(ORG.support)}</a></td></tr>
  <tr><td>Сайт</td><td>${esc(ORG.site)}</td></tr>
</table>

<h2>Оплата</h2>
<p>Платежи принимаются через ЮKassa: банковской картой и через Систему быстрых платежей.
Данные карты вводятся на защищённой странице платёжного сервиса и Площадке не передаются.</p>

<h2>Возврат средств</h2>
<p>Если продавец не передал доступы или проект существенно отличается от описания,
деньги возвращаются покупателю в полном объёме. Возврат производится тем же способом,
которым была произведена оплата. Подробнее — в <a href="/docs/rules/" style="color:inherit">правилах площадки</a>.</p>`,
},
];

const main = async () => {
  for (const doc of docs) {
    const dir = path.join(OUT, 'docs', doc.slug);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'index.html'), page(doc));
    console.log('готово: /docs/' + doc.slug + '/');
  }
};

main().catch(e => { console.error(e); process.exit(1); });
