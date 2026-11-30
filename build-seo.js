/**
 * GharKhojoNa — Static SEO Build Script (Zero Dependencies)
 * - Keeps index.html, team-panel.html, and assets/ untouched in source
 * - Pre-renders live Google Sheet listings into dist/index.html for Googlebot
 * - Generates individual /property/<slug>/ pages with RealEstateListing Schema
 * - Generates high-intent Ghaziabad & Rajnagar Extension landing pages
 * - Generates a full sitemap.xml and robots.txt
 */

const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://www.gharkhojona.com';
const SHEET_URL = 'https://script.google.com/macros/s/AKfycbwPvCqOIFuDRVuqLPSUGkht2SeK9sbfTAJBTNjsAup4G-Q2rlo-BS3NGd6wQ5fgHMvR/exec';
const PHONE_DISPLAY = '+91 96250 27172';
const WA_NUMBER = '919625027172';
const DIST_DIR = path.join(__dirname, 'dist');
const TODAY = new Date().toISOString().split('T')[0];

// ── Helpers ──────────────────────────────────────────────────
function esc(v) {
  return String(v == null ? '' : v)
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

// ── Static Card HTML (matches index.html buildCardHTML) ──────
function buildStaticCard(p, urlPrefix = '') {
  const badgeMap = {
    buy: ['badge-buy', 'For Sale'],
    rent: ['badge-rent', 'For Rent'],
    new: ['badge-sell', 'New Launch'],
    hot: ['badge-new', 'Hot'],
    comm: ['badge-comm', 'Commercial'],
    sell: ['badge-sell', 'New Launch']
  };
  const [badgeCls, badgeLabel] = badgeMap[p.badge] || badgeMap[p.cat] || badgeMap.buy;
  const isRes = p.type === 'residential';
  const catCls = isRes ? 'cat-residential' : 'cat-commercial';
  const catIcon = isRes ? 'house-fill' : 'building';
  const catLbl = isRes ? 'Residential' : 'Commercial';
  const mainSrc = normalizeImgUrl(p.img) || `${SITE_URL}/assets/Rajnagar_extension.jpeg`;
  const detailUrl = `${urlPrefix}/property/${propSlug(p)}/`;
  const waText = encodeURIComponent(
    `Hello GharKhojoNa, I am interested in this property:\n${p.title}${p.society ? ' (' + p.society + ')' : ''}\nPrice: ${p.price}\nLocation: ${p.loc}\nProperty ID: ${p.id}\nPlease share more details.`
  );

  return `
  <div class="col-6 col-lg-4" data-type="${esc(p.type)}" data-cat="${esc(p.cat)}" data-badge="${esc(p.badge || '')}" data-propid="${esc(p.id)}" data-society="${esc(p.society || '')}">
    <div class="prop-card">
      <a href="${detailUrl}" class="prop-img-wrap d-block text-decoration-none">
        <img class="main-media" loading="lazy" decoding="async" src="${esc(mainSrc)}" alt="${esc(p.title)} in ${esc(p.loc || 'Rajnagar Extension, Ghaziabad')}">
        <span class="prop-badge ${badgeCls}">${badgeLabel}</span>
        <span class="prop-cat-tag ${catCls}"><i class="bi bi-${catIcon} me-1"></i>${catLbl}</span>
      </a>
      <div class="prop-body">
        <div class="prop-price">${esc(p.price)}</div>
        <h3 class="prop-title"><a href="${detailUrl}" style="color:inherit;text-decoration:none">${esc(p.title)}</a></h3>
        <div class="prop-soc">${p.society ? `<span style="display:inline-block;background:rgba(200,101,27,.1);color:#c8651b;font-size:.67rem;font-weight:700;padding:2px 8px;border-radius:20px;">${esc(p.society)}</span>` : ''}</div>
        <div class="prop-location"><i class="bi bi-geo-alt-fill"></i> ${esc(p.loc)}</div>
        ${p.desc ? `<div class="prop-desc">${esc(p.desc)}</div>` : ''}
      </div>
      <div class="prop-footer">
        ${p.bhk ? `<span><i class="bi bi-door-open"></i> ${esc(p.bhk)}</span>` : ''}
        ${p.area ? `<span><i class="bi bi-arrows-fullscreen"></i> ${esc(p.area)} sq.ft</span>` : ''}
        ${p.floor ? `<span><i class="bi bi-layers"></i> ${esc(p.floor)}</span>` : ''}
      </div>
      <a class="prop-wa" href="https://wa.me/${WA_NUMBER}?text=${waText}" target="_blank" rel="noopener"><i class="bi bi-whatsapp"></i> <span class="wa-long">WhatsApp about this property</span><span class="wa-short">WhatsApp</span></a>
    </div>
  </div>`;
}

// ── Shared Shell for SEO Landing & Property Pages ────────────
function renderPageShell({ title, description, canonical, ogImage, schemaJson, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}"/>
  <link rel="canonical" href="${esc(canonical)}"/>
  <meta property="og:type" content="website"/>
  <meta property="og:title" content="${esc(title)}"/>
  <meta property="og:description" content="${esc(description)}"/>
  <meta property="og:url" content="${esc(canonical)}"/>
  <meta property="og:image" content="${esc(ogImage || SITE_URL + '/assets/Rajnagar_extension.jpeg')}"/>
  <meta property="og:locale" content="en_IN"/>
  <meta property="og:site_name" content="GharKhojoNa"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="${esc(title)}"/>
  <meta name="twitter:description" content="${esc(description)}"/>
  <meta name="twitter:image" content="${esc(ogImage || SITE_URL + '/assets/Rajnagar_extension.jpeg')}"/>
  <meta name="geo.region" content="IN-UP"/>
  <meta name="geo.placename" content="Rajnagar Extension, Ghaziabad, Uttar Pradesh, India"/>
  <script type="application/ld+json">${schemaJson}</script>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"/>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet"/>
  <style>
    :root{--primary:#c8651b;--primary-dark:#a04e10;--dark:#181410;--surface:#faf8f5;--border:#e8e0d6;--text-muted:#7a6f65;}
    body{font-family:'DM Sans',sans-serif;background:var(--surface);color:var(--dark);margin:0;}
    .navbar{background:#fff;border-bottom:1px solid var(--border);padding:12px 0;}
    .logo-main{font-family:'Playfair Display',serif;font-size:1.45rem;color:var(--primary);text-decoration:none;font-weight:700;}
    h1,h2,h3{font-family:'Playfair Display',serif;}
    .prop-card{background:#fff;border-radius:14px;overflow:hidden;border:1px solid var(--border);height:100%;display:flex;flex-direction:column;box-shadow:0 4px 18px rgba(0,0,0,.06);}
    .prop-img-wrap{position:relative;height:200px;overflow:hidden;}
    .prop-img-wrap img{width:100%;height:100%;object-fit:cover;}
    .prop-badge{position:absolute;top:10px;left:10px;padding:4px 11px;border-radius:20px;font-size:.72rem;font-weight:700;}
    .badge-rent{background:#1d6fa4;color:#fff;}.badge-buy{background:#2a8a4a;color:#fff;}.badge-sell{background:var(--primary);color:#fff;}.badge-new{background:#f5c842;color:#181410;}.badge-comm{background:#6b4fa0;color:#fff;}
    .prop-cat-tag{position:absolute;bottom:10px;left:10px;padding:3px 10px;border-radius:6px;font-size:.7rem;font-weight:700;}
    .cat-residential{background:rgba(42,138,74,.88);color:#fff;}.cat-commercial{background:rgba(107,79,160,.88);color:#fff;}
    .prop-body{padding:14px 16px 10px;flex:1;}
    .prop-price{font-family:'Playfair Display',serif;font-size:1.25rem;color:var(--primary);font-weight:700;}
    .prop-title{font-family:'DM Sans',sans-serif;font-size:.96rem;font-weight:700;margin-top:4px;line-height:1.35;}
    .prop-location{font-size:.82rem;color:var(--text-muted);margin-top:5px;}
    .prop-location i,.prop-footer i{color:var(--primary);}
    .prop-desc{font-size:.82rem;color:var(--text-muted);margin-top:6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
    .prop-footer{display:flex;gap:12px;padding:10px 16px;border-top:1px solid var(--border);background:#fdfaf7;font-size:.78rem;color:var(--text-muted);flex-wrap:wrap;}
    .prop-wa{display:flex;align-items:center;justify-content:center;gap:8px;margin:10px 14px 14px;padding:10px;background:#25D366;color:#fff!important;font-weight:700;font-size:.85rem;text-decoration:none;border-radius:10px;}
    .wa-short{display:none;}
    @media(max-width:767px){.prop-img-wrap{height:130px;}.wa-long{display:none;}.wa-short{display:inline;}}
  </style>
</head>
<body>
  <nav class="navbar sticky-top">
    <div class="container d-flex justify-content-between align-items-center">
      <a class="logo-main" href="/"><i class="bi bi-house-heart-fill me-1"></i>GharKhojoNa</a>
      <div class="d-flex gap-2">
        <a href="tel:+${WA_NUMBER}" class="btn btn-sm btn-dark fw-semibold"><i class="bi bi-telephone-fill me-1"></i>${PHONE_DISPLAY}</a>
        <a href="https://wa.me/${WA_NUMBER}?text=Hello%20GharKhojoNa%2C%20I%20am%20looking%20for%20property%20in%20Rajnagar%20Extension%2C%20Ghaziabad." target="_blank" rel="noopener" class="btn btn-sm btn-success fw-semibold"><i class="bi bi-whatsapp me-1"></i>WhatsApp</a>
      </div>
    </div>
  </nav>
  ${bodyHtml}
  <footer class="py-4 mt-5" style="background:#181410;color:rgba(255,255,255,.78);">
    <div class="container d-flex flex-wrap justify-content-between align-items-center gap-2">
      <div><strong>GharKhojoNa</strong> — Verified Real Estate Agency in Rajnagar Extension &amp; Ghaziabad</div>
      <div><a href="/" class="text-warning text-decoration-none me-3">All Properties</a><a href="tel:+${WA_NUMBER}" class="text-white text-decoration-none">${PHONE_DISPLAY}</a></div>
    </div>
  </footer>
</body>
</html>`;
}

// ── High-Intent Local SEO Landing Pages ──────────────────────
const LANDING_PAGES = [
  {
    slug: 'property-in-rajnagar-extension',
    h1: 'Property in Rajnagar Extension, Ghaziabad – Flats & Shops for Buy & Rent',
    title: 'Property in Rajnagar Extension, Ghaziabad | Verified Flats & Shops – GharKhojoNa',
    desc: 'Browse verified 2 BHK, 3 BHK flats and commercial shops for rent or sale in Rajnagar Extension, Ghaziabad. Direct local real estate experts. Call +91 96250 27172.',
    intro: 'GharKhojoNa is your dedicated local real estate agency in Rajnagar Extension, Ghaziabad. Explore physically verified residential apartments across top societies like KW Srishti, Ajnara Integrity, VVIP Addresses, SG Grand, and River Heights, as well as retail shops in KW Delhi 6 Mall and VVIP Style Mall.',
    filter: () => true
  },
  {
    slug: 'property-in-ghaziabad',
    h1: 'Property in Ghaziabad – Buy, Sell & Rent Verified Flats & Commercial Shops',
    title: 'Property in Ghaziabad | Trusted Real Estate Agency – GharKhojoNa',
    desc: 'Find verified flats, apartments, and commercial shops for sale or rent in Ghaziabad (Rajnagar Extension, Indirapuram, Siddharth Vihar). Call GharKhojoNa at +91 96250 27172.',
    intro: 'Looking for a trusted real estate agency in Ghaziabad? GharKhojoNa offers verified residential flats and high-footfall commercial shops across Rajnagar Extension and major Ghaziabad localities with transparent pricing and quick site visits.',
    filter: () => true
  },
  {
    slug: 'flat-for-rent-in-rajnagar-extension',
    h1: 'Flats for Rent in Rajnagar Extension, Ghaziabad',
    title: 'Flat for Rent in Rajnagar Extension, Ghaziabad | 2 BHK & 3 BHK – GharKhojoNa',
    desc: 'Verified 1 BHK, 2 BHK & 3 BHK flats on rent in Rajnagar Extension, Ghaziabad. Gated societies, ready-to-move homes, quick site visits. Call +91 96250 27172.',
    intro: 'Explore ready-to-move flats on rent in Rajnagar Extension, Ghaziabad with family-friendly gated societies, 24x7 security, power backup, and proximity to NH-58 and Delhi-Meerut Expressway.',
    filter: p => p.type === 'residential' && p.cat === 'rent'
  },
  {
    slug: '2-bhk-flat-for-rent-in-rajnagar-extension',
    h1: '2 BHK Flat on Rent in Rajnagar Extension, Ghaziabad',
    title: '2 BHK Flat on Rent in Rajnagar Extension, Ghaziabad | GharKhojoNa',
    desc: 'Find verified 2 BHK flats for rent in Rajnagar Extension, Ghaziabad (KW Srishti, Ajnara Integrity, SG Grand, River Heights). Book a free site visit: +91 96250 27172.',
    intro: 'Searching for a 2 BHK flat on rent in Rajnagar Extension? Compare verified semi-furnished and furnished 2 BHK apartments in top gated societies with transparent rent and zero fake listings.',
    filter: p => p.type === 'residential' && p.cat === 'rent' && /2\s*bhk/i.test(`${p.bhk} ${p.title}`)
  },
  {
    slug: '3-bhk-flat-for-rent-in-rajnagar-extension',
    h1: '3 BHK Flat on Rent in Rajnagar Extension, Ghaziabad',
    title: '3 BHK Flat on Rent in Rajnagar Extension, Ghaziabad | GharKhojoNa',
    desc: 'Spacious verified 3 BHK flats for rent in Rajnagar Extension, Ghaziabad. Ideal for families in VVIP Addresses, Ajnara Integrity, and KW Srishti. Call +91 96250 27172.',
    intro: 'Browse verified 3 BHK flats for rent in Rajnagar Extension, Ghaziabad with spacious balconies, club access, and covered parking in top residential societies.',
    filter: p => p.type === 'residential' && p.cat === 'rent' && /3\s*bhk/i.test(`${p.bhk} ${p.title}`)
  },
  {
    slug: 'flat-for-sale-in-rajnagar-extension',
    h1: 'Flats for Sale in Rajnagar Extension, Ghaziabad',
    title: 'Flat for Sale in Rajnagar Extension, Ghaziabad | 2 BHK & 3 BHK – GharKhojoNa',
    desc: 'Buy verified 2 BHK & 3 BHK flats in Rajnagar Extension, Ghaziabad. Resale and new launch apartments with registry & home loan assistance. Call +91 96250 27172.',
    intro: 'Buy your dream flat in Rajnagar Extension, Ghaziabad. GharKhojoNa lists physically verified resale and new launch apartments with complete registry and loan support.',
    filter: p => p.type === 'residential' && (p.cat === 'buy' || p.cat === 'new')
  },
  {
    slug: 'shop-in-rajnagar-extension',
    h1: 'Shop in Rajnagar Extension, Ghaziabad – Buy & Rent Commercial Shops',
    title: 'Shop in Rajnagar Extension, Ghaziabad | Buy & Rent Commercial Space – GharKhojoNa',
    desc: 'Verified retail shops, showrooms & commercial spaces for rent or sale in Rajnagar Extension, Ghaziabad (KW Delhi 6, VVIP Style Mall, Charms 58). Call +91 96250 27172.',
    intro: 'Looking for a shop in Rajnagar Extension for rent or investment? Explore high-footfall retail shops, food court spaces, and office units in KW Delhi 6 Mall, VVIP Style Mall, GNB Mall, and Charms 58 High Street.',
    filter: p => p.type === 'commercial'
  },
  {
    slug: 'commercial-property-in-ghaziabad',
    h1: 'Commercial Property & Shops in Ghaziabad',
    title: 'Commercial Property & Shops in Ghaziabad | Buy & Lease – GharKhojoNa',
    desc: 'Find verified commercial shops, offices, and high-street retail spaces in Ghaziabad & Rajnagar Extension. High rental yield options. Call +91 96250 27172.',
    intro: 'Discover verified commercial shops and office spaces for sale and lease across Rajnagar Extension and Ghaziabad.',
    filter: p => p.type === 'commercial'
  }
];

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

  console.log(`Loaded ${props.length} published listings.`);

  // Clean & prepare dist/
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // Copy static files & assets untouched
  copyDirSync(path.join(__dirname, 'assets'), path.join(DIST_DIR, 'assets'));
  for (const f of ['team-panel.html', 'readme.txt']) {
    if (fs.existsSync(path.join(__dirname, f))) {
      fs.copyFileSync(path.join(__dirname, f), path.join(DIST_DIR, f));
    }
  }

  const sitemapUrls = [{ loc: `${SITE_URL}/`, priority: '1.0' }];

  // 1. Pre-render dist/index.html WITHOUT changing any existing design/JS
  let indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const resProps = props.filter(p => p.type === 'residential');
  const commProps = props.filter(p => p.type === 'commercial');

  indexHtml = indexHtml.replace(
    '<!-- Properties rendered by JS admin system -->',
    resProps.map(p => buildStaticCard(p, '')).join('\n')
  );
  indexHtml = indexHtml.replace(
    '<!-- Commercial properties rendered by JS admin system -->',
    commProps.map(p => buildStaticCard(p, '')).join('\n')
  );

  // Add ItemList JSON-LD for all live properties in <head>
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Verified Properties in Rajnagar Extension & Ghaziabad',
    numberOfItems: props.length,
    itemListElement: props.map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SITE_URL}/property/${propSlug(p)}/`,
      name: p.title
    }))
  };

  // Add a compact, crawlable SEO directory strip right before </footer> so Googlebot discovers every landing page
  const seoLinksHtml = `
    <div style="border-top:1px solid rgba(255,255,255,.12);margin-top:24px;padding-top:16px;font-size:.78rem;">
      <div style="color:rgba(255,255,255,.9);font-weight:700;margin-bottom:8px;text-transform:uppercase;letter-spacing:.06em;">Popular Searches in Ghaziabad &amp; Rajnagar Extension</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px 16px;">
        ${LANDING_PAGES.map(lp => `<a href="/${lp.slug}/" style="color:rgba(255,255,255,.78);text-decoration:none;">${esc(lp.h1.split('–')[0].trim())}</a>`).join('')}
      </div>
    </div>`;

  indexHtml = indexHtml.replace(
    '</head>',
    `<script type="application/ld+json">${JSON.stringify(itemListSchema)}</script>\n</head>`
  );
  indexHtml = indexHtml.replace('</footer>', `${seoLinksHtml}\n</footer>`);
  writePage('index.html', indexHtml);

  // 2. Generate Individual Property Pages (/property/<slug>/)
  for (const p of props) {
    const slug = propSlug(p);
    const canonical = `${SITE_URL}/property/${slug}/`;
    const mainImg = p.img || `${SITE_URL}/assets/Rajnagar_extension.jpeg`;
    const waText = encodeURIComponent(
      `Hello GharKhojoNa, I am interested in:\n${p.title}${p.society ? ' (' + p.society + ')' : ''}\nPrice: ${p.price}\nLocation: ${p.loc}\nProperty ID: ${p.id}\nLink: ${canonical}`
    );

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: p.title,
      description: p.desc || `${p.title} available in ${p.loc || 'Rajnagar Extension, Ghaziabad'}.`,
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
        addressLocality: p.society || 'Rajnagar Extension',
        addressRegion: 'Ghaziabad, Uttar Pradesh',
        addressCountry: 'IN'
      }
    };

    const bodyHtml = `
    <main class="container py-4">
      <nav aria-label="breadcrumb" class="mb-3" style="font-size:.84rem;">
        <a href="/" class="text-decoration-none text-muted">Home</a> /
        <a href="/property-in-rajnagar-extension/" class="text-decoration-none text-muted">Rajnagar Extension</a> /
        <span class="text-dark fw-semibold">${esc(p.title)}</span>
      </nav>
      <div class="row g-4">
        <div class="col-lg-7">
          <img src="${esc(mainImg)}" alt="${esc(p.title)} in ${esc(p.loc || 'Rajnagar Extension, Ghaziabad')}" class="w-100 rounded-4 shadow-sm" style="max-height:430px;object-fit:cover;">
          ${(p.extraImgs || []).length ? `<div class="d-flex gap-2 flex-wrap mt-3">${p.extraImgs.map(u => `<img src="${esc(u)}" alt="${esc(p.title)}" class="rounded-3" style="width:110px;height:80px;object-fit:cover;border:1px solid #e8e0d6;">`).join('')}</div>` : ''}
        </div>
        <div class="col-lg-5">
          <div class="bg-white p-4 rounded-4 border">
            <span class="badge bg-warning text-dark mb-2">${p.cat === 'rent' ? 'For Rent' : p.cat === 'new' ? 'New Launch' : 'For Sale'}</span>
            <h1 class="h3 mb-2">${esc(p.title)}</h1>
            <div class="h4 fw-bold mb-3" style="color:#c8651b;">${esc(p.price)}</div>
            <p class="text-muted mb-3"><i class="bi bi-geo-alt-fill text-danger me-1"></i>${esc(p.loc || 'Rajnagar Extension, Ghaziabad')}</p>
            <ul class="list-unstyled small mb-3">
              ${p.society ? `<li class="mb-1"><strong>Society / Project:</strong> ${esc(p.society)}</li>` : ''}
              ${p.bhk ? `<li class="mb-1"><strong>Configuration:</strong> ${esc(p.bhk)}</li>` : ''}
              ${p.area ? `<li class="mb-1"><strong>Area:</strong> ${esc(p.area)} sq.ft</li>` : ''}
              ${p.floor ? `<li class="mb-1"><strong>Floor:</strong> ${esc(p.floor)}</li>` : ''}
              ${p.furnishing ? `<li class="mb-1"><strong>Furnishing:</strong> ${esc(p.furnishing)}</li>` : ''}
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
        title: `${p.title} – ${p.price} | GharKhojoNa Ghaziabad`,
        description: `${p.title} (${p.price}) in ${p.loc || 'Rajnagar Extension, Ghaziabad'}. ${p.bhk || ''} ${p.area ? p.area + ' sq.ft' : ''}. Verified listing by GharKhojoNa. Call ${PHONE_DISPLAY}.`,
        canonical,
        ogImage: mainImg,
        schemaJson: JSON.stringify(schema),
        bodyHtml
      })
    );
    sitemapUrls.push({ loc: canonical, priority: '0.8' });
  }

  // 3. Generate High-Intent Keyword Landing Pages
  for (const lp of LANDING_PAGES) {
    const matched = props.filter(lp.filter);
    const displayProps = matched.length > 0 ? matched : props;
    const canonical = `${SITE_URL}/${lp.slug}/`;
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: lp.h1,
      description: lp.desc,
      url: canonical
    };

    const bodyHtml = `
    <main class="container py-5">
      <h1 class="mb-3">${esc(lp.h1)}</h1>
      <p class="text-muted mb-4" style="max-width:780px;">${esc(lp.intro)}</p>
      <div class="mb-3 fw-semibold">${matched.length > 0 ? `Showing ${matched.length} verified listing(s)` : 'Explore our latest verified listings in Rajnagar Extension & Ghaziabad'}</div>
      <div class="row g-4">
        ${displayProps.map(p => buildStaticCard(p, '')).join('\n')}
      </div>
      <div class="bg-white border rounded-4 p-4 mt-5">
        <h2 class="h4 mb-2">Need help finding the right property in Rajnagar Extension or Ghaziabad?</h2>
        <p class="text-muted mb-3">Our local team has off-market flats and commercial shops added daily. Tell us your budget and requirement on WhatsApp.</p>
        <a href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('Hello GharKhojoNa, I am looking for: ' + lp.h1)}" target="_blank" rel="noopener" class="btn btn-success fw-bold"><i class="bi bi-whatsapp me-2"></i>Get Instant Options on WhatsApp</a>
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
    sitemapUrls.push({ loc: canonical, priority: '0.9' });
  }

  // 4. Generate sitemap.xml & robots.txt
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${TODAY}</lastmod><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>`;
  writePage('sitemap.xml', sitemapXml);

  const robotsTxt = `User-agent: *\nAllow: /\nDisallow: /team-panel.html\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  writePage('robots.txt', robotsTxt);

  console.log(`SEO build complete: ${sitemapUrls.length} crawlable URLs generated in /dist.`);
}

main().catch(err => {
  console.error('Build failed:', err);
  process.exit(1);
});