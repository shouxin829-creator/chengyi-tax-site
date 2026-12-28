import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { site } from "../config/site";
import { addressFaqs, addressPlans, halfYearFee, priceDate } from "../config/addressPlans";
import { SectionHeading } from "../components/Section";
import { usePageMeta } from "../hooks/usePageMeta";

const money = (n) => n.toLocaleString("en-US");
const lowest = Math.min(...addressPlans.map((p) => p.yearly));

const included = [
  ["信件當天通知", "上班日收到信件當天通知，急件經您授權可代拆掃描。"],
  ["月底免費寄回", "每月底把全部信件寄給您。"],
  ["代接照會電話", "代接政府機關與銀行的照會電話，並轉達給您。"],
  ["環境每日維護", "每天巡館、清潔，維持商辦環境整潔。"],
  ["地圖刊登公司名稱", "可在網站地圖刊登您的公司名稱。"],
];

const steps = [
  ["告訴我們行業", "用 LINE 說明營業項目與想要的區域。"],
  ["確認方案", "確認空位、行業是否適用與最終報價。"],
  ["簽約取得文件", "完成簽約，取得登記所需的地址文件。"],
  ["送件開業", "接著辦理設立登記、稅籍登記與發票申購。"],
];

function LineButton({ children, className = "" }) {
  return (
    <a
      href={site.lineUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold transition ${className}`}
    >
      {children}
    </a>
  );
}

export default function RegisteredAddress() {
  usePageMeta({
    title: "台中公司借址登記｜年繳含稅・免押金｜誠誼稅務記帳士事務所",
    description: `台中公司借址登記，年繳含稅 NT$${money(lowest)} 起、免收押金。西區、北區、北屯、七期商辦方案，可一併辦理公司設立、記帳報稅。`,
  });

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:pt-20">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">台中公司借址登記</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-ink-soft">
          開公司需要登記地址，但還不想租辦公室？我們協助您選擇合適的商務中心地址，並接著辦好公司設立與記帳報稅。
        </p>
        <p className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
          每月平均 NT${money(lowest / 12)} 起
          <span className="mt-1 block text-base font-medium text-ink-soft">年繳、含稅、免收押金</span>
        </p>
        <LineButton className="mt-6 bg-ink text-white hover:bg-[#183a5e]">
          <MessageCircle size={18} /> LINE 免費洽詢
        </LineButton>
      </section>

      <section id="plans" className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <SectionHeading title="方案與價格" desc="依您想要的區域與公司形象挑選，價格皆為年繳含稅價。" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6">
          {addressPlans.map((p, i) => (
            <article
              key={p.name}
              className={`glass flex flex-col rounded-[28px] p-6 sm:p-7 ${i < 3 ? "lg:col-span-2" : "lg:col-span-3"} ${
                i === 4 ? "sm:col-span-2" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-xl font-bold">{p.name}</h3>
                {p.featured && (
                  <span className="shrink-0 rounded-full border border-gold px-3 py-1 text-sm font-semibold text-ink">
                    最超值
                  </span>
                )}
              </div>
              <p className="mt-1 text-ink-soft">{p.area}</p>
              <p className="mt-5 whitespace-nowrap text-3xl font-bold tracking-tight">
                NT${money(p.yearly)}
                <span className="text-base font-medium text-ink-soft"> ／年</span>
              </p>
              <p className="mt-1 text-ink-soft">平均每月 NT${money(p.yearly / 12)}</p>
              <p className="mb-6 mt-4 leading-7">適合：{p.fit}</p>
              <LineButton className="mt-auto w-full bg-ink text-white hover:bg-[#183a5e]">
                洽詢此方案空位 <ArrowRight size={16} />
              </LineButton>
            </article>
          ))}
        </div>
        <p className="mt-5 leading-7 text-ink-soft">
          價格日期 {priceDate}。半年繳每半年加收 NT${money(halfYearFee)}；特許行業（限額）與主管機關認定的特定行業另外加價。地址由合作商務中心提供，實際空位與報價以洽詢時確認為準。
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <div className="glass grid gap-8 rounded-[32px] p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading title="每個方案都包含" desc="不只有門牌，信件和電話也有人幫您處理。" />
          <ul className="space-y-5">
            {included.map(([title, desc]) => (
              <li key={title} className="flex items-start gap-3">
                <Check size={20} className="mt-1 shrink-0 text-sage" />
                <span>
                  <span className="block text-lg font-semibold">{title}</span>
                  <span className="block leading-7 text-ink-soft">{desc}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <SectionHeading title="從洽詢到開業，四個步驟" />
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, desc], i) => (
            <li key={title} className="flex gap-4 lg:block">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-bold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className="text-lg font-bold lg:mt-4">{title}</h3>
                <p className="mt-1 leading-7 text-ink-soft">{desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
        <SectionHeading title="借址登記常見問題" />
        <div className="mt-8 space-y-3">
          {addressFaqs.map((f, i) => (
            <details key={f.q} open={i === 0} className="glass group rounded-3xl px-6 py-5 sm:px-8">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                {f.q}
                <span className="text-2xl text-ink-soft transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-8 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-10">
        <div className="glass-dark flex flex-col items-start justify-between gap-6 rounded-[32px] px-7 py-10 text-white sm:px-12 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">不確定哪個方案適合？</h2>
            <p className="mt-2 text-white/80">告訴我們行業與想要的區域，我們幫您確認。</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LineButton className="bg-white text-ink hover:-translate-y-0.5">
              <MessageCircle size={18} /> LINE 洽詢
            </LineButton>
            <Link
              to="/services#company-setup"
              className="inline-flex items-center rounded-full border border-white/40 px-6 py-3.5 font-semibold transition hover:bg-white/10"
            >
              了解公司設立
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
