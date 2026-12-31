import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE_URL } from "../config/url";

// build 預先產生 HTML 時，scripts/prerender.mjs 從這裡取得每一頁的標題與描述
export const prerenderMeta = { current: null };

function setAttr(selector, attr, value) {
  document.querySelector(selector)?.setAttribute(attr, value);
}

export function usePageMeta({ title, description, noindex = false }) {
  const { pathname } = useLocation();

  if (import.meta.env.SSR) prerenderMeta.current = { title, description, noindex };

  useEffect(() => {
    const url = SITE_URL + pathname;
    document.title = title;
    setAttr('meta[name="description"]', "content", description);
    setAttr('meta[name="robots"]', "content", noindex ? "noindex" : "index, follow");
    setAttr('link[rel="canonical"]', "href", url);
    setAttr('meta[property="og:title"]', "content", title);
    setAttr('meta[property="og:description"]', "content", description);
    setAttr('meta[property="og:url"]', "content", url);
  }, [title, description, noindex, pathname]);
}
