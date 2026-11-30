import { waLink } from "../../src/data/site-contact";

interface Env {}

interface ShortLink {
  whatsappUrl: string;
  title: string;
  description: string;
  image: string;
}

const SHORTLINKS: Record<string, ShortLink> = {
  "lac-gel": {
    // "Hi, I was referred by Lac Gel and would like info about scheduling a meeting" — campaign copy, unchanged; only the destination number moves (shared constant).
    whatsappUrl: waLink(
      "היי, אני מעצבת לק ג'ל וקיבלתי הודעה מאלכס באינסטה ואני רוצה לקבוע פגישה",
    ),
    title: "Hand in Hand AI — קביעת פגישה",
    description: "קביעת פגישה עם המעצבת — Lac Gel",
    image: "/og/wa/lac-gel.jpg",
  },
  "home-cta": {
    // Default site greeting — no call promised, same text as every other WhatsApp CTA.
    whatsappUrl: waLink(),
    title: "Hand in Hand AI — דברו עם אלכס",
    description: "מערכות AI מותאמות אישית לעסק שלכם.",
    image: "/og/default.png",
  },
};

const BOT_UA_PATTERNS = [
  "whatsapp",
  "facebookexternalhit",
  "facebot",
  "twitterbot",
  "slackbot",
  "linkedinbot",
  "telegrambot",
  "discordbot",
  "skypeuripreview",
  "pinterest",
];

function isBot(userAgent: string): boolean {
  const ua = userAgent.toLowerCase();
  return BOT_UA_PATTERNS.some((pattern) => ua.includes(pattern));
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderPreviewHtml(link: ShortLink, canonicalUrl: string, imageUrl: string): string {
  const title = escapeHtml(link.title);
  const description = escapeHtml(link.description);
  const image = escapeHtml(imageUrl);
  const url = escapeHtml(canonicalUrl);
  const whatsapp = escapeHtml(link.whatsappUrl);

  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="he_IL">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
</head>
<body>
<p><a href="${whatsapp}">${title}</a></p>
</body>
</html>`;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const slug = context.params.slug;
  if (typeof slug !== "string") {
    return new Response("Not Found", { status: 404 });
  }

  const link = SHORTLINKS[slug];
  if (!link) {
    return new Response("Not Found", { status: 404 });
  }

  const userAgent = context.request.headers.get("user-agent") ?? "";
  const requestUrl = new URL(context.request.url);
  const canonicalUrl = `${requestUrl.origin}/wa/${slug}`;
  const imageUrl = `${requestUrl.origin}${link.image}`;

  if (isBot(userAgent)) {
    const html = renderPreviewHtml(link, canonicalUrl, imageUrl);
    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  return Response.redirect(link.whatsappUrl, 302);
};
