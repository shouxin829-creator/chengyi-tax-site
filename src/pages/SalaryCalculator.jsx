import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { site } from "../config/site";
import { minimumWage, rates, rateYear } from "../config/salaryRates";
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
    a: "除了月薪，公司還要負擔勞保、健保、至少 6% 的勞退、職災保險和工資墊償基金。上面輸入月薪，就能看到每月總成本。加班費和當月獎金可以在選填欄位加入，年終獎金和特休未休工資要另外估算。",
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

const emptyExtra = {
  overtime: "",
  bonus: "",
  personalLeave: "",
  sickLeave: "",
  occupationalRate: String(rates.occupational / 1000),
};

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

function NumberField({ id, label, hint, unit, value, onChange, decimal = false }) {
  const clean = (v) =>
    decimal ? v.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 5) : v.replace(/\D/g, "").slice(0, 7);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-ink/20 bg-white px-3 focus-within:border-ink focus-within:ring-2 focus-within:ring-ink/15">
        <input
          id={id}
          type="text"
          inputMode={decimal ? "decimal" : "numeric"}
          autoComplete="off"
          placeholder="0"
          value={!decimal && value ? money(Number(value)) : value}
          onChange={(e) => onChange(clean(e.target.value))}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="w-full min-w-0 bg-transparent py-2.5 text-lg font-semibold tabular-nums outline-none placeholder:text-ink-soft/70"
        />
        <span className="shrink-0 text-ink-soft">{unit}</span>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-[15px] leading-6 text-ink-soft">
          {hint}
        </p>
      )}
    </div>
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
  const [extra, setExtra] = useState(emptyExtra);
  const setField = (key) => (value) => setExtra((prev) => ({ ...prev, [key]: value }));

  const salary = Number(text) || 0;
  const error =
    salary < minimumWage
      ? `全職月薪不能低於最低工資 ${money(minimumWage)} 元。部分工時的算法不同，歡迎用 LINE 問我們。`
      : salary > MAX_SALARY
        ? `這裡可以試算到月薪 ${money(MAX_SALARY)} 元，更高的薪資歡迎用 LINE 問我們。`
        : "";
  const personalLeaveHours = Number(extra.personalLeave) || 0;
  const sickLeaveHours = Number(extra.sickLeave) || 0;
  const leaveError =
    personalLeaveHours + sickLeaveHours > 240 ? "請假時數合計不能超過 240 小時（一個月以 30 天、每天 8 小時計）。" : "";
  const occupationalPercent = Number(extra.occupationalRate) || 0;
  const rateError = occupationalPercent > 2 ? "職災費率看起來太高，請確認繳款單上的百分比。" : "";
  const result =
    error || leaveError || rateError
      ? null
      : calculateSalary({
          salary,
          overtime: Number(extra.overtime) || 0,
          bonus: Number(extra.bonus) || 0,
          personalLeaveHours,
          sickLeaveHours,
          healthDependents,
          pensionPercent,
          taxDependents,
          occupationalRate: Math.round(occupationalPercent * 1000),
        });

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
              月薪（本薪＋固定津貼）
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

          <details className="group border-t border-ink/10 pt-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold">
              加班費、獎金、請假（選填）
              <span className="text-2xl text-ink-soft transition group-open:rotate-45">+</span>
            </summary>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-5">
              <NumberField id="overtime" label="加班費" unit="元" value={extra.overtime} onChange={setField("overtime")} />
              <NumberField id="bonus" label="當月獎金" unit="元" value={extra.bonus} onChange={setField("bonus")} />
              <NumberField
                id="personal-leave"
                label="事假"
                unit="小時"
                hint="不給薪"
                value={extra.personalLeave}
                onChange={setField("personalLeave")}
              />
              <NumberField
                id="sick-leave"
                label="普通病假"
                unit="小時"
                hint="給半薪"
                value={extra.sickLeave}
                onChange={setField("sickLeave")}
              />
              <div className="col-span-2">
                <NumberField
                  id="occupational-rate"
                  label="職災保險費率"
                  unit="%"
                  decimal
                  hint="依行業不同，請看勞保局繳款單；不確定就用平均 0.21%"
                  value={extra.occupationalRate}
                  onChange={setField("occupationalRate")}
                />
              </div>
            </div>
            {(leaveError || rateError) && (
              <p role="alert" className="mt-3 leading-7 text-[#a33a2a]">
                {leaveError || rateError}
              </p>
            )}
            <button
              type="button"
              onClick={() => setExtra(emptyExtra)}
              className="mt-4 min-h-11 font-semibold text-ink underline underline-offset-4"
            >
              清除選填內容
            </button>
          </details>
        </div>

        {/* 手機把結果放最上面，改數字時馬上看得到 */}
        <div className="contents lg:block lg:space-y-5">
          <div className="glass-dark order-first grid grid-cols-2 gap-4 rounded-[28px] p-6 text-white sm:p-8" aria-live="polite">
            <div className="min-w-0">
              <p className="text-white/80">員工每月實領</p>
              <p className="mt-1 text-[26px] font-bold tabular-nums tracking-tight sm:text-[40px]">
                {result ? money(result.net) : "—"}
              </p>
              {result && <p className="mt-1 text-[15px] tabular-nums text-white/80">應發 {money(result.paid)}</p>}
            </div>
            <div className="min-w-0 border-l border-white/20 pl-4 sm:pl-8">
              <p className="text-white/80">公司每月總成本</p>
              <p className="mt-1 text-[26px] font-bold tabular-nums tracking-tight sm:text-[40px]">
                {result ? money(result.cost) : "—"}
              </p>
              {result && <p className="mt-1 text-[15px] tabular-nums text-white/80">一年約 {money((salary + result.employer.total) * 12)}</p>}
            </div>
          </div>

          {result && result.paid !== salary && (
            <div className="glass rounded-[28px] p-6">
              <h2 className="text-xl font-bold">當月應發薪資</h2>
              <Rows
                rows={[
                  ["月薪", salary],
                  ["加班費", Number(extra.overtime) || 0],
                  ["當月獎金", Number(extra.bonus) || 0],
                  ["事假扣薪", -result.personalLeave],
                  ["病假扣薪", -result.sickLeave],
                ].filter(([, value]) => value)}
                total={result.paid}
                totalLabel="應發合計"
              />
            </div>
          )}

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
                    ["職災保險", result.employer.occupational],
                    ["工資墊償基金", result.employer.wageFund],
                  ]}
                  total={result.employer.total}
                  totalLabel="公司負擔合計"
                />
              </div>
            </div>
          )}
          {result && (
            <div className="glass rounded-[28px] p-6">
              <h2 className="text-xl font-bold">投保級距</h2>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-5 sm:gap-x-4">
                {[
                  ["勞保", result.grades.labor],
                  ["就業保險", result.grades.employment],
                  ["健保", result.grades.health],
                  ["勞退", result.grades.pension],
                  ["職災保險", result.grades.occupational],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[15px] text-ink-soft">{label}</dt>
                    <dd className="font-semibold tabular-nums">{money(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          <p className="px-1 text-[15px] leading-7 text-ink-soft">
            單位：新臺幣元，以全職受僱員工、整月在保計算。投保級距只看月薪；加班費或獎金若常態發放，也要計入投保薪資。加班費以法定免稅時數內計算，未含二代健保補充保費；一年成本以固定月薪乘以 12 個月計算，不含獎金、加班費和請假。結果供參考，實際金額以勞保局、健保署繳款單和國稅局規定為準。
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
