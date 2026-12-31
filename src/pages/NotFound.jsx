import { Link } from "react-router-dom";
import { usePageMeta } from "../hooks/usePageMeta";

export default function NotFound() {
  usePageMeta({
    title: "找不到頁面｜誠誼稅務記帳士事務所",
    description: "這個頁面不存在或已移動，請回首頁或查看服務項目。",
    noindex: true,
  });

  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:py-28">
      <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">找不到這個頁面</h1>
      <p className="mt-4 text-lg leading-8 text-ink-soft">網址可能打錯，或頁面已經移動。</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link to="/" className="rounded-full bg-ink px-6 py-3.5 font-semibold text-white transition hover:bg-[#183a5e]">
          回首頁
        </Link>
        <Link to="/services" className="glass rounded-full px-6 py-3.5 font-semibold">
          查看服務項目
        </Link>
      </div>
    </section>
  );
}
