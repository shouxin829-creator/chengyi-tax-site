// vite build 之後執行：為每一頁產生有完整內容的 HTML，並產生 sitemap.xml、robots.txt、404.html
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dist = path.resolve("dist");
const { render, SITE_URL } = await import(
  pathToFileURL(path.resolve("node_modules/.prerender/entry-server.js")).href
);

// 新增頁面時，App.jsx 加路由之後也要加在這裡
const routes = ["/", "/services", "/registered-address", "/salary-calculator", "/about", "/faq"];

const escape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function replaceOnce(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`index.html 找不到 ${pattern}`);
  return html.replace(pattern, (_, before, after) => before + value + after);
}

function page(template, route) {
  const { html, meta } = render(route);
  if (!meta?.title || !meta?.description) throw new Error(`${route} 沒有設定 usePageMeta`);

  const title = escape(meta.title);
  const description = escape(meta.description);
  const url = SITE_URL + route;

  let out = template;
  out = replaceOnce(out, /(<title>)[^<]*(<\/title>)/, title);
  out = replaceOnce(out, /(<meta\s+name="description"\s+content=")[^"]*(")/, description);
  out = replaceOnce(out, /(<meta\s+property="og:title"\s+content=")[^"]*(")/, title);
  out = replaceOnce(out, /(<meta\s+property="og:description"\s+content=")[^"]*(")/, description);
  out = replaceOnce(out, /(<meta\s+property="og:url"\s+content=")[^"]*(")/, url);
  out = replaceOnce(out, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, url);
  if (meta.noindex) out = replaceOnce(out, /(<meta\s+name="robots"\s+content=")[^"]*(")/, "noindex");
  return replaceOnce(out, /(<div id="root">)(<\/div>)/, html);
}

const template = await readFile(path.join(dist, "index.html"), "utf8");
await mkdir(dist, { recursive: true });

for (const route of routes) {
  const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
  await writeFile(path.join(dist, file), page(template, route));
}
await writeFile(path.join(dist, "404.html"), page(template, "/404"));

await writeFile(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${SITE_URL}${r}</loc></url>`).join("\n")}
</urlset>
`
);
await writeFile(
  path.join(dist, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
);

console.log(`已產生 ${routes.length} 頁＋404，網址 ${SITE_URL}`);
