const SHEET_API_URL = "https://script.google.com/macros/s/AKfycbwPvCqOIFuDRVuqLPSUGkht2SeK9sbfTAJBTNjsAup4G-Q2rlo-BS3NGd6wQ5fgHMvR/exec";
const FALLBACK_IMAGE = "https://www.gharkhojona.com/assets/Rajnagar_extension.jpeg";

function escapeAttr(val) {
  return String(val || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function toDirectImageUrl(rawUrl) {
  if (!rawUrl) return FALLBACK_IMAGE;
  const trimmed = String(rawUrl).trim();
  const m1 = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  const m2 = trimmed.match(/drive\.google\.com\/open\?.*?id=([a-zA-Z0-9_-]+)/);
  const m3 = trimmed.match(/drive\.google\.com\/uc[^?]*\?.*?id=([a-zA-Z0-9_-]+)/);
  const m4 = trimmed.match(/drive\.google\.com\/thumbnail\?.*?id=([a-zA-Z0-9_-]+)/);
  const driveId = (m1 && m1[1]) || (m2 && m2[1]) || (m3 && m3[1]) || (m4 && m4[1]);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1200`;
  }
  return trimmed.startsWith("http") ? trimmed : FALLBACK_IMAGE;
}

export default async (request, context) => {
  const url = new URL(request.url);
  const propId = url.searchParams.get("p");

  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!propId || !contentType.includes("text/html")) {
    return response;
  }

  let html = await response.text();

  try {
    const res = await fetch(`${SHEET_API_URL}?action=get`, { cf: { cacheTtl: 300 } });
    const list = await res.json();
    if (Array.isArray(list)) {
      const prop = list.find((item) => String(item.id) === String(propId));
      if (prop) {
        const title = prop.title
          ? `${prop.title}${prop.price ? " – " + prop.price : ""} | GharKhojoNa`
          : "Property Listing | GharKhojoNa";
        const descParts = [
          prop.society || prop.loc || "",
          prop.bhk || "",
          prop.area ? `${prop.area} sq.ft` : "",
          prop.desc || ""
        ].filter(Boolean);
        const description = descParts.join(" · ") || "Verified property listing in Ghaziabad on GharKhojoNa.";
        const ogImage = toDirectImageUrl(prop.img);
        const pageUrl = escapeAttr(url.toString());

        const safeTitle = escapeAttr(title);
        const safeDesc = escapeAttr(description);
        const safeImg = escapeAttr(ogImage);

        html = html
          .replace(/<title>.*?<\/title>/i, `<title>${safeTitle}</title>`)
          .replace(/<meta\s+property=["']og:title["'][^>]*>/i, `<meta property="og:title" content="${safeTitle}"/>`)
          .replace(/<meta\s+property=["']og:description["'][^>]*>/i, `<meta property="og:description" content="${safeDesc}"/>`)
          .replace(/<meta\s+property=["']og:image["'][^>]*>/i, `<meta property="og:image" content="${safeImg}"/>`)
          .replace(/<meta\s+property=["']og:url["'][^>]*>/i, `<meta property="og:url" content="${pageUrl}"/>`)
          .replace(/<meta\s+name=["']twitter:title["'][^>]*>/i, `<meta name="twitter:title" content="${safeTitle}"/>`)
          .replace(/<meta\s+name=["']twitter:description["'][^>]*>/i, `<meta name="twitter:description" content="${safeDesc}"/>`)
          .replace(/<meta\s+name=["']twitter:image["'][^>]*>/i, `<meta name="twitter:image" content="${safeImg}"/>`);
      }
    }
  } catch (err) {
    // Keep original HTML if lookup fails
  }

  return new Response(html, {
    status: response.status,
    headers: response.headers
  });
};
