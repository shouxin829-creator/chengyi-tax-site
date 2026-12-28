import { Link } from "react-router-dom";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { services, site } from "../config/site";
import { PageHero } from "../components/Section";
import { usePageMeta } from "../hooks/usePageMeta";

const tile =
  "flex min-w-0 flex-col items-center gap-2 rounded-2xl px-1 py-3 whitespace-nowrap text-center text-[13px] font-semibold min-[360px]:text-[15px] transition hover:bg-white sm:py-4 sm:text-base";

export default function Services() {
  usePageMeta({
    title: "服務項目｜公司設立・記帳報稅・營所稅・綜所稅｜誠誼稅務記帳士事務所",
    description:
      "台中西屯誠誼稅務記帳士事務所服務項目：公司行號設立登記、公司借址登記、每月記帳與營業稅申報、營利事業所得稅結算、個人綜合所得稅、扣繳與二代健保、工商變更與解散登記。",
  });

  return (
    <>
      <PageHero
        eyebrow="SERVICES"
        title="服務項目"
        desc="從開業到每年申報，帳務與稅務都能交給我們。收費依營業規模評估，歡迎洽詢。"
      />

      {/* 7 項服務＋幫我選＝8 格：手機 4×2、電腦一排 */}
      <nav aria-label="服務項目快速連結" className="mx-auto max-w-6xl px-5">
        <div className="glass grid grid-cols-4 gap-y-1 rounded-[28px] p-2 sm:p-3 lg:grid-cols-8">
          {services.map(({ id, icon: Icon, label }) => (
            <a key={id} href={`#${id}`} className={tile}>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#c9a25c] to-[#9a7434] text-white shadow-sm sm:h-12 sm:w-12">
                <Icon size={21} />
              </span>
              {label}
            </a>
          ))}
          <a href={site.lineUrl} target="_blank" rel="noopener noreferrer" className={tile}>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-white shadow-sm sm:h-12 sm:w-12">
              <MessageCircle size={21} />
            </span>
            幫我選
          </a>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl space-y-4 px-5 pb-12 pt-5 sm:space-y-5 sm:pt-8">
        {services.map(({ id, icon: Icon, title, desc, items, page, pageLabel }) => (
          <section
            key={id}
            id={id}
            className="glass grid gap-5 rounded-[28px] p-6 sm:rounded-[32px] sm:p-10 lg:grid-cols-2 lg:gap-14"
          >
            <div className="flex flex-col items-start">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#c9a25c] to-[#9a7434] text-white shadow-md">
                  <Icon size={22} />
                </span>
                <h2 className="text-[22px] font-bold leading-snug tracking-tight sm:text-[28px]">{title}</h2>
              </div>
              <p className="mt-4 leading-7 text-ink-soft sm:mt-5 sm:leading-8">{desc}</p>
              <Link
                to={page ?? "/#contact"}
                className="mt-6 hidden items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-white transition hover:bg-[#183a5e] lg:inline-flex"
              >
                {pageLabel ?? "諮詢這項服務"} <ArrowRight size={16} />
              </Link>
            </div>

            <ul className="divide-y divide-ink/10 self-center">
              {items.map((item) => (
                <li key={item} className="flex items-start gap-3 py-2.5 sm:py-3">
                  <Check size={18} className="mt-1 shrink-0 text-sage" />
                  <span className="font-medium leading-7">{item}</span>
                </li>
              ))}
            </ul>

            {/* 手機把按鈕放在清單後面，看完再諮詢 */}
            <Link
              to={page ?? "/#contact"}
              className="flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 font-semibold text-white lg:hidden"
            >
              {pageLabel ?? "諮詢這項服務"} <ArrowRight size={16} />
            </Link>
          </section>
        ))}
      </div>

      <CtaBanner />
    </>
  );
}

export function CtaBanner() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-10">
      <div className="glass-dark flex flex-col items-start justify-between gap-6 rounded-[32px] px-8 py-10 text-white sm:flex-row sm:items-center sm:px-12">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">不確定需要哪些服務？</h2>
          <p className="mt-2 text-white/70">先聊聊您的狀況，我們幫您整理該做的事。</p>
        </div>
        <Link
          to="/#contact"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-ink transition hover:-translate-y-0.5"
        >
          預約初步諮詢 <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}
