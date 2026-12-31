import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { site } from "../config/site";
import { minimumWage, rateYear } from "../config/salaryRates";
import { calculateSalary } from "../lib/salary";
import { SectionHeading } from "../components/Section";
import { usePageMeta } from "../hooks/usePageMeta";

const money = (n) => n.toLocaleString("en-US");
const MAX_SALARY = 500000;
const quickSalaries = [minimumWage, 35000, 40000, 50000, 60000, 80000];
const tableSalaries = [minimumWage, 35000, 40000, 45000, 50000, 60000, 80000, 100000];

const faqs = [
  {
    q: "員工薪水會被扣哪些錢？",
    a: "一般受僱員工每月會扣勞保費（含就業保險）和健保費的自付額。如果員工自願提繳勞退，或薪水達到扣繳標準，還會再扣勞退自提和所得稅。",
  },
  {
    q: "請一位員工，公司實際要花多少？",
    a: "除了月薪，公司還要負擔勞保、健保、至少 6% 的勞退、職災保險和工資墊償基金。上面輸入月薪，就能看到每月總成本。年終獎金、加班費和特休未休工資要另外估算。",
  },
  {
    q: "勞退 6% 可以從員工薪水裡扣嗎？",
    a: "不可以。公司提繳的 6% 是雇主的責任，要在月薪之外另外負擔。員工自願提繳的 0% 至 6% 才從薪水扣，這部分不計入當年度的薪資所得。",
  },
  {
    q: "月薪多少才要預扣所得稅？",
    a: `${rateYear.ad} 年依薪資所得扣繳稅額表，沒有配偶和受扶養親屬的員工，每月薪資所得 90,501 元起才需要扣繳。沒有預扣不代表不用報稅，隔年 5 月仍要依規定申報綜合所得稅。`,
  },
  {
    q: "可以用比較低的薪水投保嗎？",
    a: "不行。投保薪資要依員工實際的月薪資總額申報，經常性的津貼、獎金和加班費也要算進去。以多報少會被罰鍰，還可能要賠償員工的損失。",
  },
];

function Choices({ legend, hint, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="font-semibold">{legend}</legend>
      {hint && <p className="mt-0.5 text-[15px] text-ink-soft">{hint}</p>}
      <div className="mt-2 flex gap-1 rounded-2xl bg-ink/[0.06] p-1">
        {options.map(([v, label]) => (
          <button
            key={v}
            type="button"
            aria-pressed={value === v}
            onClick={() => onChange(v)}
            className={`min-h-11 min-w-0 flex-1 rounded-xl text-base font-semibold transition ${
              value === v ? "bg-white text-ink shadow-sm" : "text-ink-soft hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Rows({ rows, total, totalLabel }) {
  return (
    <dl className="mt-3 divide-y divide-ink/10">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-ink-soft">{label}</dt>
          <dd className="shrink-0 font-semibold tabular-nums">{money(value)}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 py-3 font-bold">
        <dt>{totalLabel}</dt>
        <dd className="shrink-0 tabular-nums">{money(total)}</dd>
      </div>
    </dl>
  );
}

export default function SalaryCalculator() {
  usePageMeta({
    title: `${rateYear.ad} 薪資試算｜勞健保自付額、實領薪水、雇主成本｜誠誼稅務記帳士事務所`,
    description: `輸入月薪，馬上算出 ${rateYear.ad} 年（${rateYear.roc} 年）勞保、健保、勞退、所得稅扣繳後的實領薪水，以及公司請一位員工每月的總成本。`,
  });

  const [text, setText] = useState("40000");
  const [healthDependents, setHealthDependents] = useState(0);
  const [pensionPercent, setPensionPercent] = useState(0);
  const [taxDependents, setTaxDependents] = useState(0);

  const salary = Number(text) || 0;
  const error =
    salary < minimumWage
      ? `全職月薪不能低於最低工資 ${money(minimumWage)} 元。部分工時的算法不同，歡迎用 LINE 問我們。`
      : salary > MAX_SALARY
        ? `這裡可以試算到月薪 ${money(MAX_SALARY)} 元，更高的薪資歡迎用 LINE 問我們。`
        : "";
  const result = error ? null : calculateSalary({ salary, healthDependents, pensionPercent, taxDependents });

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pb-6 pt-8 sm:pb-8 sm:pt-16">
        <h1 className="text-[34px] font-bold leading-tight tracking-tight sm:text-5xl">薪資試算</h1>
        <p className="mt-3 max-w-2xl text-pretty leading-7 text-ink-soft sm:mt-5 sm:text-lg sm:leading-8">
          輸入月薪，馬上知道員工實領多少、公司每月要花多少。已更新為 {rateYear.ad} 年（{rateYear.roc} 年）勞健保費率與級距。
        </p>
      </section>

      <section aria-label="薪資計算機" className="mx-auto grid max-w-6xl items-start gap-4 px-5 pb-10 sm:gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="glass space-y-6 rounded-[28px] p-6 sm:p-8">
          <div>
            <label htmlFor="salary" className="font-semibold">
              月薪（含經常性津貼、獎金）
            </label>
            <div className="mt-2 flex items-center gap-2 rounded-2xl border border-ink/20 bg-white px-4 focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/15">
              <span className="text-lg text-ink-soft">NT$</span>
              <input
                id="salary"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={text && money(Number(text))}
                onChange={(e) => setText(e.target.value.replace(/\D/g, "").slice(0, 7))}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "salary-error" : undefined}
                className="w-full min-w-0 bg-transparent py-3 text-3xl font-bold tabular-nums tracking-tight outline-none"
              />
            </div>
            {error && (
              <p id="salary-error" role="alert" className="mt-2 leading-7 text-[#a33a2a]">
                {error}
              </p>
            )}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {quickSalaries.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setText(String(s))}
                  className="min-h-10 rounded-full border border-ink/15 bg-white/70 px-2 text-[15px] font-semibold tabular-nums transition hover:border-ink/40"
                >
                  {money(s)}
                </button>
              ))}
            </div>
          </div>

          <Choices
            legend="健保眷屬人數"
            hint="跟著這位員工一起加保的家人，最多計 3 人"
            options={[[0, "0 人"], [1, "1 人"], [2, "2 人"], [3, "3 人"]]}
            value={healthDependents}
            onChange={setHealthDependents}
          />
          <Choices
            legend="員工自提勞退"
            hint="自願提繳，不提就選 0%"
            options={[0, 1, 2, 3, 4, 5, 6].map((n) => [n, `${n}%`])}
            value={pensionPercent}
            onChange={setPensionPercent}
          />
          {salary > 90000 && (
            <Choices
              legend="配偶與受扶養親屬"
              hint="用來計算預扣所得稅"
              options={[[0, "0 人"], [1, "1 人"], [2, "2 人"], [3, "3 人"], [4, "4 人"]]}
              value={taxDependents}
              onChange={setTaxDependents}
            />
          )}
        </div>

        {/* 手機把結果放最上面，改數字時馬上看得到 */}
        <div className="contents lg:block lg:space-y-5">
          <div className="glass-dark order-first grid grid-cols-2 gap-4 rounded-[28px] p-6 text-white sm:p-8" aria-live="polite">
            <div className="min-w-0">
              <p className="text-white/80">員工每月實領</p>
              <p className="mt-1 text-[26px] font-bold tabular-nums tracking-tight sm:text-[40px]">
                {result ? money(result.net) : "—"}
              </p>
            </div>
            <div className="min-w-0 border-l border-white/20 pl-4 sm:pl-8">
              <p className="text-white/80">公司每月總成本</p>
              <p className="mt-1 text-[26px] font-bold tabular-nums tracking-tight sm:text-[40px]">
                {result ? money(result.cost) : "—"}
              </p>
            </div>
          </div>

          {result && (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="glass rounded-[28px] p-6">
                <h2 className="text-xl font-bold">從薪水扣除</h2>
                <Rows
                  rows={[
                    ["勞保費（含就保）", result.employee.labor],
                    ["健保費", result.employee.health],
                    ["勞退自提", result.employee.pension],
                    ["預扣所得稅", result.employee.tax],
                  ]}
                  total={result.employee.total}
                  totalLabel="員工負擔合計"
                />
              </div>
              <div className="glass rounded-[28px] p-6">
                <h2 className="text-xl font-bold">公司另外負擔</h2>
                <Rows
                  rows={[
                    ["勞保費（含就保）", result.employer.labor],
                    ["健保費", result.employer.health],
                    ["勞退 6%", result.employer.pension],
                    ["職災保險（估）", result.employer.occupational],
                    ["工資墊償基金", result.employer.wageFund],
                  ]}
                  total={result.employer.total}
                  totalLabel="公司負擔合計"
                />
              </div>
            </div>
          )}
          <p className="px-1 text-[15px] leading-7 text-ink-soft">
            單位：新臺幣元，以全職受僱員工、整月在職計算。職災保險費率依行業不同，這裡以平均 0.21% 估算。結果供參考，實際金額以勞保局、健保署繳款單和國稅局規定為準。
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <SectionHeading
          title={`${rateYear.ad} 年常見月薪對照`}
          desc="以沒有健保眷屬、沒有自提勞退計算。"
        />
        {/* 手機只留三欄，避免左右捲動 */}
        <div className="glass mt-6 rounded-[28px] px-4 py-3 sm:mt-8 sm:px-8 sm:py-5">
          <table className="w-full text-right tabular-nums">
            <thead className="text-[15px] text-ink-soft">
              <tr className="border-b border-ink/15">
                <th scope="col" className="py-3 text-left font-semibold">月薪</th>
                <th scope="col" className="hidden py-3 font-semibold sm:table-cell">勞保自付</th>
                <th scope="col" className="hidden py-3 font-semibold sm:table-cell">健保自付</th>
                <th scope="col" className="hidden py-3 font-semibold sm:table-cell">預扣所得稅</th>
                <th scope="col" className="py-3 font-semibold">員工實領</th>
                <th scope="col" className="py-3 font-semibold">公司總成本</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {tableSalaries.map((s) => {
                const r = calculateSalary({ salary: s });
                return (
                  <tr key={s}>
                    <th scope="row" className="py-3 text-left font-semibold">{money(s)}</th>
                    <td className="hidden sm:table-cell">{money(r.employee.labor)}</td>
                    <td className="hidden sm:table-cell">{money(r.employee.health)}</td>
                    <td className="hidden sm:table-cell">{money(r.employee.tax)}</td>
                    <td className="font-bold">{money(r.net)}</td>
                    <td>{money(r.cost)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
        <SectionHeading title="薪資常見問題" />
        <div className="mt-8 space-y-3">
          {faqs.map((f, i) => (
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
            <h2 className="text-2xl font-bold tracking-tight">準備請員工了嗎？</h2>
            <p className="mt-2 text-white/80">薪資扣繳、二代健保補充保費和人員異動，我們可以協助您。</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={site.lineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-ink transition hover:-translate-y-0.5"
            >
              <MessageCircle size={18} /> LINE 洽詢
            </a>
            <Link
              to="/services#withholding"
              className="inline-flex items-center rounded-full border border-white/40 px-6 py-3.5 font-semibold transition hover:bg-white/10"
            >
              了解扣繳服務
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
