import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App.jsx";
import { prerenderMeta } from "./hooks/usePageMeta";

export { SITE_URL } from "./config/url";

// 只在 build 時使用：把一個路徑畫成 HTML，並回傳該頁的標題與描述
export function render(path) {
  prerenderMeta.current = null;
  const html = renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>
  );
  return { html, meta: prerenderMeta.current };
}
