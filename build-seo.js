/**
 * GharKhojoNa — Final Static SEO, GEO & Luxe Build Script (Zero Dependencies)
 * - Pre-renders live Google Sheet listings into dist/index.html (#resGrid, #commGrid, #luxeGrid)
 * - Strict locality filtering on all 14 hub pages (shows waitlist when stock is 0 — never wrong-area homes)
 * - Injects GA4 (G-ZNLVM14CLK) + society/page-level WhatsApp & Call event tracking
 * - Generates Dedicated Black & Gold /luxe/ page (Villas & Luxury Floors)
 * - Generates 5 Trust & E-E-A-T pages: /about-us/, /verification-process/, /contact-us/, /privacy-policy/, /terms/
 * - Reads data/societies.json and generates 76 static HTML pages (/societies/<slug>/ & /commercial/<slug>/)
 * - Generates individual /property/<slug>/ pages with RealEstateListing Schema
 * - Generates branded 404.html, AI-friendly llms.txt, full sitemap.xml, and robots.txt
 */

const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://www.gharkhojona.com';
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbwPvCqOIFuDRVuqLPSUGkht2SeK9sbfTAJBTNjsAup4G-Q2rlo-BS3NGd6wQ5fgHMvR/exec';
const GA_ID = 'G-ZNLVM14CLK';
const PHONE_DISPLAY = '+91 96250 27172';
const WA_NUMBER = '919625027172';
const EMAIL_DISPLAY = 'care@gharkhojona.com';
const EMAIL_MAILTO = 'webservices.mng@gmail.com';
const FACEBOOK_URL = 'https://www.facebook.com/gharkhojona/';
const INSTAGRAM_URL = 'https://www.instagram.com/ghar_khojona/';
const YOUTUBE_URL = 'https://www.youtube.com/@GharKhojoNa';
const FORMSPREE_URL = 'https://formspree.io/f/mvzlqlve';
// Optional: paste your UP-RERA Agent Registration ID below once ready (e.g. 'UPRERAAGT12345')
const UP_RERA_AGENT_ID = '';
const DIST_DIR = path.join(__dirname, 'dist');
const TODAY = new Date().toISOString().split('T')[0];

// ── Helpers ──────────────────────────────────────────────────
function cleanText(v) {
  return String(v == null ? '' : v)
    .replace(/maintainance/gi, 'Maintenance')
    .replace(/uttar\s+prtadesh/gi, 'Uttar Pradesh');
}

function esc(v) {
  return cleanText(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function normalizeImgUrl(url) {
  if (!url) return '';
  let driveId = null;
  const m1 = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m1) driveId = m1[1];
  if (!driveId) {
    const m2 = url.match(/drive\.google\.com\/open\?.*?id=([a-zA-Z0-9_-]+)/);
    if (m2) driveId = m2[1];
  }
  if (!driveId) {
    const m3 = url.match(/drive\.google\.com\/uc[^?]*\?.*?id=([a-zA-Z0-9_-]+)/);
    if (m3) driveId = m3[1];
  }
  if (driveId) return `https://drive.google.com/thumbnail?id=${driveId}&sz=w800`;
  return url;
}

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === '__MACOSX') continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirSync(s, d);
    else fs.copyFileSync(s, d);
  }
}

function writePage(relPath, html) {
  const fullPath = path.join(DIST_DIR, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf8');
}

function propSlug(p) {
  const shortId = slugify(String(p.id || '')).slice(-6) || 'listing';
  const base = slugify(`${p.title || 'property'} ${p.society || ''} rajnagar-extension-ghaziabad`);
  return `${base}-${shortId}`;
}

function loadSocietiesCatalog() {
  const candidates = [
    path.join(__dirname, 'data', 'societies.json'),
    path.join(__dirname, 'societies.json')
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (Array.isArray(parsed)) return parsed;
      } catch (err) {
        console.warn(`Could not parse ${filePath}:`, err.message);
      }
    }
  }
  console.warn('No data/societies.json found; skipping society/commercial project page generation.');
  return [];
}

function resolveLocalAsset(relImg, fallback = '/assets/Rajnagar_extension.jpeg') {
  if (!relImg) return fallback;
  const cleanRel = relImg.replace(/^\/+/, '');
  const fullPath = path.join(__dirname, cleanRel);
  if (fs.existsSync(fullPath)) return '/' + cleanRel;
  return fallback;
}

function getOrgSchema() {
  return {
    '@type': 'RealEstateAgent',
    name: 'GharKhojoNa',
    url: SITE_URL,
    logo: `${SITE_URL}/assets/Rajnagar_extension.jpeg`,
    telephone: '+919625027172',
    email: EMAIL_DISPLAY,
    openingHours: 'Mo-Su 09:00-19:00',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Ghaziabad',
      addressRegion: 'Uttar Pradesh',
      addressCountry: 'IN'
    },
    areaServed: [
      'Raj Nagar Extension',
      'Ghaziabad',
      'Indirapuram',
      'Siddharth Vihar',
      'Crossing Republik',
      'Wave City',
      'Vaishali',
      'Vasundhara'
    ],
    sameAs: [`https://wa.me/${WA_NUMBER}`, FACEBOOK_URL, INSTAGRAM_URL, YOUTUBE_URL]
  };
}

function getGaSnippet(pageContext = {}) {
  if (!GA_ID) return '';
  const socCtx = esc(pageContext.society || '');
  return `
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_ID}');
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a'); if(!a) return;
      var href = a.getAttribute('href') || '';
      var card = a.closest && a.closest('[data-society]');
      var soc = (card && card.getAttribute('data-society')) || '${socCtx}';
      if(href.indexOf('wa.me') > -1) gtag('event', 'whatsapp_click', {link_url: href.split('?')[0], page_path: location.pathname, society_name: soc});
      else if(href.indexOf('tel:') === 0) gtag('event', 'call_click', {page_path: location.pathname, society_name: soc});
    }, true);
  </script>`;
}

// ── Static Card HTML (4-per-row desktop, 1 full crisp card on mobile) ──
function buildStaticCard(p, urlPrefix = '') {
  const badgeMap = {
    buy: ['badge-buy', 'For Sale'],
    rent: ['badge-rent', 'For Rent'],
    new: ['badge-sell', 'New Launch'],
    hot: ['badge-new', 'Hot'],
    comm: ['badge-comm', 'Commercial'],
    sell: ['badge-sell', 'New Launch'],
    luxe: ['badge-luxe', '✦ Luxe Exclusive']
  };
  const isLuxe = p.type === 'luxe' || p.badge === 'luxe';
  const isRes = p.type === 'residential';
  const [badgeCls, badgeLabel] = badgeMap[p.badge] || (isLuxe ? badgeMap.luxe : badgeMap[p.cat] || badgeMap.buy);
  const catCls = isLuxe ? 'cat-luxe' : (isRes ? 'cat-residential' : 'cat-commercial');
  const catIcon = isLuxe ? 'gem' : (isRes ? 'house-fill' : 'building');
  const catLbl = isLuxe ? 'Luxe' : (isRes ? 'Residential' : 'Commercial');
  const mainSrc = normalizeImgUrl(p.img) || `${SITE_URL}/assets/Rajnagar_extension.jpeg`;
  const detailUrl = `${urlPrefix}/property/${propSlug(p)}/`;
  const waText = encodeURIComponent(
    `Hello GharKhojoNa, I am interested in this ${isLuxe ? 'Luxe ' : ''}property:\n${cleanText(p.title)}${p.society ? ' (' + cleanText(p.society) + ')' : ''}\nPrice: ${p.price}\nLocation: ${cleanText(p.loc)}\nProperty ID: ${p.id}\nPlease share more details.`
  );

  return `
  <div class="col-12 col-sm-6 col-lg-4 col-xl-3" data-type="${esc(p.type)}" data-cat="${esc((p.cat || 'buy').toLowerCase())}" data-badge="${esc((p.badge || '').toLowerCase())}" data-propid="${esc(p.id)}" data-society="${esc(p.society || '')}">
    <div class="prop-card${isLuxe ? ' prop-card-luxe' : ''}">
      <a href="${detailUrl}" class="prop-img-wrap d-block text-decoration-none">
        <img class="main-media" loading="lazy" decoding="async" src="${esc(mainSrc)}" alt="${esc(p.title)} in ${esc(p.loc || 'Raj Nagar Extension, Ghaziabad')}" onerror="this.src='/assets/Rajnagar_extension.jpeg'">
        <span class="prop-badge ${badgeCls}">${badgeLabel}</span>
        <span class="prop-cat-tag ${catCls}"><i class="bi bi-${catIcon} me-1"></i>${catLbl}</span>
      </a>
      <div class="prop-body">
        <div class="prop-price">${esc(p.price)}</div>
        <h3 class="prop-title"><a href="${detailUrl}" style="color:inherit;text-decoration:none">${esc(p.title)}</a></h3>
        <div class="prop-soc">${p.society ? `<span style="display:inline-block;background:${isLuxe ? 'rgba(245,200,66,.16);color:#f5c842' : 'rgba(200,101,27,.1);color:#c8651b'};font-size:.67rem;font-weight:700;padding:2px 8px;border-radius:20px;">${esc(p.society)}</span>` : ''}</div>
        <div class="prop-location"><i class="bi bi-geo-alt-fill"></i> ${esc(p.loc)}</div>
        ${p.desc ? `<div class="prop-desc">${esc(p.desc)}</div>` : ''}
      </div>
      <div class="prop-footer">
        ${p.bhk ? `<span><i class="bi bi-door-open"></i> ${esc(p.bhk)}</span>` : ''}
        ${p.area ? `<span><i class="bi bi-arrows-fullscreen"></i> ${esc(p.area)} sq.ft</span>` : ''}
        ${p.floor ? `<span><i class="bi bi-layers"></i> ${esc(p.floor)}</span>` : ''}
      </div>
      <a class="prop-wa" href="https://wa.me/${WA_NUMBER}?text=${waText}" target="_blank" rel="noopener"><i class="bi bi-whatsapp"></i> <span class="wa-long">${isLuxe ? 'WhatsApp Luxe Desk' : 'WhatsApp about this property'}</span><span class="wa-short">WhatsApp</span></a>
    </div>
  </div>`;
}

// ── Shared Shell for SEO Landing, Trust, Society & Property Pages ──
function renderPageShell({ title, description, canonical, ogImage, schemaJson, bodyHtml, societyCtx = '', noindex = false }) {
  const reraHtml = UP_RERA_AGENT_ID
    ? ` · UP-RERA Agent Reg: <strong>${esc(UP_RERA_AGENT_ID)}</strong> (<a href="https://www.up-rera.in" target="_blank" rel="noopener" class="text-white-50">up-rera.in</a>)`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}"/>
  ${noindex ? '<meta name="robots" content="noindex, follow"/>' : ''}
  <link rel="icon" href="/assets/favicon.png" type="image/png"/>
  <link rel="apple-touch-icon" href="/assets/favicon.png"/>${getGaSnippet({ society: societyCtx })}
  ${canonical ? `<link rel="canonical" href="${esc(canonical)}"/>` : ''}
  <meta property="og:type" content="website"/>
  <meta property="og:title" content="${esc(title)}"/>
  <meta property="og:description" content="${esc(description)}"/>
  ${canonical ? `<meta property="og:url" content="${esc(canonical)}"/>` : ''}
  <meta property="og:image" content="${esc(ogImage || SITE_URL + '/assets/Rajnagar_extension.jpeg')}"/>
  <meta property="og:locale" content="en_IN"/>
  <meta property="og:site_name" content="GharKhojoNa"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="${esc(title)}"/>
  <meta name="twitter:description" content="${esc(description)}"/>
  <meta name="twitter:image" content="${esc(ogImage || SITE_URL + '/assets/Rajnagar_extension.jpeg')}"/>
  <meta name="geo.region" content="IN-UP"/>
  <meta name="geo.placename" content="Raj Nagar Extension, Ghaziabad, Uttar Pradesh, India"/>
  ${schemaJson ? `<script type="application/ld+json">${schemaJson}</script>` : ''}
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"/>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet"/>
  <style>
    :root{--primary:#c8651b;--primary-dark:#a04e10;--gold:#f5c842;--dark:#181410;--surface:#faf8f5;--border:#e8e0d6;--text-muted:#7a6f65;}
    body{font-family:'DM Sans',sans-serif;background:var(--surface);color:var(--dark);margin:0;}
    .navbar{background:#fff;border-bottom:1px solid var(--border);padding:12px 0;}
    .logo-main{font-family:'Playfair Display',serif;font-size:1.45rem;color:var(--primary);text-decoration:none;font-weight:700;}
    .nav-luxe-pill{background:#12100d;color:var(--gold)!important;border:1px solid rgba(245,200,66,.5);border-radius:20px;padding:4px 12px;font-size:.82rem;font-weight:700;text-decoration:none;}
    h1,h2,h3{font-family:'Playfair Display',serif;}
    .content-card{background:#fff;border:1px solid var(--border);border-radius:16px;padding:28px;box-shadow:0 4px 18px rgba(0,0,0,.04);}
    .fact-pill{background:#faf8f5;border:1px solid var(--border);border-radius:12px;padding:12px 14px;height:100%;}
    .fact-label{font-size:.7rem;text-transform:uppercase;letter-spacing:.06em;color:var(--text-muted);font-weight:700;}
    .fact-val{font-size:.9rem;font-weight:700;color:var(--dark);margin-top:3px;}
    .prop-card{background:#fff;border-radius:14px;overflow:hidden;border:1px solid var(--border);height:100%;display:flex;flex-direction:column;box-shadow:0 4px 18px rgba(0,0,0,.06);}
    .prop-card-luxe{background:#14120f;border:1px solid rgba(245,200,66,.35);color:#fff;}
    .prop-card-luxe .prop-price{color:var(--gold);}
    .prop-card-luxe .prop-location,.prop-card-luxe .prop-desc{color:rgba(255,255,255,.72);}
    .prop-card-luxe .prop-footer{background:#0e0c09;border-top-color:rgba(245,200,66,.2);color:rgba(255,255,255,.75);}
    .prop-card-luxe .prop-footer i,.prop-card-luxe .prop-location i{color:var(--gold);}
    .prop-img-wrap{position:relative;height:200px;overflow:hidden;background:#efe9e1;}
    .prop-img-wrap img{width:100%;height:100%;object-fit:cover;}
    .prop-badge{position:absolute;top:10px;left:10px;padding:4px 11px;border-radius:20px;font-size:.72rem;font-weight:700;}
    .badge-rent{background:#1d6fa4;color:#fff;}.badge-buy{background:#2a8a4a;color:#fff;}.badge-sell{background:var(--primary);color:#fff;}.badge-new{background:#f5c842;color:#181410;}.badge-comm{background:#6b4fa0;color:#fff;}.badge-luxe{background:#0e0c09;color:#f5c842;border:1px solid rgba(245,200,66,.65);}
    .prop-cat-tag{position:absolute;bottom:10px;left:10px;padding:3px 10px;border-radius:6px;font-size:.7rem;font-weight:700;}
    .cat-residential{background:rgba(42,138,74,.88);color:#fff;}.cat-commercial{background:rgba(107,79,160,.88);color:#fff;}.cat-luxe{background:rgba(14,12,9,.9);color:#f5c842;border:1px solid rgba(245,200,66,.5);}
    .prop-body{padding:14px 16px 10px;flex:1;}
    .prop-price{font-family:'Playfair Display',serif;font-size:1.25rem;color:var(--primary);font-weight:700;}
    .prop-title{font-family:'DM Sans',sans-serif;font-size:.96rem;font-weight:700;margin-top:4px;line-height:1.35;}
    .prop-location{font-size:.82rem;color:var(--text-muted);margin-top:5px;}
    .prop-location i,.prop-footer i{color:var(--primary);}
    .prop-desc{font-size:.82rem;color:var(--text-muted);margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
    .prop-footer{display:flex;gap:12px;padding:10px 16px;border-top:1px solid var(--border);background:#fdfaf7;font-size:.78rem;color:var(--text-muted);flex-wrap:wrap;}
    .prop-wa{display:flex;align-items:center;justify-content:center;gap:8px;margin:10px 14px 14px;padding:10px;background:rgba(37,211,102,.09);border:1px solid rgba(37,211,102,.42);color:#146c35!important;font-weight:700;font-size:.82rem;text-decoration:none;border-radius:10px;}
    .prop-wa:hover{background:#25D366;border-color:#25D366;color:#fff!important;}
    .prop-card-luxe .prop-wa{background:linear-gradient(135deg,#f5c842,#d4af37);border:none;color:#0e0c09!important;}
    .wa-short{display:none;}
    @media(max-width:767px){.content-card{padding:20px;}}
  </style>
</head>
<body>
  <nav class="navbar sticky-top">
    <div class="container d-flex justify-content-between align-items-center">
      <a class="logo-main" href="/"><i class="bi bi-house-heart-fill me-1"></i>GharKhojoNa</a>
      <div class="d-flex gap-2 align-items-center">
        <a href="/luxe/" class="nav-luxe-pill d-none d-sm-inline-block">✦ Luxe</a>
        <a href="/#fees" class="btn btn-sm btn-link text-dark text-decoration-none fw-semibold d-none d-lg-inline">Fees</a>
        <a href="/about-us/" class="btn btn-sm btn-link text-dark text-decoration-none fw-semibold d-none d-lg-inline">About Us</a>
        <a href="/contact-us/" class="btn btn-sm btn-link text-dark text-decoration-none fw-semibold d-none d-md-inline">Contact</a>
        <a href="tel:+${WA_NUMBER}" class="btn btn-sm btn-dark fw-semibold"><i class="bi bi-telephone-fill me-1"></i>${PHONE_DISPLAY}</a>
        <a href="https://wa.me/${WA_NUMBER}?text=Hello%20GharKhojoNa%2C%20I%20am%20looking%20for%20property%20in%20Ghaziabad." target="_blank" rel="noopener" class="btn btn-sm btn-success fw-semibold"><i class="bi bi-whatsapp me-1"></i>WhatsApp</a>
      </div>
    </div>
  </nav>
  ${bodyHtml}
  <footer class="py-4 mt-5" style="background:#181410;color:rgba(255,255,255,.78);">
    <div class="container">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3" style="border-bottom:1px solid rgba(255,255,255,.12);">
        <div>
          <strong style="color:#fff;">GharKhojoNa</strong> — Local Real Estate Advisor in Raj Nagar Extension &amp; Ghaziabad, UP
          <div class="small" style="color:rgba(255,255,255,.6);">Open Mon – Sun: 9:00 AM – 7:00 PM · <a href="mailto:${EMAIL_MAILTO}" class="text-decoration-none" style="color:rgba(255,255,255,.78);">${EMAIL_DISPLAY}</a>${reraHtml}</div>
        </div>
        <div class="d-flex flex-wrap gap-3 small">
          <a href="/" class="text-warning text-decoration-none">All Properties</a>
          <a href="/luxe/" class="text-warning text-decoration-none fw-semibold">✦ Luxe Villas &amp; Floors</a>
          <a href="/#fees" class="text-white-50 text-decoration-none">Brokerage &amp; Fees</a>
          <a href="/about-us/" class="text-white-50 text-decoration-none">About Us</a>
          <a href="/verification-process/" class="text-white-50 text-decoration-none">Verification</a>
          <a href="/contact-us/" class="text-white-50 text-decoration-none">Contact Us</a>
          <a href="/privacy-policy/" class="text-white-50 text-decoration-none">Privacy Policy</a>
          <a href="/terms/" class="text-white-50 text-decoration-none">Terms</a>
        </div>
      </div>
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 small" style="color:rgba(255,255,255,.55);">
        <div>© 2026 GharKhojoNa — Ghaziabad, Uttar Pradesh. All rights reserved.</div>
        <div class="d-flex gap-3 align-items-center">
          <a href="tel:+${WA_NUMBER}" class="text-white text-decoration-none">${PHONE_DISPLAY}</a>
          <a href="${FACEBOOK_URL}" target="_blank" rel="noopener" class="text-white-50 text-decoration-none"><i class="bi bi-facebook me-1"></i>Facebook</a>
          <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener" class="text-white-50 text-decoration-none"><i class="bi bi-instagram me-1"></i>Instagram</a>
          <a href="${YOUTUBE_URL}" target="_blank" rel="noopener" class="text-white-50 text-decoration-none"><i class="bi bi-youtube me-1"></i>YouTube</a>
        </div>
      </div>
    </div>
  </footer>
</body>
</html>`;
}

// ── Dedicated Black & Gold /luxe/ Page (Villas & Luxury Floors) ──
function generateLuxePage(props, sitemapUrls) {
  const canonical = `${SITE_URL}/luxe/`;
  const luxeProps = props.filter(p => p.type === 'luxe' || p.badge === 'luxe' || /\b(villa|luxury\s*floor|builder\s*floor|penthouse|duplex)\b/i.test(`${p.title} ${p.bhk} ${p.desc}`));
  const elevImg = resolveLocalAsset('assets/Elevation.jpg', '/assets/Rajnagar_extension.jpeg');
  const floorImg = resolveLocalAsset('assets/Floor-plan.jpg', '/assets/Rajnagar_extension.jpeg');

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'GharKhojoNa Luxe – Villas & Luxury Floors', item: canonical }
        ]
      },
      {
        '@type': 'CollectionPage',
        name: 'GharKhojoNa Luxe – Luxury Villas & Builder Floors in Ghaziabad & Raj Nagar Extension',
        description: 'Curated independent villas, luxury builder floors with private lift and deck, and ultra-luxury residences in Raj Nagar Extension, Indirapuram, and Ghaziabad.',
        url: canonical,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: luxeProps.length,
          itemListElement: luxeProps.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${SITE_URL}/property/${propSlug(p)}/`,
            name: p.title
          }))
        }
      }
    ]
  };

  const preRenderedCards = luxeProps.length
    ? luxeProps.map(p => buildStaticCard(p, '')).join('\n')
    : `<div class="col-12">
         <div class="luxe-empty text-center p-5 rounded-4">
           <div class="text-uppercase small fw-bold mb-2" style="color:#f5c842;letter-spacing:.18em;">Private Off-Market Collection</div>
           <h3 class="h3 text-white mb-2">Bespoke Villas &amp; Luxury Floors Available on Private Request</h3>
           <p class="mx-auto mb-4" style="max-width:580px;color:rgba(255,255,255,.72);">Many of our independent villas and stilt+4 builder floors in Raj Nagar Extension, Indirapuram, and Siddharth Vihar are shown privately. Connect with our Luxe Desk for floor plans, site walkthroughs, and pricing.</p>
           <a href="https://wa.me/${WA_NUMBER}?text=Hello%20GharKhojoNa%20Luxe%20Desk%2C%20I%20am%20interested%20in%20Luxury%20Villas%20and%20Luxury%20Floors%20in%20Ghaziabad." target="_blank" rel="noopener" class="btn btn-luxe-gold px-4 py-2"><i class="bi bi-whatsapp me-2"></i>Connect with Luxe Desk</a>
         </div>
       </div>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>GharKhojoNa Luxe – Independent Villas &amp; Luxury Floors in Ghaziabad &amp; Raj Nagar Extension</title>
  <meta name="description" content="Explore GharKhojoNa Luxe: curated independent villas, 4 BHK luxury builder floors with private lift & deck, and ultra-luxury homes in Raj Nagar Extension, Indirapuram & Ghaziabad. Call +91 96250 27172."/>
  <link rel="icon" href="/assets/favicon.png" type="image/png"/>
  <link rel="apple-touch-icon" href="/assets/favicon.png"/>${getGaSnippet({ society: 'GharKhojoNa Luxe' })}
  <link rel="canonical" href="${canonical}"/>
  <meta property="og:type" content="website"/>
  <meta property="og:title" content="GharKhojoNa Luxe – Villas & Luxury Floors in Ghaziabad"/>
  <meta property="og:description" content="Curated independent villas and luxury builder floors in Raj Nagar Extension & Ghaziabad. Private site visits by appointment: +91 96250 27172."/>
  <meta property="og:url" content="${canonical}"/>
  <meta property="og:image" content="${SITE_URL}${elevImg}"/>
  <meta property="og:locale" content="en_IN"/>
  <meta property="og:site_name" content="GharKhojoNa Luxe"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="geo.region" content="IN-UP"/>
  <meta name="geo.placename" content="Raj Nagar Extension, Ghaziabad, Uttar Pradesh, India"/>
  <script type="application/ld+json">${JSON.stringify(schema)}</script>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"/>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet"/>
  <style>
    :root{--obsidian:#0b0a08;--charcoal:#151310;--gold:#f5c842;--gold-soft:#d4af37;--gold-border:rgba(245,200,66,.28);--muted:rgba(255,255,255,.72);}
    *{box-sizing:border-box;}
    body{font-family:'DM Sans',sans-serif;background:var(--obsidian);color:#fff;margin:0;}
    h1,h2,h3,.serif{font-family:'Playfair Display',serif;}
    .luxe-nav{background:rgba(11,10,8,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--gold-border);padding:14px 0;}
    .luxe-brand{font-family:'Playfair Display',serif;font-size:1.45rem;color:#fff;text-decoration:none;font-weight:700;letter-spacing:.02em;}
    .luxe-brand span{color:var(--gold);font-style:italic;}
    .luxe-hero{position:relative;padding:90px 0 70px;background:radial-gradient(circle at 80% 20%,rgba(245,200,66,.16),transparent 45%),linear-gradient(135deg,#0b0a08 0%,#17140f 60%,#0b0a08 100%);border-bottom:1px solid var(--gold-border);overflow:hidden;}
    .luxe-eyebrow{display:inline-flex;align-items:center;gap:8px;color:var(--gold);font-size:.74rem;font-weight:700;letter-spacing:.24em;text-transform:uppercase;border:1px solid var(--gold-border);padding:6px 14px;border-radius:30px;background:rgba(245,200,66,.06);}
    .luxe-title{font-size:clamp(2.2rem,5vw,3.9rem);line-height:1.08;margin:18px 0 16px;}
    .luxe-title span{color:var(--gold);}
    .btn-luxe-gold{background:linear-gradient(135deg,#f5c842,#d4af37);color:#0b0a08!important;font-weight:800;border:none;border-radius:10px;padding:12px 26px;text-decoration:none;display:inline-flex;align-items:center;gap:8px;box-shadow:0 10px 30px rgba(245,200,66,.22);transition:transform .2s;}
    .btn-luxe-gold:hover{transform:translateY(-2px);background:linear-gradient(135deg,#ffd65a,#e0bb42);}
    .btn-luxe-outline{background:transparent;color:#fff!important;border:1.5px solid var(--gold-border);border-radius:10px;padding:11px 22px;font-weight:700;text-decoration:none;display:inline-flex;align-items:center;gap:8px;transition:all .2s;}
    .btn-luxe-outline:hover{border-color:var(--gold);color:var(--gold)!important;background:rgba(245,200,66,.07);}
    .luxe-stat{border-left:2px solid var(--gold);padding-left:14px;}
    .luxe-stat-num{font-family:'Playfair Display',serif;font-size:1.55rem;color:var(--gold);font-weight:700;line-height:1.1;}
    .luxe-stat-lbl{font-size:.75rem;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;margin-top:3px;}
    .luxe-filter{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:26px;}
    .lf-btn{background:var(--charcoal);color:rgba(255,255,255,.8);border:1px solid var(--gold-border);border-radius:30px;padding:7px 18px;font-size:.82rem;font-weight:700;cursor:pointer;transition:all .2s;}
    .lf-btn.active,.lf-btn:hover{background:var(--gold);color:#0b0a08;border-color:var(--gold);}
    .prop-card{background:var(--charcoal);border-radius:16px;overflow:hidden;border:1px solid var(--gold-border);height:100%;display:flex;flex-direction:column;box-shadow:0 14px 40px rgba(0,0,0,.45);transition:transform .25s,border-color .25s;}
    .prop-card:hover{transform:translateY(-5px);border-color:var(--gold);}
    .prop-img-wrap{position:relative;height:215px;overflow:hidden;}
    .prop-img-wrap img{width:100%;height:100%;object-fit:cover;transition:transform .45s;}
    .prop-card:hover .prop-img-wrap img{transform:scale(1.05);}
    .prop-badge{position:absolute;top:10px;left:10px;padding:4px 12px;border-radius:20px;font-size:.7rem;font-weight:800;letter-spacing:.04em;}
    .badge-luxe,.badge-buy,.badge-sell,.badge-new{background:#0b0a08;color:var(--gold);border:1px solid rgba(245,200,66,.65);}
    .badge-rent{background:#1d6fa4;color:#fff;}
    .prop-cat-tag{position:absolute;bottom:10px;left:10px;padding:3px 10px;border-radius:6px;font-size:.68rem;font-weight:700;background:rgba(11,10,8,.88);color:var(--gold);border:1px solid rgba(245,200,66,.4);}
    .prop-body{padding:16px 18px 10px;flex:1;}
    .prop-price{font-family:'Playfair Display',serif;font-size:1.35rem;color:var(--gold);font-weight:700;}
    .prop-title{font-family:'DM Sans',sans-serif;font-size:.98rem;font-weight:700;margin-top:4px;color:#fff;line-height:1.35;}
    .prop-location{font-size:.8rem;color:var(--muted);margin-top:6px;}
    .prop-location i,.prop-footer i{color:var(--gold);}
    .prop-desc{font-size:.8rem;color:rgba(255,255,255,.65);margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
    .prop-footer{display:flex;gap:12px;padding:10px 18px;border-top:1px solid rgba(245,200,66,.16);background:#0f0d0a;font-size:.76rem;color:var(--muted);flex-wrap:wrap;}
    .prop-wa{display:flex;align-items:center;justify-content:center;gap:8px;margin:12px 16px 16px;padding:10px;background:linear-gradient(135deg,#f5c842,#d4af37);color:#0b0a08!important;font-weight:800;font-size:.84rem;text-decoration:none;border-radius:10px;}
    .wa-short{display:none;}
    .luxe-spotlight{background:var(--charcoal);border:1px solid var(--gold-border);border-radius:20px;overflow:hidden;}
    .luxe-empty{background:var(--charcoal);border:1px dashed var(--gold-border);}
    @media(max-width:767px){.luxe-hero{padding:54px 0 46px;}}
  </style>
</head>
<body>
  <nav class="luxe-nav sticky-top">
    <div class="container d-flex justify-content-between align-items-center">
      <a class="luxe-brand" href="/"><i class="bi bi-gem me-2" style="color:#f5c842;"></i>GharKhojoNa <span>Luxe</span></a>
      <div class="d-flex gap-2 align-items-center">
        <a href="/" class="btn-luxe-outline py-1 px-3 small d-none d-md-inline-flex"><i class="bi bi-arrow-left"></i> Main Site</a>
        <a href="tel:+${WA_NUMBER}" class="btn-luxe-outline py-1 px-3 small"><i class="bi bi-telephone-fill"></i> <span class="d-none d-sm-inline">${PHONE_DISPLAY}</span></a>
        <a href="https://wa.me/${WA_NUMBER}?text=Hello%20GharKhojoNa%20Luxe%20Desk%2C%20I%20would%20like%20to%20schedule%20a%20private%20viewing." target="_blank" rel="noopener" class="btn-luxe-gold py-1 px-3 small"><i class="bi bi-whatsapp"></i> Private Viewing</a>
      </div>
    </div>
  </nav>

  <header class="luxe-hero">
    <div class="container">
      <div class="row align-items-center g-5">
        <div class="col-lg-7">
          <span class="luxe-eyebrow"><i class="bi bi-stars"></i> Rare Beyond Compare · Ghaziabad</span>
          <h1 class="luxe-title">Independent <span>Villas</span> &amp;<br>Bespoke <span>Luxury Floors</span></h1>
          <p class="mb-4" style="color:var(--muted);font-size:1.02rem;max-width:600px;">Handpicked stilt+4 independent luxury floors with private lift, plunge-pool decks, Italian marble finishes, and gated villas across Raj Nagar Extension, Indirapuram, Siddharth Vihar, and Wave City.</p>
          <div class="d-flex flex-wrap gap-3 mb-4">
            <a href="#luxeCollection" class="btn-luxe-gold"><i class="bi bi-gem"></i> Explore Luxe Portfolio</a>
            <a href="https://wa.me/${WA_NUMBER}?text=Hello%20GharKhojoNa%20Luxe%2C%20please%20share%20your%20latest%20Villas%20and%20Luxury%20Floors%20catalogue." target="_blank" rel="noopener" class="btn-luxe-outline"><i class="bi bi-whatsapp"></i> Request Private Catalogue</a>
          </div>
          <div class="row g-3 pt-2">
            <div class="col-4"><div class="luxe-stat"><div class="luxe-stat-num">Site</div><div class="luxe-stat-lbl">Checked Homes</div></div></div>
            <div class="col-4"><div class="luxe-stat"><div class="luxe-stat-num">4 BHK+</div><div class="luxe-stat-lbl">Floors &amp; Villas</div></div></div>
            <div class="col-4"><div class="luxe-stat"><div class="luxe-stat-num">Direct</div><div class="luxe-stat-lbl">Owner &amp; Builder</div></div></div>
          </div>
        </div>
        <div class="col-lg-5">
          <div class="position-relative">
            <img src="${elevImg}" alt="Illustrative Luxury Builder Floor Elevation – GharKhojoNa Luxe Ghaziabad" class="w-100 rounded-4" style="border:1.5px solid var(--gold-border);box-shadow:0 24px 60px rgba(0,0,0,.65);max-height:420px;object-fit:cover;" onerror="this.src='/assets/Rajnagar_extension.jpeg'">
            <div class="position-absolute bottom-0 start-0 end-0 p-3 rounded-bottom-4" style="background:linear-gradient(to top,rgba(11,10,8,.92),transparent);">
              <div class="small fw-bold" style="color:#f5c842;letter-spacing:.1em;text-transform:uppercase;">Illustrative Architectural Render</div>
              <div class="small text-white-50">Private Lift · Wide Wrap-Around Balconies · Stilt Parking</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>

  <main class="container py-5" id="luxeCollection">
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <div>
        <div class="text-uppercase small fw-bold" style="color:#f5c842;letter-spacing:.18em;">Curated Portfolio</div>
        <h2 class="h1 mb-0">Villas &amp; Luxury Builder Floors</h2>
      </div>
      <div class="luxe-filter mb-0" id="luxeFilterBar">
        <button class="lf-btn active" data-lf="all">All Luxe</button>
        <button class="lf-btn" data-lf="villa">Independent Villas</button>
        <button class="lf-btn" data-lf="floor">Luxury Floors</button>
        <button class="lf-btn" data-lf="new">New Launch</button>
      </div>
    </div>

    <div class="row g-3" id="luxePageGrid">
      ${preRenderedCards}
    </div>

    <section class="luxe-spotlight p-4 p-lg-5 mt-5">
      <div class="row g-4 align-items-center">
        <div class="col-lg-6">
          <span class="luxe-eyebrow mb-3"><i class="bi bi-compass"></i> Illustrative Floor Plan</span>
          <h2 class="h2 mb-3">4 Bedroom Ultra-Luxury Floor with Private Lift &amp; Deck</h2>
          <p style="color:var(--muted);" class="mb-3">Experience low-density independent living with expansive drawing &amp; dining lounges, dedicated temple space, modular island kitchen, walk-in dressers, 6'6" wide balconies, and a private plunge-pool deck option.</p>
          <ul class="list-unstyled small mb-4" style="color:rgba(255,255,255,.82);">
            <li class="mb-2"><i class="bi bi-check2-circle me-2" style="color:#f5c842;"></i>Dedicated Lift Lobby &amp; Independent Stilt Parking</li>
            <li class="mb-2"><i class="bi bi-check2-circle me-2" style="color:#f5c842;"></i>4 En-Suite Bedrooms + Powder Room + Utility Area</li>
            <li class="mb-2"><i class="bi bi-check2-circle me-2" style="color:#f5c842;"></i>Complete Registry, Legal Paperwork &amp; Home Loan Assistance</li>
          </ul>
          <a href="https://wa.me/${WA_NUMBER}?text=Hello%20GharKhojoNa%20Luxe%2C%20please%20share%20details%20and%20pricing%20for%20your%204%20BHK%20Luxury%20Floors%20and%20Villas." target="_blank" rel="noopener" class="btn-luxe-gold"><i class="bi bi-whatsapp"></i> Get Floor Plan &amp; Price Sheet</a>
        </div>
        <div class="col-lg-6">
          <img src="${floorImg}" alt="Illustrative 4 Bedroom Luxury Builder Floor Plan – GharKhojoNa Luxe" class="w-100 rounded-4" style="border:1px solid var(--gold-border);background:#fff;max-height:460px;object-fit:contain;" onerror="this.src='/assets/Rajnagar_extension.jpeg'">
        </div>
      </div>
    </section>
  </main>

  <footer class="py-4 mt-4" style="background:#080705;border-top:1px solid var(--gold-border);color:rgba(255,255,255,.65);">
    <div class="container d-flex flex-wrap justify-content-between align-items-center gap-2 small">
      <div><strong style="color:#f5c842;">GharKhojoNa Luxe</strong> · Villas &amp; Luxury Floors in Ghaziabad &amp; Raj Nagar Extension</div>
      <div class="d-flex flex-wrap gap-3">
        <a href="/" class="text-white-50 text-decoration-none">Home</a>
        <a href="/#fees" class="text-white-50 text-decoration-none">Fees</a>
        <a href="/about-us/" class="text-white-50 text-decoration-none">About Us</a>
        <a href="/contact-us/" class="text-white-50 text-decoration-none">Contact</a>
        <a href="tel:+${WA_NUMBER}" class="text-warning text-decoration-none fw-bold">${PHONE_DISPLAY}</a>
      </div>
    </div>
  </footer>

  <script>
    (function(){
      var bar = document.getElementById('luxeFilterBar');
      var grid = document.getElementById('luxePageGrid');
      if (!bar || !grid) return;
      bar.querySelectorAll('.lf-btn').forEach(function(btn){
        btn.addEventListener('click', function(){
          bar.querySelectorAll('.lf-btn').forEach(function(b){ b.classList.remove('active'); });
          btn.classList.add('active');
          var f = btn.getAttribute('data-lf');
          grid.querySelectorAll('[data-propid]').forEach(function(card){
            var txt = card.textContent.toLowerCase();
            var cat = (card.getAttribute('data-cat') || '').toLowerCase();
            var show = f === 'all'
              || (f === 'villa' && txt.indexOf('villa') > -1)
              || (f === 'floor' && (txt.indexOf('floor') > -1 || txt.indexOf('bhk') > -1))
              || (f === 'new' && cat === 'new');
            card.style.display = show ? '' : 'none';
          });
        });
      });
    })();
  </script>
</body>
</html>`;

  writePage('luxe/index.html', html);
  sitemapUrls.push({ loc: canonical, priority: '0.95' });
}

// ── Phase 2: Trust, Legal & E-E-A-T Static Pages ─────────────
function generateTrustPages(sitemapUrls) {
  const reraNote = UP_RERA_AGENT_ID
    ? `<p class="small text-muted mt-3"><strong>UP-RERA Agent Registration:</strong> ${esc(UP_RERA_AGENT_ID)} (Verify at <a href="https://www.up-rera.in" target="_blank" rel="noopener">up-rera.in</a>)</p>`
    : '';

  const pages = [
    {
      slug: 'about-us',
      priority: '0.8',
      title: 'About GharKhojoNa – Local Real Estate Experts in Raj Nagar Extension & Ghaziabad',
      description: 'Learn how GharKhojoNa helps families and investors buy, sell, and rent physically checked flats, luxury floors, villas, and commercial shops across Raj Nagar Extension and Ghaziabad.',
      schema: { '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About GharKhojoNa', url: `${SITE_URL}/about-us/`, mainEntity: getOrgSchema() },
      bodyHtml: `
      <main class="container py-5">
        <nav aria-label="breadcrumb" class="mb-3 small"><a href="/" class="text-decoration-none text-muted">Home</a> / <span class="text-dark fw-semibold">About Us</span></nav>
        <div class="content-card">
          <span class="badge mb-2" style="background:rgba(200,101,27,.12);color:#c8651b;">Hyper-Local Ghaziabad Experts</span>
          <h1 class="mb-3">About GharKhojoNa</h1>
          <p class="lead text-muted">GharKhojoNa ("Find a Home, Won't You?") is a hyper-local real estate consultancy rooted in <strong>Raj Nagar Extension and Ghaziabad, Uttar Pradesh</strong>. We help families, working professionals, landlords, and commercial investors discover physically checked residential flats, luxury villas &amp; builder floors, and retail spaces with transparent brokerage terms.</p>
          ${reraNote}
          <hr class="my-4">
          <div class="row g-4">
            <div class="col-md-6">
              <h2 class="h4">What We Specialize In</h2>
              <ul class="text-muted">
                <li class="mb-2"><strong>Residential Buy &amp; Resale:</strong> 2 BHK, 3 BHK &amp; 4 BHK apartments across gated societies including KW Srishti, Ajnara Integrity, VVIP Addresses, SG Grand, River Heights, Charms Castle, and Gaurs Cascades.</li>
                <li class="mb-2"><strong>GharKhojoNa Luxe (Villas &amp; Luxury Floors):</strong> Curated independent villas and stilt+4 luxury builder floors across Ghaziabad.</li>
                <li class="mb-2"><strong>Checked Rentals:</strong> Ready-to-move family and working-professional flats with clear rent, deposit, and agreement support.</li>
                <li class="mb-2"><strong>Commercial Shops &amp; Offices:</strong> Retail shops, food courts, and offices in KW Delhi 6 Mall, VVIP Style Mall, GNB Mall, and Charms 58 High Street.</li>
              </ul>
            </div>
            <div class="col-md-6">
              <h2 class="h4">Areas We Serve</h2>
              <p class="text-muted">Our core focus is <strong>Raj Nagar Extension (201003)</strong>, with active coverage across <strong>Indirapuram, Siddharth Vihar (201009), Crossing Republik, Wave City, Vaishali, and Vasundhara</strong> in Ghaziabad.</p>
              <div class="p-3 rounded-3 mt-3" style="background:#faf8f5;border:1px solid #e8e0d6;">
                <div class="fw-bold mb-1">Direct Local Consultation</div>
                <div class="small text-muted mb-2">Open Monday to Sunday, 9:00 AM – 7:00 PM</div>
                <div class="d-flex flex-wrap gap-2">
                  <a href="tel:+${WA_NUMBER}" class="btn btn-dark btn-sm fw-semibold"><i class="bi bi-telephone-fill me-1"></i>${PHONE_DISPLAY}</a>
                  <a href="https://wa.me/${WA_NUMBER}?text=Hello%20GharKhojoNa%2C%20I%20would%20like%20to%20speak%20with%20a%20local%20property%20expert." target="_blank" rel="noopener" class="btn btn-success btn-sm fw-semibold"><i class="bi bi-whatsapp me-1"></i>WhatsApp Us</a>
                  <a href="/#fees" class="btn btn-outline-secondary btn-sm fw-semibold">View Brokerage &amp; Fees</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>`
    },
    {
      slug: 'verification-process',
      priority: '0.8',
      title: 'How GharKhojoNa Checks Properties | Ghaziabad Real Estate',
      description: 'See GharKhojoNa’s 4-step property checking process for flats, luxury floors, villas, and commercial shops in Raj Nagar Extension and Ghaziabad.',
      schema: {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: 'How GharKhojoNa Checks Every Property Listing',
        description: 'Our 4-step physical and document verification workflow for residential, luxe, and commercial listings in Ghaziabad.',
        step: [
          { '@type': 'HowToStep', name: 'On-Site Physical Inspection', text: 'Our local Ghaziabad team inspects the unit, society towers, floor level, sunlight, and furnishing condition.' },
          { '@type': 'HowToStep', name: 'Owner & Availability Confirmation', text: 'We confirm directly with the owner or authorized representative that the property is genuinely available at the stated price or rent.' },
          { '@type': 'HowToStep', name: 'Project & RERA Fact Check', text: 'For new launches and commercial projects, we check builder credentials, possession timelines, and UP-RERA registration details.' },
          { '@type': 'HowToStep', name: 'Admin Quality Review Before Publishing', text: 'Every team-submitted listing enters a Pending Approval queue and is reviewed for accurate photos, area, BHK, and pricing before going live.' }
        ]
      },
      bodyHtml: `
      <main class="container py-5">
        <nav aria-label="breadcrumb" class="mb-3 small"><a href="/" class="text-decoration-none text-muted">Home</a> / <span class="text-dark fw-semibold">Verification Process</span></nav>
        <div class="content-card">
          <span class="badge mb-2" style="background:rgba(42,138,74,.12);color:#2a8a4a;">4-Step Inspection Standard</span>
          <h1 class="mb-3">How GharKhojoNa Checks Properties</h1>
          <p class="text-muted mb-4">Homebuyers and tenants in Ghaziabad often waste weekends visiting listings that were already sold months ago or priced artificially low. Every property published on <strong>GharKhojoNa</strong> goes through a structured 4-step workflow.</p>
          <div class="row g-4">
            <div class="col-md-6"><div class="p-4 rounded-4 h-100" style="background:#faf8f5;border:1px solid #e8e0d6;"><div class="fw-bold text-uppercase small mb-1" style="color:#c8651b;">Step 1</div><h2 class="h5">Physical Society &amp; Unit Check</h2><p class="small text-muted mb-0">Our local agents visit societies across Raj Nagar Extension and Ghaziabad to check actual flat layouts, tower condition, floor number, balconies, parking, and furnishing.</p></div></div>
            <div class="col-md-6"><div class="p-4 rounded-4 h-100" style="background:#faf8f5;border:1px solid #e8e0d6;"><div class="fw-bold text-uppercase small mb-1" style="color:#c8651b;">Step 2</div><h2 class="h5">Direct Owner &amp; Price Confirmation</h2><p class="small text-muted mb-0">We confirm asking price, monthly rent, security deposit, and society maintenance directly with the owner or authorized partner before listing.</p></div></div>
            <div class="col-md-6"><div class="p-4 rounded-4 h-100" style="background:#faf8f5;border:1px solid #e8e0d6;"><div class="fw-bold text-uppercase small mb-1" style="color:#c8651b;">Step 3</div><h2 class="h5">RERA &amp; Paperwork Screening</h2><p class="small text-muted mb-0">For new launches, resale flats, luxury floors, and commercial units, we guide buyers on UP-RERA registration numbers, registry status, and home loan eligibility.</p></div></div>
            <div class="col-md-6"><div class="p-4 rounded-4 h-100" style="background:#faf8f5;border:1px solid #e8e0d6;"><div class="fw-bold text-uppercase small mb-1" style="color:#c8651b;">Step 4</div><h2 class="h5">Mandatory Admin Approval Queue</h2><p class="small text-muted mb-0">Team submissions stay in a private Pending queue until our admin reviews photo quality, BHK/area accuracy, and duplicate checks. Sold or rented units are promptly removed.</p></div></div>
          </div>
          <div class="mt-4 pt-3 d-flex flex-wrap gap-2 align-items-center">
            <a href="/" class="btn btn-dark fw-semibold">Browse Checked Properties</a>
            <a href="/#contact" class="btn btn-success fw-semibold"><i class="bi bi-plus-circle-fill me-1"></i>List Your Property FREE</a>
          </div>
        </div>
      </main>`
    },
    {
      slug: 'contact-us',
      priority: '0.8',
      title: 'Contact GharKhojoNa – Property Consultant in Raj Nagar Extension & Ghaziabad',
      description: 'Call or WhatsApp GharKhojoNa at +91 96250 27172 for checked flats, villas, luxury floors, and commercial shops in Raj Nagar Extension, Indirapuram, Siddharth Vihar, and Ghaziabad. Open 7 days, 9 AM – 7 PM.',
      schema: { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact GharKhojoNa', url: `${SITE_URL}/contact-us/`, mainEntity: getOrgSchema() },
      bodyHtml: `
      <main class="container py-5">
        <nav aria-label="breadcrumb" class="mb-3 small"><a href="/" class="text-decoration-none text-muted">Home</a> / <span class="text-dark fw-semibold">Contact Us</span></nav>
        <div class="row g-4">
          <div class="col-lg-5">
            <div class="content-card h-100">
              <h1 class="h2 mb-3">Contact GharKhojoNa</h1>
              <p class="text-muted">Speak directly with our Ghaziabad property advisors for site visits, rentals, resale flats, luxury villas/floors, commercial shops, or free property listing.</p>
              <ul class="list-unstyled mt-4">
                <li class="mb-3"><strong>Phone / WhatsApp:</strong><br><a href="tel:+${WA_NUMBER}" class="text-decoration-none fw-bold" style="color:#c8651b;">${PHONE_DISPLAY}</a></li>
                <li class="mb-3"><strong>Email:</strong><br><a href="mailto:${EMAIL_MAILTO}" class="text-decoration-none text-dark">${EMAIL_DISPLAY}</a></li>
                <li class="mb-3"><strong>Working Hours:</strong><br><span class="text-muted">Monday – Sunday: 9:00 AM – 7:00 PM</span></li>
                <li class="mb-3"><strong>Service Areas:</strong><br><span class="text-muted">Raj Nagar Extension (201003), Indirapuram, Siddharth Vihar (201009), Crossing Republik, Wave City, Vaishali, Vasundhara, Ghaziabad, Uttar Pradesh</span></li>
              </ul>
              ${reraNote}
              <div class="d-grid gap-2 mt-4">
                <a href="https://wa.me/${WA_NUMBER}?text=Hello%20GharKhojoNa%2C%20I%20have%20a%20property%20enquiry%20in%20Ghaziabad." target="_blank" rel="noopener" class="btn btn-success fw-bold"><i class="bi bi-whatsapp me-2"></i>Chat on WhatsApp</a>
                <a href="tel:+${WA_NUMBER}" class="btn btn-dark fw-semibold"><i class="bi bi-telephone-fill me-2"></i>Call ${PHONE_DISPLAY}</a>
              </div>
            </div>
          </div>
          <div class="col-lg-7">
            <div class="content-card h-100">
              <h2 class="h4 mb-3">Send an Enquiry</h2>
              <form action="${FORMSPREE_URL}" method="POST">
                <input type="hidden" name="_subject" value="Contact Page Enquiry – GharKhojoNa">
                <input type="hidden" name="source" value="gharkhojona-contact-page">
                <div class="row g-3">
                  <div class="col-md-6"><label class="form-label small fw-semibold">Full Name *</label><input type="text" name="full_name" class="form-control" required></div>
                  <div class="col-md-6"><label class="form-label small fw-semibold">Phone / WhatsApp *</label><input type="tel" name="phone" class="form-control" required></div>
                  <div class="col-md-6"><label class="form-label small fw-semibold">BHK / Unit *</label><select name="bhk" class="form-select" required><option value="">Select...</option><option>1 BHK / Studio</option><option>2 BHK</option><option>3 BHK</option><option>4 BHK+</option><option>Shop / Office</option></select></div>
                  <div class="col-md-6"><label class="form-label small fw-semibold">Budget *</label><input type="text" name="budget" class="form-control" placeholder="e.g. ₹18k/mo or ₹75 Lakh" required></div>
                  <div class="col-md-6"><label class="form-label small fw-semibold">Locality / Society *</label><input type="text" name="locality" class="form-control" placeholder="e.g. Raj Nagar Extension" required></div>
                  <div class="col-md-6"><label class="form-label small fw-semibold">Timeline *</label><select name="timeline" class="form-select" required><option value="">Select...</option><option>Immediate</option><option>1–2 Months</option><option>3–6 Months</option><option>Exploring</option></select></div>
                  <div class="col-12"><label class="form-label small fw-semibold">Message</label><textarea name="message" rows="3" class="form-control" placeholder="Share any extra preferences..."></textarea></div>
                  <div class="col-12"><button type="submit" class="btn fw-bold text-white px-4 py-2" style="background:#c8651b;">Send Enquiry</button></div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>`
    },
    {
      slug: 'privacy-policy',
      priority: '0.5',
      title: 'Privacy Policy | GharKhojoNa Ghaziabad',
      description: 'Read how GharKhojoNa collects, uses, and protects your contact details and property enquiry data in compliance with Indian data protection practices.',
      schema: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Privacy Policy – GharKhojoNa', url: `${SITE_URL}/privacy-policy/` },
      bodyHtml: `
      <main class="container py-5">
        <nav aria-label="breadcrumb" class="mb-3 small"><a href="/" class="text-decoration-none text-muted">Home</a> / <span class="text-dark fw-semibold">Privacy Policy</span></nav>
        <div class="content-card">
          <h1 class="mb-2">Privacy Policy</h1>
          <p class="small text-muted mb-4">Last updated: ${TODAY}</p>
          <p>GharKhojoNa ("we", "our", "us") respects your privacy and is committed to protecting personal information shared through <strong>gharkhojona.com</strong>, our enquiry forms, phone calls, and WhatsApp consultations.</p>
          <h2 class="h5 mt-4">1. Information We Collect</h2>
          <p class="text-muted">When you submit an enquiry, post a property, or contact us via phone/WhatsApp, we may collect your name, phone/WhatsApp number, optional email address, and property preferences (such as locality, society, BHK, and budget).</p>
          <h2 class="h5 mt-4">2. How We Use Your Information</h2>
          <ul class="text-muted">
            <li>To respond to your property buying, selling, or rental enquiry and schedule site visits.</li>
            <li>To verify and publish property listings submitted by property owners or authorized partners.</li>
            <li>To understand website performance and improve local listings using Google Analytics 4 (aggregated, non-personally-identifiable traffic metrics).</li>
          </ul>
          <h2 class="h5 mt-4">3. Data Sharing &amp; Protection</h2>
          <p class="text-muted">We do <strong>not</strong> sell or rent your phone number or personal details to third-party telemarketers. Your details are used solely by GharKhojoNa advisors to fulfill your real estate request, in alignment with India’s Digital Personal Data Protection (DPDP) principles.</p>
          <h2 class="h5 mt-4">4. Cookies &amp; Third-Party Services</h2>
          <p class="text-muted">Our website uses Google Analytics 4 for site analytics and Formspree for processing enquiry form submissions. External links such as WhatsApp, Facebook, Instagram, and YouTube are governed by their respective privacy policies.</p>
          <h2 class="h5 mt-4">5. Data Deletion &amp; Contact</h2>
          <p class="text-muted mb-0">To update or request deletion of your enquiry or listing details, contact us at <a href="mailto:${EMAIL_MAILTO}">${EMAIL_DISPLAY}</a> or call <a href="tel:+${WA_NUMBER}">${PHONE_DISPLAY}</a>.</p>
        </div>
      </main>`
    },
    {
      slug: 'terms',
      priority: '0.5',
      title: 'Terms of Use & Real Estate Disclaimer | GharKhojoNa Ghaziabad',
      description: 'Terms of use, listing accuracy guidelines, and RERA verification disclaimer for GharKhojoNa (gharkhojona.com).',
      schema: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Terms of Use – GharKhojoNa', url: `${SITE_URL}/terms/` },
      bodyHtml: `
      <main class="container py-5">
        <nav aria-label="breadcrumb" class="mb-3 small"><a href="/" class="text-decoration-none text-muted">Home</a> / <span class="text-dark fw-semibold">Terms of Use</span></nav>
        <div class="content-card">
          <h1 class="mb-2">Terms of Use &amp; Real Estate Disclaimer</h1>
          <p class="small text-muted mb-4">Last updated: ${TODAY}</p>
          <h2 class="h5 mt-3">1. Information &amp; Listing Accuracy</h2>
          <p class="text-muted">GharKhojoNa makes every reasonable effort to physically check residential, luxe, and commercial listings across Ghaziabad and Raj Nagar Extension. However, property availability, asking prices, monthly rents, carpet/super built-up areas, maintenance charges, and possession dates are subject to change by property owners or developers without prior notice.</p>
          <h2 class="h5 mt-4">2. Buyer &amp; Tenant Due Diligence (RERA &amp; Legal)</h2>
          <p class="text-muted">All prospective buyers, tenants, and investors are advised to independently verify property titles, allotment/registry documents, society NOCs, and UP-RERA registration details (at <a href="https://www.up-rera.in" target="_blank" rel="noopener">up-rera.in</a>) prior to executing any financial transaction or agreement.</p>
          <h2 class="h5 mt-4">3. Brokerage &amp; Fees</h2>
          <p class="text-muted">Standard brokerage terms are published transparently on our <a href="/#fees">Brokerage &amp; Fees</a> section and confirmed in writing prior to deal closure. No upfront visiting fee is charged.</p>
          <h2 class="h5 mt-4">4. Contact</h2>
          <p class="text-muted mb-0">Questions regarding these terms may be directed to <a href="mailto:${EMAIL_MAILTO}">${EMAIL_DISPLAY}</a> or <a href="tel:+${WA_NUMBER}">${PHONE_DISPLAY}</a>.</p>
        </div>
      </main>`
    }
  ];

  for (const pg of pages) {
    const canonical = `${SITE_URL}/${pg.slug}/`;
    writePage(
      `${pg.slug}/index.html`,
      renderPageShell({
        title: pg.title,
        description: pg.description,
        canonical,
        schemaJson: JSON.stringify(pg.schema),
        bodyHtml: pg.bodyHtml
      })
    );
    sitemapUrls.push({ loc: canonical, priority: pg.priority });
  }
}

// ── Phase 3: Society & Commercial Project Static HTML Engine ──
function generateSocietyPages(societies, props, sitemapUrls) {
  for (const soc of societies) {
    const isComm = soc.type === 'commercial';
    const folder = isComm ? 'commercial' : 'societies';
    const canonical = `${SITE_URL}/${folder}/${soc.slug}/`;
    const resolvedImg = resolveLocalAsset(soc.image);
    const ogImage = `${SITE_URL}${resolvedImg}`;

    const socNorm = soc.name.trim().toLowerCase();
    const matched = props.filter(p => {
      const pSoc = String(p.society || '').trim().toLowerCase();
      const pTitle = String(p.title || '').trim().toLowerCase();
      return pSoc === socNorm || (pSoc && (pSoc.includes(socNorm) || socNorm.includes(pSoc))) || pTitle.includes(socNorm);
    });

    const waText = encodeURIComponent(
      `Hello GharKhojoNa, please alert me when a ${isComm ? 'shop/office' : 'flat'} becomes available in ${soc.name}, ${soc.locality}.`
    );

    const schemaGraph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: isComm ? 'Commercial Properties' : 'Residential Societies',
              item: `${SITE_URL}/${isComm ? 'shop-in-rajnagar-extension' : 'property-in-rajnagar-extension'}/`
            },
            { '@type': 'ListItem', position: 3, name: soc.name, item: canonical }
          ]
        },
        {
          '@type': 'CollectionPage',
          name: `${soc.name} ${soc.locality} – ${isComm ? 'Shops & Commercial Spaces' : 'Flats for Sale & Rent'}`,
          description: soc.overview,
          url: canonical
        },
        ...(Array.isArray(soc.faqs) && soc.faqs.length
          ? [{
              '@type': 'FAQPage',
              mainEntity: soc.faqs.map(f => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a }
              }))
            }]
          : [])
      ]
    };

    const listingsHtml = matched.length > 0
      ? `<div class="row g-3">${matched.map(p => buildStaticCard(p, '')).join('\n')}</div>`
      : `<div class="content-card text-center py-4">
           <h3 class="h5 mb-2">No Checked Unit Live in ${esc(soc.name)} Today</h3>
           <p class="text-muted small mb-3 mx-auto" style="max-width:560px;">WhatsApp your BHK &amp; budget and we will alert you as soon as a verified unit opens in <strong>${esc(soc.name)}</strong>. Own a unit here? <a href="/#contact" style="color:#c8651b;font-weight:700;">List it FREE</a>.</p>
           <a href="https://wa.me/${WA_NUMBER}?text=${waText}" target="_blank" rel="noopener" class="btn btn-success fw-bold px-4"><i class="bi bi-whatsapp me-2"></i>Join ${esc(soc.name)} WhatsApp Waitlist</a>
         </div>`;

    const faqsHtml = (soc.faqs || []).map(f => `
      <div class="mb-3 pb-3" style="border-bottom:1px solid #e8e0d6;">
        <h3 class="h6 fw-bold mb-1" style="font-family:'DM Sans',sans-serif;">${esc(f.q)}</h3>
        <p class="small text-muted mb-0">${esc(f.a)}</p>
      </div>`).join('');

    const bodyHtml = `
    <main class="container py-4">
      <nav aria-label="breadcrumb" class="mb-3 small">
        <a href="/" class="text-decoration-none text-muted">Home</a> /
        <a href="/${isComm ? 'shop-in-rajnagar-extension' : 'property-in-rajnagar-extension'}/" class="text-decoration-none text-muted">${isComm ? 'Commercial Projects' : 'Residential Societies'}</a> /
        <span class="text-dark fw-semibold">${esc(soc.name)}</span>
      </nav>

      <div class="content-card mb-4">
        <div class="row g-4 align-items-center">
          <div class="col-lg-5">
            <img src="${esc(resolvedImg)}" alt="${esc(soc.name)} in ${esc(soc.locality)}, Ghaziabad" class="w-100 rounded-4" style="height:260px;object-fit:cover;" onerror="this.src='/assets/Rajnagar_extension.jpeg'">
          </div>
          <div class="col-lg-7">
            <span class="badge mb-2" style="background:${isComm ? 'rgba(107,79,160,.14);color:#6b4fa0' : 'rgba(42,138,74,.14);color:#2a8a4a'};">${isComm ? 'Commercial Project' : 'Residential Society'} · ${esc(soc.locality)}</span>
            <h1 class="h2 mb-2">${esc(soc.name)}, ${esc(soc.locality)}</h1>
            <p class="text-muted mb-3">${esc(soc.overview)}</p>
            <div class="row g-2 mb-3">
              <div class="col-6 col-md-4"><div class="fact-pill"><div class="fact-label">Configurations</div><div class="fact-val">${esc(soc.configs)}</div></div></div>
              <div class="col-6 col-md-4"><div class="fact-pill"><div class="fact-label">Status</div><div class="fact-val">${esc(soc.status)}</div></div></div>
              <div class="col-12 col-md-4"><div class="fact-pill"><div class="fact-label">UP-RERA</div><div class="fact-val">${esc(soc.rera)}</div></div></div>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <a href="https://wa.me/${WA_NUMBER}?text=${waText}" target="_blank" rel="noopener" class="btn btn-success fw-bold"><i class="bi bi-whatsapp me-1"></i>WhatsApp for Prices &amp; Visit</a>
              <a href="tel:+${WA_NUMBER}" class="btn btn-dark fw-semibold"><i class="bi bi-telephone-fill me-1"></i>Call ${PHONE_DISPLAY}</a>
            </div>
          </div>
        </div>
      </div>

      <section class="mb-5">
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <h2 class="h3 mb-0">${matched.length > 0 ? `Checked Properties in ${esc(soc.name)} (${matched.length})` : `Available Units in ${esc(soc.name)}`}</h2>
          <a href="/verification-process/" class="small text-decoration-none fw-semibold" style="color:#c8651b;"><i class="bi bi-patch-check-fill me-1"></i>How GharKhojoNa checks listings</a>
        </div>
        ${listingsHtml}
      </section>

      <div class="row g-4">
        <div class="col-lg-5">
          <div class="content-card h-100">
            <h2 class="h4 mb-3">Location &amp; Connectivity</h2>
            <p class="text-muted small mb-3">${esc(soc.connectivity)}</p>
            <p class="small text-muted mb-0"><strong>Local Advisor Tip:</strong> Book a guided visit with GharKhojoNa to compare ${esc(soc.name)} side-by-side with 3–4 nearby ${isComm ? 'commercial hubs' : 'societies'} in ${esc(soc.locality)} in one afternoon.</p>
          </div>
        </div>
        <div class="col-lg-7">
          <div class="content-card h-100">
            <h2 class="h4 mb-3">Frequently Asked Questions — ${esc(soc.name)}</h2>
            ${faqsHtml}
          </div>
        </div>
      </div>
    </main>`;

    const pageTitle = isComm
      ? `${soc.name}, ${soc.locality} – Shops & Commercial Space for Sale/Rent | GharKhojoNa`
      : `${soc.name}, ${soc.locality} – ${soc.configs} Flats for Sale & Rent | GharKhojoNa`;
    const pageDesc = `Explore checked ${soc.configs} in ${soc.name}, ${soc.locality}, Ghaziabad (${soc.status}). Check availability, floor plans, and book a site visit with GharKhojoNa: ${PHONE_DISPLAY}.`;

    writePage(
      `${folder}/${soc.slug}/index.html`,
      renderPageShell({
        title: pageTitle,
        description: pageDesc,
        canonical,
        ogImage,
        schemaJson: JSON.stringify(schemaGraph),
        bodyHtml,
        societyCtx: soc.name
      })
    );
    sitemapUrls.push({ loc: canonical, priority: matched.length > 0 ? '0.85' : '0.75' });
  }
}

// ── Phase 4: 14 High-Intent Keyword & Locality Hub Pages ─────
const LANDING_PAGES = [
  {
    slug: 'property-in-rajnagar-extension',
    areaName: 'Raj Nagar Extension',
    h1: 'Property in Raj Nagar Extension, Ghaziabad – Flats, Villas & Shops',
    title: 'Property in Raj Nagar Extension, Ghaziabad | Checked Flats & Shops – GharKhojoNa',
    desc: 'Browse checked 2 BHK, 3 BHK flats, luxury floors, and commercial shops for rent or sale in Raj Nagar Extension, Ghaziabad. Call +91 96250 27172.',
    intro: 'GharKhojoNa is your local real estate advisor in Raj Nagar Extension, Ghaziabad (201003). Explore physically checked residential apartments across societies like KW Srishti, Ajnara Integrity, VVIP Addresses, SG Grand, and River Heights, luxury floors, and retail shops in KW Delhi 6 Mall and VVIP Style Mall.',
    filter: p => /raj\s*nagar|rajnagar|rne/i.test(`${p.loc} ${p.society} ${p.title}`)
  },
  {
    slug: 'property-in-ghaziabad',
    areaName: 'Ghaziabad',
    h1: 'Property in Ghaziabad – Buy, Sell & Rent Checked Flats, Villas & Shops',
    title: 'Property in Ghaziabad | Local Real Estate Advisor – GharKhojoNa',
    desc: 'Find checked flats, villas, luxury floors, and commercial shops for sale or rent in Ghaziabad (Raj Nagar Extension, Indirapuram, Siddharth Vihar, Wave City). Call GharKhojoNa at +91 96250 27172.',
    intro: 'Looking for a trusted local real estate advisor in Ghaziabad? GharKhojoNa lists physically checked residential flats, independent villas, luxury builder floors, and commercial shops across Ghaziabad.',
    filter: () => true
  },
  {
    slug: 'flat-for-rent-in-rajnagar-extension',
    areaName: 'Raj Nagar Extension (Rentals)',
    h1: 'Flats for Rent in Raj Nagar Extension, Ghaziabad',
    title: 'Flat for Rent in Raj Nagar Extension, Ghaziabad | 2 BHK & 3 BHK – GharKhojoNa',
    desc: 'Checked 1 BHK, 2 BHK & 3 BHK flats on rent in Raj Nagar Extension, Ghaziabad. Gated societies, ready-to-move homes, quick site visits. Call +91 96250 27172.',
    intro: 'Explore ready-to-move flats on rent in Raj Nagar Extension, Ghaziabad with family-friendly gated societies, 24x7 security, power backup, and proximity to NH-58, Hindon Elevated Road, and Guldhar Namo Bharat RRTS.',
    filter: p => p.type === 'residential' && p.cat === 'rent'
  },
  {
    slug: '2-bhk-flat-for-rent-in-rajnagar-extension',
    areaName: 'Raj Nagar Extension (2 BHK Rentals)',
    h1: '2 BHK Flat on Rent in Raj Nagar Extension, Ghaziabad',
    title: '2 BHK Flat on Rent in Raj Nagar Extension, Ghaziabad | GharKhojoNa',
    desc: 'Find checked 2 BHK flats for rent in Raj Nagar Extension, Ghaziabad (KW Srishti, Ajnara Integrity, SG Grand, River Heights). Book a site visit: +91 96250 27172.',
    intro: 'Searching for a 2 BHK flat on rent in Raj Nagar Extension? Compare checked semi-furnished and furnished 2 BHK apartments in gated societies with clear rent and brokerage terms.',
    filter: p => p.type === 'residential' && p.cat === 'rent' && /2\s*bhk/i.test(`${p.bhk} ${p.title}`)
  },
  {
    slug: '3-bhk-flat-for-rent-in-rajnagar-extension',
    areaName: 'Raj Nagar Extension (3 BHK Rentals)',
    h1: '3 BHK Flat on Rent in Raj Nagar Extension, Ghaziabad',
    title: '3 BHK Flat on Rent in Raj Nagar Extension, Ghaziabad | GharKhojoNa',
    desc: 'Spacious checked 3 BHK flats for rent in Raj Nagar Extension, Ghaziabad. Ideal for families in VVIP Addresses, Ajnara Integrity, and KW Srishti. Call +91 96250 27172.',
    intro: 'Browse checked 3 BHK flats for rent in Raj Nagar Extension, Ghaziabad with spacious balconies, club access, and covered parking in gated residential societies.',
    filter: p => p.type === 'residential' && p.cat === 'rent' && /3\s*bhk/i.test(`${p.bhk} ${p.title}`)
  },
  {
    slug: 'flat-for-sale-in-rajnagar-extension',
    areaName: 'Raj Nagar Extension (Flats for Sale)',
    h1: 'Flats for Sale in Raj Nagar Extension, Ghaziabad',
    title: 'Flat for Sale in Raj Nagar Extension, Ghaziabad | 2 BHK & 3 BHK – GharKhojoNa',
    desc: 'Buy checked 2 BHK & 3 BHK flats in Raj Nagar Extension, Ghaziabad. Resale and new launch apartments with registry & home loan assistance. Call +91 96250 27172.',
    intro: 'Buy your dream flat in Raj Nagar Extension, Ghaziabad. GharKhojoNa lists physically checked resale and new launch apartments with complete registry and loan support.',
    filter: p => p.type === 'residential' && (p.cat === 'buy' || p.cat === 'new')
  },
  {
    slug: 'shop-in-rajnagar-extension',
    areaName: 'Raj Nagar Extension (Commercial)',
    h1: 'Shop in Raj Nagar Extension, Ghaziabad – Buy & Rent Commercial Shops',
    title: 'Shop in Raj Nagar Extension, Ghaziabad | Buy & Rent Commercial Space – GharKhojoNa',
    desc: 'Checked retail shops, showrooms & commercial spaces for rent or sale in Raj Nagar Extension, Ghaziabad (KW Delhi 6, VVIP Style Mall, Charms 58). Call +91 96250 27172.',
    intro: 'Looking for a shop in Raj Nagar Extension for rent or investment? Explore retail shops, food court spaces, and office units in KW Delhi 6 Mall, VVIP Style Mall, GNB Mall, and Charms 58 High Street.',
    filter: p => p.type === 'commercial'
  },
  {
    slug: 'commercial-property-in-ghaziabad',
    areaName: 'Ghaziabad (Commercial)',
    h1: 'Commercial Property & Shops in Ghaziabad',
    title: 'Commercial Property & Shops in Ghaziabad | Buy & Lease – GharKhojoNa',
    desc: 'Find checked commercial shops, offices, and high-street retail spaces in Ghaziabad & Raj Nagar Extension. Call +91 96250 27172.',
    intro: 'Discover checked commercial shops and office spaces for sale and lease across Raj Nagar Extension and Ghaziabad.',
    filter: p => p.type === 'commercial'
  },
  {
    slug: 'property-in-siddharth-vihar',
    areaName: 'Siddharth Vihar',
    h1: 'Property in Siddharth Vihar, Ghaziabad – Luxury Flats & New Launches',
    title: 'Property in Siddharth Vihar, Ghaziabad (201009) | Flats & New Projects – GharKhojoNa',
    desc: 'Explore checked 2 BHK, 3 BHK & 4 BHK flats and luxury launches in Siddharth Vihar, Ghaziabad along Delhi-Meerut Expressway. Call GharKhojoNa: +91 96250 27172.',
    intro: 'Siddharth Vihar (PIN 201009) sits right on the Delhi-Meerut Expressway (NH-24) adjacent to Indirapuram and Noida Sector 62.',
    filter: p => /siddharth\s*vihar/i.test(`${p.loc} ${p.society} ${p.title}`)
  },
  {
    slug: 'property-in-indirapuram',
    areaName: 'Indirapuram',
    h1: 'Property in Indirapuram, Ghaziabad – Flats, Builder Floors & Shops',
    title: 'Property in Indirapuram, Ghaziabad | Buy, Rent & Luxury Floors – GharKhojoNa',
    desc: 'Find checked residential apartments, luxury builder floors, and commercial spaces in Indirapuram, Ghaziabad near Noida & Delhi. Call +91 96250 27172.',
    intro: 'Indirapuram is Ghaziabad’s established residential hub offering direct access to Noida Electronic City Metro, Vaishali Metro, schools, and malls.',
    filter: p => /indirapuram/i.test(`${p.loc} ${p.society} ${p.title}`)
  },
  {
    slug: 'property-in-crossing-republik',
    areaName: 'Crossing Republik',
    h1: 'Property in Crossing Republik, Ghaziabad – Integrated Township Flats',
    title: 'Property in Crossing Republik, Ghaziabad | Checked Flats – GharKhojoNa',
    desc: 'Buy or rent checked 2 BHK & 3 BHK apartments in Crossing Republik, Ghaziabad on NH-24. Gated township living with schools & markets. Call +91 96250 27172.',
    intro: 'Crossing Republik is one of NCR’s largest integrated residential townships on NH-24 / Delhi-Meerut Expressway, known for family 2 & 3 BHK flats.',
    filter: p => /crossing\s*republi/i.test(`${p.loc} ${p.society} ${p.title}`)
  },
  {
    slug: 'property-in-wave-city',
    areaName: 'Wave City',
    h1: 'Property in Wave City, Ghaziabad – Plots, Villas & Apartments on NH-24',
    title: 'Property in Wave City, Ghaziabad | Plots, Villas & Flats – GharKhojoNa',
    desc: 'Explore checked residential plots, independent floors, villas, and apartments in Wave City, NH-24 Ghaziabad. Call GharKhojoNa: +91 96250 27172.',
    intro: 'Wave City is a smart Hi-Tech integrated township along NH-24 featuring wide green avenues, plotted developments, low-rise luxury floors, villas, and high-rise apartments.',
    filter: p => /wave\s*city/i.test(`${p.loc} ${p.society} ${p.title}`)
  },
  {
    slug: 'property-in-vaishali',
    areaName: 'Vaishali',
    h1: 'Property in Vaishali, Ghaziabad – Flats & Builder Floors Near Metro',
    title: 'Property in Vaishali, Ghaziabad | Flats & Luxury Floors – GharKhojoNa',
    desc: 'Checked apartments and independent builder floors in Vaishali, Ghaziabad with Blue Line Metro connectivity to Delhi and Noida. Call +91 96250 27172.',
    intro: 'Vaishali offers Blue Line Metro connectivity to East Delhi, Connaught Place, and Noida, ideal for families seeking ready-to-move flats and independent builder floors.',
    filter: p => /vaishali/i.test(`${p.loc} ${p.society} ${p.title}`)
  },
  {
    slug: 'property-in-vasundhara',
    areaName: 'Vasundhara',
    h1: 'Property in Vasundhara, Ghaziabad – Flats, Plots & Luxury Floors',
    title: 'Property in Vasundhara, Ghaziabad | Checked Homes & Floors – GharKhojoNa',
    desc: 'Buy or rent checked apartments, independent builder floors, and plots in Vasundhara, Ghaziabad near Hindon Elevated Road & Vaishali Metro. Call +91 96250 27172.',
    intro: 'Vasundhara combines well-planned sectors, parks, and quick access to Hindon Elevated Road and Vaishali Metro—ideal for families looking for independent builder floors and gated societies.',
    filter: p => /vasundhara/i.test(`${p.loc} ${p.society} ${p.title}`)
  }
];

// ── Branded 404.html ─────────────────────────────────────────
function generate404Page() {
  const bodyHtml = `
  <main class="container py-5 text-center">
    <div class="content-card mx-auto" style="max-width:620px;">
      <div class="display-4 fw-bold mb-2" style="color:#c8651b;font-family:'Playfair Display',serif;">Property Moved or Sold</div>
      <h1 class="h4 mb-3">This page or listing is no longer active</h1>
      <p class="text-muted mb-4">We remove sold and rented properties promptly so you never waste time on outdated listings. Browse our live checked inventory or message us on WhatsApp for similar options.</p>
      <div class="d-flex flex-wrap gap-2 justify-content-center">
        <a href="/" class="btn btn-dark fw-semibold px-4">Browse Live Listings</a>
        <a href="/luxe/" class="btn fw-bold px-4" style="background:#12100d;color:#f5c842;border:1px solid #f5c842;">✦ Explore Luxe Villas &amp; Floors</a>
        <a href="https://wa.me/${WA_NUMBER}?text=Hello%20GharKhojoNa%2C%20I%20clicked%20an%20older%20property%20link.%20Please%20share%20current%20available%20options." target="_blank" rel="noopener" class="btn btn-success fw-bold px-4"><i class="bi bi-whatsapp me-1"></i>Ask on WhatsApp</a>
      </div>
    </div>
  </main>`;

  writePage(
    '404.html',
    renderPageShell({
      title: 'Listing Unavailable – Browse Checked Properties | GharKhojoNa Ghaziabad',
      description: 'This property may have been sold or rented. Explore checked residential, luxe, and commercial properties in Raj Nagar Extension & Ghaziabad.',
      canonical: '',
      schemaJson: '',
      bodyHtml,
      noindex: true
    })
  );
}

// ── AI / GEO llms.txt ────────────────────────────────────────
function generateLlmsTxt(societies, propsCount) {
  const resNames = societies.filter(s => s.type === 'residential').map(s => s.name).join(', ');
  const commNames = societies.filter(s => s.type === 'commercial').map(s => s.name).join(', ');

  const txt = `# GharKhojoNa — Hyper-Local Real Estate Advisor in Ghaziabad, India
> Physically checked residential apartments, luxury villas & builder floors (GharKhojoNa Luxe), and commercial retail/office spaces in Raj Nagar Extension, Indirapuram, Siddharth Vihar, Crossing Republik, Wave City, Vaishali, and Vasundhara (Ghaziabad, Uttar Pradesh, India).

## Contact & Business Details
- Website: ${SITE_URL}/
- Phone / WhatsApp: ${PHONE_DISPLAY} (https://wa.me/${WA_NUMBER})
- Email: ${EMAIL_DISPLAY}
- Working Hours: Monday to Sunday, 9:00 AM – 7:00 PM IST
- Facebook: ${FACEBOOK_URL}
- Instagram: ${INSTAGRAM_URL}
- YouTube: ${YOUTUBE_URL}
- Live Checked Listings Indexed: ${propsCount}
- Last Updated: ${TODAY}

## Key Pages
- Main Portal: ${SITE_URL}/
- GharKhojoNa Luxe (Independent Villas & Luxury Builder Floors): ${SITE_URL}/luxe/
- Brokerage & Fees: ${SITE_URL}/#fees
- About GharKhojoNa: ${SITE_URL}/about-us/
- 4-Step Property Verification Process: ${SITE_URL}/verification-process/
- Contact & Free Property Listing: ${SITE_URL}/contact-us/
- Privacy Policy: ${SITE_URL}/privacy-policy/
- Terms & RERA Disclaimer: ${SITE_URL}/terms/

## Locality & Category Hubs
${LANDING_PAGES.map(lp => `- ${lp.h1}: ${SITE_URL}/${lp.slug}/`).join('\n')}

## Residential Societies & New Launches Covered (${societies.filter(s => s.type === 'residential').length})
${resNames}

## Commercial Malls & High-Street Projects Covered (${societies.filter(s => s.type === 'commercial').length})
${commNames}
`;
  writePage('llms.txt', txt);
}

async function main() {
  console.log('Fetching live published properties from Google Sheets...');
  const res = await fetch(`${SHEET_URL}?action=get`);
  if (!res.ok) throw new Error(`Failed to fetch Sheet feed: HTTP ${res.status}`);
  const raw = await res.json();
  const props = (Array.isArray(raw) ? raw : []).map(p => ({
    ...p,
    img: normalizeImgUrl(p.img),
    extraImgs: (typeof p.extraImgs === 'string' ? p.extraImgs.split('|') : (p.extraImgs || []))
      .filter(Boolean)
      .map(normalizeImgUrl)
  }));

  const societies = loadSocietiesCatalog();
  console.log(`Loaded ${props.length} published listings and ${societies.length} societies/commercial projects.`);

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  copyDirSync(path.join(__dirname, 'assets'), path.join(DIST_DIR, 'assets'));
  for (const f of ['team-panel.html', 'readme.txt']) {
    if (fs.existsSync(path.join(__dirname, f))) {
      fs.copyFileSync(path.join(__dirname, f), path.join(DIST_DIR, f));
    }
  }

  const sitemapUrls = [{ loc: `${SITE_URL}/`, priority: '1.0' }];

  // 1. Pre-render dist/index.html (#resGrid, #commGrid, #luxeGrid)
  let indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const resProps = props.filter(p => p.type === 'residential');
  const commProps = props.filter(p => p.type === 'commercial');
  const luxeProps = props.filter(p => p.type === 'luxe' || p.badge === 'luxe');

  const resCardsHtml = resProps.map(p => buildStaticCard(p, '')).join('\n');
  const commCardsHtml = commProps.map(p => buildStaticCard(p, '')).join('\n');
  const luxeCardsHtml = luxeProps.map(p => buildStaticCard(p, '')).join('\n');

  indexHtml = indexHtml.replace(
    /<div class="row g-[0-9]" id="resGrid">\s*(?:<!--[\s\S]*?-->\s*)?<\/div>/,
    `<div class="row g-3" id="resGrid">\n${resCardsHtml}\n</div>`
  );
  indexHtml = indexHtml.replace(
    /<div class="row g-[0-9]" id="commGrid">\s*(?:<!--[\s\S]*?-->\s*)?<\/div>/,
    `<div class="row g-3" id="commGrid">\n${commCardsHtml}\n</div>`
  );
  if (luxeCardsHtml) {
    indexHtml = indexHtml.replace(
      /<div class="row g-[0-9]" id="luxeGrid">\s*(?:<!--[\s\S]*?-->\s*)?<\/div>/,
      `<div class="row g-3" id="luxeGrid">\n${luxeCardsHtml}\n</div>`
    );
  }

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Checked Properties in Raj Nagar Extension & Ghaziabad',
    numberOfItems: props.length,
    itemListElement: props.map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SITE_URL}/property/${propSlug(p)}/`,
      name: cleanText(p.title)
    }))
  };

  const resSocLinks = societies.filter(s => s.type === 'residential');
  const commSocLinks = societies.filter(s => s.type === 'commercial');

  const seoLinksHtml = `
    <div style="border-top:1px solid rgba(255,255,255,.12);margin-top:24px;padding-top:16px;font-size:.76rem;">
      <div style="color:rgba(255,255,255,.9);font-weight:700;margin-bottom:8px;text-transform:uppercase;letter-spacing:.06em;">Popular Searches &amp; Ghaziabad Locality Hubs</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-bottom:14px;">
        <a href="/luxe/" style="color:#f5c842;font-weight:700;text-decoration:none;">✦ GharKhojoNa Luxe (Villas &amp; Luxury Floors)</a>
        ${LANDING_PAGES.map(lp => `<a href="/${lp.slug}/" style="color:rgba(255,255,255,.78);text-decoration:none;">${esc(lp.h1.split('–')[0].trim())}</a>`).join('')}
      </div>
      ${resSocLinks.length ? `
      <div style="color:rgba(255,255,255,.9);font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:.06em;">Residential Societies &amp; New Launches</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px 12px;margin-bottom:14px;">
        ${resSocLinks.map(s => `<a href="/societies/${s.slug}/" style="color:rgba(255,255,255,.7);text-decoration:none;">${esc(s.name)}</a>`).join('')}
      </div>` : ''}
      ${commSocLinks.length ? `
      <div style="color:rgba(255,255,255,.9);font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:.06em;">Commercial Malls &amp; High Street Projects</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px 12px;">
        ${commSocLinks.map(s => `<a href="/commercial/${s.slug}/" style="color:rgba(255,255,255,.7);text-decoration:none;">${esc(s.name)}</a>`).join('')}
      </div>` : ''}
    </div>`;

  indexHtml = indexHtml.replace(
    '</head>',
    `<script type="application/ld+json">${JSON.stringify(itemListSchema)}</script>\n</head>`
  );
  indexHtml = indexHtml.replace('</footer>', `${seoLinksHtml}\n</footer>`);
  writePage('index.html', indexHtml);

  // 2. Generate Dedicated Black & Gold /luxe/ Page
  generateLuxePage(props, sitemapUrls);

  // 3. Generate Trust & E-E-A-T Static Pages
  generateTrustPages(sitemapUrls);

  // 4. Generate All 76 Society & Commercial Project Pages
  generateSocietyPages(societies, props, sitemapUrls);

  // 5. Generate Individual Property Pages (/property/<slug>/)
  for (const p of props) {
    const slug = propSlug(p);
    const canonical = `${SITE_URL}/property/${slug}/`;
    const mainImg = p.img || `${SITE_URL}/assets/Rajnagar_extension.jpeg`;
    const waText = encodeURIComponent(
      `Hello GharKhojoNa, I am interested in:\n${cleanText(p.title)}${p.society ? ' (' + cleanText(p.society) + ')' : ''}\nPrice: ${p.price}\nLocation: ${cleanText(p.loc)}\nProperty ID: ${p.id}\nLink: ${canonical}`
    );

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: cleanText(p.title),
      description: cleanText(p.desc || `${p.title} available in ${p.loc || 'Raj Nagar Extension, Ghaziabad'}.`),
      url: canonical,
      image: [mainImg, ...(p.extraImgs || [])].filter(Boolean),
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
        url: canonical
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: cleanText(p.society || 'Raj Nagar Extension'),
        addressRegion: 'Ghaziabad, Uttar Pradesh',
        addressCountry: 'IN'
      }
    };

    const bodyHtml = `
    <main class="container py-4">
      <nav aria-label="breadcrumb" class="mb-3" style="font-size:.84rem;">
        <a href="/" class="text-decoration-none text-muted">Home</a> /
        <a href="${p.type === 'luxe' ? '/luxe/' : '/property-in-rajnagar-extension/'}" class="text-decoration-none text-muted">${p.type === 'luxe' ? 'GharKhojoNa Luxe' : 'Raj Nagar Extension'}</a> /
        <span class="text-dark fw-semibold">${esc(p.title)}</span>
      </nav>
      <div class="row g-4">
        <div class="col-lg-7">
          <img src="${esc(mainImg)}" alt="${esc(p.title)} in ${esc(p.loc || 'Raj Nagar Extension, Ghaziabad')}" class="w-100 rounded-4 shadow-sm" style="max-height:430px;object-fit:cover;" onerror="this.src='/assets/Rajnagar_extension.jpeg'">
          ${(p.extraImgs || []).length ? `<div class="d-flex gap-2 flex-wrap mt-3">${p.extraImgs.map(u => `<img src="${esc(u)}" alt="${esc(p.title)}" class="rounded-3" style="width:110px;height:80px;object-fit:cover;border:1px solid #e8e0d6;" onerror="this.style.display='none'">`).join('')}</div>` : ''}
        </div>
        <div class="col-lg-5">
          <div class="bg-white p-4 rounded-4 border">
            <span class="badge ${p.type === 'luxe' ? 'bg-dark text-warning' : 'bg-warning text-dark'} mb-2">${p.type === 'luxe' ? '✦ Luxe Exclusive' : (p.cat === 'rent' ? 'For Rent' : p.cat === 'new' ? 'New Launch' : 'For Sale')}</span>
            <h1 class="h3 mb-2">${esc(p.title)}</h1>
            <div class="h4 fw-bold mb-3" style="color:#c8651b;">${esc(p.price)}</div>
            <p class="text-muted mb-3"><i class="bi bi-geo-alt-fill text-danger me-1"></i>${esc(p.loc || 'Raj Nagar Extension, Ghaziabad')}</p>
            <ul class="list-unstyled small mb-3">
              ${p.society ? `<li class="mb-1"><strong>Society / Project:</strong> ${esc(p.society)}</li>` : ''}
              ${p.bhk ? `<li class="mb-1"><strong>Configuration:</strong> ${esc(p.bhk)}</li>` : ''}
              ${p.area ? `<li class="mb-1"><strong>Area:</strong> ${esc(p.area)} sq.ft</li>` : ''}
              ${p.floor ? `<li class="mb-1"><strong>Floor:</strong> ${esc(p.floor)}</li>` : ''}
              ${p.furnishing ? `<li class="mb-1"><strong>Furnishing:</strong> ${esc(p.furnishing)}</li>` : ''}
              ${p.availableFrom ? `<li class="mb-1"><strong>Available From:</strong> ${esc(p.availableFrom)}</li>` : ''}
            </ul>
            ${p.desc ? `<p class="small text-muted">${esc(p.desc)}</p>` : ''}
            <div class="d-grid gap-2 mt-4">
              <a href="https://wa.me/${WA_NUMBER}?text=${waText}" target="_blank" rel="noopener" class="btn btn-success btn-lg fw-bold"><i class="bi bi-whatsapp me-2"></i>WhatsApp About This Property</a>
              <a href="tel:+${WA_NUMBER}" class="btn btn-dark fw-semibold"><i class="bi bi-telephone-fill me-2"></i>Call ${PHONE_DISPLAY}</a>
            </div>
          </div>
        </div>
      </div>
    </main>`;

    writePage(
      `property/${slug}/index.html`,
      renderPageShell({
        title: `${cleanText(p.title)} – ${p.price} | GharKhojoNa Ghaziabad`,
        description: `${cleanText(p.title)} (${p.price}) in ${cleanText(p.loc || 'Raj Nagar Extension, Ghaziabad')}. ${p.bhk || ''} ${p.area ? p.area + ' sq.ft' : ''}. Checked listing by GharKhojoNa. Call ${PHONE_DISPLAY}.`,
        canonical,
        ogImage: mainImg,
        schemaJson: JSON.stringify(schema),
        bodyHtml,
        societyCtx: p.society || ''
      })
    );
    sitemapUrls.push({ loc: canonical, priority: '0.8' });
  }

  // 6. Generate 14 High-Intent Keyword & Locality Hub Pages (STRICT FILTERING — NO WRONG-AREA FALLBACK)
  for (const lp of LANDING_PAGES) {
    const matched = props.filter(lp.filter);
    const canonical = `${SITE_URL}/${lp.slug}/`;
    const areaLabel = lp.areaName || lp.h1.split('–')[0].trim();
    const waWaitlistText = encodeURIComponent(
      `Hello GharKhojoNa, please alert me when a checked property is available in ${areaLabel}. My BHK & budget:`
    );
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: lp.h1,
      description: lp.desc,
      url: canonical
    };

    const listingSectionHtml = matched.length > 0
      ? `<div class="mb-3 fw-semibold">Showing ${matched.length} checked listing${matched.length === 1 ? '' : 's'} in ${esc(areaLabel)}</div>
         <div class="row g-3">${matched.map(p => buildStaticCard(p, '')).join('\n')}</div>`
      : `<div class="content-card text-center py-5">
           <span class="badge bg-warning text-dark mb-2">Live Stock Alert</span>
           <h2 class="h3 mb-2">No checked home live in ${esc(areaLabel)} today</h2>
           <p class="text-muted mx-auto mb-4" style="max-width:580px;">We never show properties from another area as local stock. WhatsApp your BHK + budget and we will alert you the moment a checked home opens in <strong>${esc(areaLabel)}</strong>.</p>
           <div class="d-flex flex-wrap gap-2 justify-content-center mb-4">
             <a href="https://wa.me/${WA_NUMBER}?text=${waWaitlistText}" target="_blank" rel="noopener" class="btn btn-success fw-bold px-4"><i class="bi bi-whatsapp me-2"></i>WhatsApp ${esc(areaLabel)} Waitlist</a>
             <a href="/property-in-rajnagar-extension/" class="btn btn-outline-dark fw-semibold px-4">Browse Live Raj Nagar Extension Homes</a>
           </div>
           <form action="${FORMSPREE_URL}" method="POST" class="mx-auto text-start p-3 rounded-3" style="max-width:540px;background:#faf8f5;border:1px solid #e8e0d6;">
             <input type="hidden" name="_subject" value="Locality Waitlist Alert – ${esc(areaLabel)}">
             <input type="hidden" name="locality_waitlist" value="${esc(areaLabel)}">
             <div class="small fw-bold mb-2">Or get an SMS / WhatsApp alert when stock arrives:</div>
             <div class="row g-2">
               <div class="col-md-6"><input type="tel" name="phone" class="form-control form-control-sm" placeholder="WhatsApp Number *" required></div>
               <div class="col-md-6"><input type="text" name="requirement" class="form-control form-control-sm" placeholder="BHK + Budget (e.g. 2 BHK, ₹20k/mo) *" required></div>
               <div class="col-12"><button type="submit" class="btn btn-sm fw-bold text-white w-100" style="background:#c8651b;">Join ${esc(areaLabel)} Waitlist</button></div>
             </div>
           </form>
         </div>`;

    const bodyHtml = `
    <main class="container py-5">
      <nav aria-label="breadcrumb" class="mb-3 small"><a href="/" class="text-decoration-none text-muted">Home</a> / <span class="text-dark fw-semibold">${esc(areaLabel)}</span></nav>
      <h1 class="mb-3">${esc(lp.h1)}</h1>
      <p class="text-muted mb-4" style="max-width:780px;">${esc(lp.intro)}</p>
      ${listingSectionHtml}
      <div class="bg-white border rounded-4 p-4 mt-5">
        <h2 class="h4 mb-2">Own a property in ${esc(areaLabel)}?</h2>
        <p class="text-muted mb-3">List it FREE on GharKhojoNa — we connect you with checked tenants and genuine buyers with clear written brokerage terms.</p>
        <div class="d-flex flex-wrap gap-2">
          <a href="/#contact" class="btn fw-bold text-white" style="background:#c8651b;">+ List Your Property Free</a>
          <a href="/#fees" class="btn btn-outline-secondary fw-semibold">View Brokerage &amp; Fees</a>
        </div>
      </div>
    </main>`;

    writePage(
      `${lp.slug}/index.html`,
      renderPageShell({
        title: lp.title,
        description: lp.desc,
        canonical,
        schemaJson: JSON.stringify(schema),
        bodyHtml
      })
    );
    sitemapUrls.push({ loc: canonical, priority: matched.length > 0 ? '0.9' : '0.75' });
  }

  // 7. Generate 404.html, llms.txt, sitemap.xml & robots.txt
  generate404Page();
  generateLlmsTxt(societies, props.length);

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${TODAY}</lastmod><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>`;
  writePage('sitemap.xml', sitemapXml);

  const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /team-panel.html\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  writePage('robots.txt', robotsTxt);

  console.log(`SEO & GEO build complete: ${sitemapUrls.length} crawlable URLs + /luxe/ + 404.html + llms.txt generated in /dist.`);
}

main().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});