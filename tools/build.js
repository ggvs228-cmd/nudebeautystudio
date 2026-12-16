// Builds the published pages from src/index.html and js/content.js:
//   /index.html (es)   /ca/index.html   /en/index.html   /sitemap.xml
// Every text is written into the HTML, so search engines read each language without running scripts.
// Usage: node tools/build.js      (no dependencies)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const { LANGS, PHOTOS, GALLERY, PROMO, MENU, T, HOURS, SEO, FAQ } = require(path.join(ROOT, 'js/content.js'));

const ORIGIN = 'https://nudebeautybcn.com';
const MAPS = 'https://maps.app.goo.gl/gT3hE2o65boG1eyQA';
const INSTAGRAM = 'https://www.instagram.com/nude.beautybcn';
const TREATWELL = 'https://www.treatwell.es/establecimiento/nude-beauty-studio/';
const home = l => (l === 'es' ? '/' : `/${l}/`);
const legalUrl = (page, l) => `/${page}` + (l === 'es' ? '' : `?lang=${l}`);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = s => esc(s).replace(/"/g, '&quot;');
const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const num = (n, l) => (n % 1 ? n.toFixed(2) : String(n)).replace('.', l === 'en' ? '.' : ',');
const euro = (n, l) => (l === 'en' ? '€' + num(n, l) : num(n, l) + ' €');
const promoOn = Date.now() < Date.parse(PROMO.ends);
const promosIn = cat => (promoOn ? PROMO.items.filter(i => i.cat === cat) : []);
const price = (i, l) => (i.ask ? T[l].ask : (i.from ? T[l].from + ' ' : '') + euro(i.p, l));
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const photo = (k, l, lazy = true) => {
  const p = PHOTOS[k];
  return `<img src="${p.src}" width="${p.w}" height="${p.h}" alt="${attr(p.alt[l])}"${lazy ? ' loading="lazy" decoding="async"' : ''}>`;
};

function salon(l) {
  const out = {
    '@context': 'https://schema.org',
    '@type': 'BeautySalon',
    '@id': ORIGIN + '/#salon',
    name: 'Nude Beauty Studio',
    description: SEO[l].desc,
    url: ORIGIN + home(l),
    telephone: '+34675161314',
    priceRange: '€€',
    paymentAccepted: 'Cash, Credit Card, Debit Card, Visa, Mastercard, NFC mobile payments',
    image: ORIGIN + PHOTOS.recepcion.src,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Carrer de la Diputació, 238, 5º 6ª',
      addressLocality: 'Barcelona',
      addressRegion: 'Barcelona',
      postalCode: '08007',
      addressCountry: 'ES',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 41.3885, longitude: 2.1647 },
    hasMap: MAPS,
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '10:00', closes: '19:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '10:00', closes: '14:00' },
    ],
    sameAs: [INSTAGRAM, MAPS, TREATWELL],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: T[l]['menu.kicker'],
      itemListElement: MENU.map(c => ({
        '@type': 'OfferCatalog',
        name: c.h[l],
        itemListElement: [...promosIn(c.id), ...c.items].filter(i => !i.ask)
          .flatMap(i => (i.pack ? [i, { ...i, n: { [l]: `${i.n[l]} (${i.o4 ? i.o4[l] : T[l].four})` }, p: i.pack }] : [i]))
          .map(i => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: i.n[l] },
          priceCurrency: 'EUR',
          ...(i.from
            ? { priceSpecification: { '@type': 'PriceSpecification', minPrice: i.p, priceCurrency: 'EUR' } }
            : { price: i.p }),
          ...(i.was ? { priceValidUntil: PROMO.ends.slice(0, 10) } : {}),
        })),
      })),
    },
  };
  return out;
}

function head(l) {
  const url = ORIGIN + home(l);
  const answered = FAQ.filter(f => f.a);
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: answered.map(f => ({ '@type': 'Question', name: f.q[l], acceptedAnswer: { '@type': 'Answer', text: f.a[l] } })),
  };
  return [
    `<title>${esc(SEO[l].title)}</title>`,
    `<meta name="description" content="${attr(SEO[l].desc)}">`,
    `<link rel="canonical" href="${url}">`,
    ...LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${ORIGIN + home(x)}">`),
    `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Nude Beauty Studio">`,
    `<meta property="og:title" content="${attr(SEO[l].title)}">`,
    `<meta property="og:description" content="${attr(SEO[l].desc)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${{ es: 'es_ES', ca: 'ca_ES', en: 'en_GB' }[l]}">`,
    ...LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${{ es: 'es_ES', ca: 'ca_ES', en: 'en_GB' }[x]}">`),
    `<meta property="og:image" content="${ORIGIN}/img/og.jpg">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${attr(T[l]['og.alt'])}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${attr(SEO[l].title)}">`,
    `<meta name="twitter:description" content="${attr(SEO[l].desc)}">`,
    `<meta name="twitter:image" content="${ORIGIN}/img/og.jpg">`,
    ld(salon(l)),
    l === 'es' ? ld({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Nude Beauty Studio', alternateName: 'Nude Beauty BCN', url: ORIGIN + '/' }) : '',
    answered.length ? ld(faq) : '',
  ].filter(Boolean).join('\n');
}

// Single session or pack of 4, chosen inside the same card
const opts = (i, l) => `
            <div class="item__opts" role="group" aria-label="${attr(i.n[l])}">` +
  `<button type="button" class="item__opt" data-id="${i.id}" data-opt="1" aria-pressed="true">${esc(i.o1 ? i.o1[l] : T[l].one)} · ${esc(euro(i.p, l))}</button>` +
  `<button type="button" class="item__opt" data-id="${i.id}" data-opt="4" aria-pressed="false">${esc(i.o4 ? i.o4[l] : T[l].four)} · ${esc(euro(i.pack, l))}</button></div>`;

// The menu with the running offer added at the top of its category
const menu = () => MENU.map(c => ({ ...c, items: [...promosIn(c.id), ...c.items] }));

// Offers card under the hero: one row per offer (crossed-out price, WhatsApp button), shared countdown (filled in by js/site.js)
const promoCard = l => !promoOn ? '' : `
  <section class="promo js-promo" id="oferta" data-ends="${PROMO.ends}">
    <div class="promo__card">
      <p class="promo__badge">${esc(PROMO.badge[l])}</p>
      <p class="eyebrow">${esc(PROMO.kicker[l])}</p>
      <h2>${esc(PROMO.title[l])}</h2>
      <p class="promo__desc">${esc(PROMO.desc[l])}</p>
      <ul class="promo__list">${PROMO.items.map(i => `
        <li class="promo__row">
          <div><h3>${esc(i.n[l])}</h3><p>${esc(i.d[l])}</p></div>
          <p class="promo__price"><s>${esc(euro(i.was, l))}</s> <strong>${esc(euro(i.p, l))}</strong></p>
          <a class="btn btn--wa promo__cta" data-track="whatsapp_click" href="https://wa.me/34675161314?text=${encodeURIComponent(T[l]['promo.wa'].replace('{n}', i.n[l]).replace('{p}', euro(i.p, l)))}" target="_blank" rel="noopener noreferrer"><svg class="ic" aria-hidden="true"><use href="#ic-wa"/></svg><span>${esc(T[l]['promo.cta'])}</span></a>
        </li>`).join('')}
      </ul>
      <p class="promo__label">${esc(T[l]['promo.ends'])}</p>
      <div class="promo__timer" role="timer">${T[l]['promo.units'].map((u, k) =>
        `<span><b data-u="${k}">00</b><small>${esc(u)}</small></span>`).join('')}</div>
    </div>
  </section>
`;

const parts = {
  langswitch: l => `  <div class="lang" role="group" aria-label="Idioma / Language">\n` +
    LANGS.map(x => `    <a href="${home(x)}" hreflang="${x}" lang="${x}"${x === l ? ' aria-current="true"' : ''}>${x.toUpperCase()}</a>`).join('\n') + `\n  </div>`,
  tabs: l => menu().map(c => `<a href="#cat-${c.id}" data-cat="${c.id}">${esc(c.n[l])}<small>${c.items.length}</small></a>`).join(''),
  cats: l => menu().map(c => `
      <div class="cat" id="cat-${c.id}">
        <h2 class="cat__title">${esc(c.h[l])}</h2>
        <p class="cat__intro">${esc(c.intro[l])}</p>
        <ul class="items">${c.items.map(i => `
          <li class="item${i.pack ? ' item--pack' : ''}${i.was ? ' item--promo js-promo' : ''}"><button type="button" class="item__btn" data-id="${i.id}" aria-pressed="false">
            <span class="item__mark" aria-hidden="true"></span>
            <span class="item__name">${esc(i.n[l])}</span>
            <span class="item__price">${i.was ? `<s>${esc(euro(i.was, l))}</s> ` : ''}${esc(price(i, l))}</span>${i.d ? `
            <span class="item__desc">${esc(i.d[l])}</span>` : ''}
          </button>${i.pack ? opts(i, l) : ''}</li>`).join('')}
        </ul>
      </div>`).join('') + '\n    ',
  gallery: l => GALLERY.map(k => `\n      <button type="button" class="photo" data-photo="${k}">${photo(k, l)}</button>`).join('') + '\n    ',
  hours: l => [1, 2, 3, 4, 5, 6, 0].map(d =>
    `\n        <tr data-day="${d}"><td>${T[l].days[d]}</td><td>${HOURS[d] ? hhmm(HOURS[d][0]) + ' – ' + hhmm(HOURS[d][1]) : T[l].closed}</td></tr>`).join('') + '\n      ',
  faq: l => FAQ.filter(f => f.a).map(f => `
      <details class="faq__item"><summary>${esc(f.q[l])}</summary><p>${esc(f.a[l])}</p></details>`).join('') + '\n    ',
  head,
  promo: promoCard,
  lang: l => l,
  legal: l => legalUrl('aviso-legal', l),
  privacy: l => legalUrl('privacidad', l),
};

const template = fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8')
  .replace(/<!-- Build template[^>]*-->\n/, '');

for (const l of LANGS) {
  let html = template
    .replace(/\{\{photo:([a-z-]+)\}\}/g, (_, k) => photo(k, l))
    .replace(/\{\{t:([a-z0-9.]+)\}\}/g, (_, k) => attr(T[l][k]))
    .replace(/\{\{([a-z]+)\}\}/g, (m, k) => {
      if (!parts[k]) throw new Error('Unknown placeholder ' + m);
      return parts[k](l);
    })
    // <p data-i18n="key"></p>  ->  <p>text</p>
    .replace(/\sdata-i18n="([^"]+)"([^>]*)><\//g, (m, k, rest) => {
      if (typeof T[l][k] !== 'string') throw new Error(`Missing text "${k}" for ${l}`);
      return `${rest}>${esc(T[l][k])}</`;
    });
  if (/\{\{|data-i18n/.test(html)) throw new Error('Unfilled placeholder left in ' + l);
  html = html.replace('<!doctype html>', '<!doctype html>\n<!-- Generated by tools/build.js from src/index.html and js/content.js. Do not edit by hand. -->');
  const file = path.join(ROOT, l === 'es' ? 'index.html' : `${l}/index.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log('built', path.relative(ROOT, file), html.length);
}

const alternates = LANGS.map(x => `    <xhtml:link rel="alternate" hreflang="${x}" href="${ORIGIN + home(x)}"/>`).join('\n');
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map(l => `  <url>\n    <loc>${ORIGIN + home(l)}</loc>\n${alternates}\n  </url>`).join('\n')}
</urlset>
`);
console.log('built sitemap.xml');
