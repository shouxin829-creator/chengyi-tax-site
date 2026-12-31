import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { site } from "../config/site";
import { currentYear, salaryYears } from "../config/salaryRates";
import { calculateSalary } from "../lib/salary";
import { SectionHeading } from "../components/Section";
import { usePageMeta } from "../hooks/usePageMeta";

const money = (n) => n.toLocaleString("en-US");
const MAX_SALARY = 500000;
const latest = salaryYears[currentYear];
const tableSalaries = [latest.minimumWage, 35000, 40000, 45000, 50000, 60000, 80000, 100000];
const yearOptions = Object.keys(salaryYears)
  .map(Number)
  .sort((a, b) => b - a)
  .map((y) => [y, `${y}（${salaryYears[y].roc} 年）`]);
const zeroToSix = [0, 1, 2, 3, 4, 5, 6].map((n) => [n, `${n}%`]);

const defaults = {
  year: currentYear,
  base: "35000",
  allowance: "3000",
  allowanceInsured: true,
  overtime: "",
  bonus: "",
  personalLeave: "",
  sickLeave: "",
  healthDependents: 0,
  pensionPercent: 0,
  taxDependents: 0,
  occupationalRate: String(latest.rates.occupational / 1000),
  otherDeduction: "",
  otherCost: "",
};

const faqs = [
  {
    q: "員工薪水會被扣哪些錢？",
    a: "一般受僱員工每月會扣勞保費（含就業保險）和健保費的自付額。如果員工自願提繳勞退，或薪水達到扣繳標準，還會再扣勞退自提和所得稅。",
  },
  {
    q: "請一位員工，公司實際要花多少？",
    a: "除了月薪，公司還要負擔勞保、健保、至少 6% 的勞退、職災保險和工資墊償基金。在上面輸入薪資，就能看到每月總成本。年終獎金和特休未休工資要另外估算。",
  },
  {
    q: "勞退 6% 可以從員工薪水裡扣嗎？",
    a: "不可以。公司提繳的 6% 是雇主的責任，要在月薪之外另外負擔。員工自願提繳的 0% 至 6% 才從薪水扣，這部分不計入當年度的薪資所得。",
  },
  {
    q: "月薪多少才要預扣所得稅？",
    a: `${currentYear} 年依薪資所得扣繳稅額表，沒有配偶和受扶養親屬的員工，每月薪資所得 90,501 元起才需要扣繳。沒有預扣不代表不用報稅，隔年 5 月仍要依規定申報綜合所得稅。`,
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
          className="w-full min-w-0 scroll-mt-56 bg-transparent py-2.5 text-lg font-semibold tabular-nums outline-none placeholder:text-ink-soft/70"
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
          <dd className="shrink-0 font-semibold tabular-nums">{value ? money(value) : 0}</dd>
        </div>
      ))}
      <div className="flex items-baseline justify-between gap-4 py-3 font-bold">
        <dt>{totalLabel}</dt>
        <dd className="shrink-0 tabular-nums">{money(total)}</dd>
      </div>
    </dl>
  );
}

function Card({ title, children }) {
  return (
    <div className="glass rounded-[28px] p-6 sm:p-8">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-5 space-y-5">{children}</div>
    </div>
  );
}

function Headline({ label, value, note, className = "" }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="text-[15px] text-white/80 sm:text-base">{label}</p>
      <p className="text-[26px] font-bold tabular-nums tracking-tight sm:mt-1 sm:text-[40px]">
        {value === undefined ? "—" : money(value)}
      </p>
      {note && <p className="text-[15px] tabular-nums text-white/80 sm:mt-1">{note}</p>}
    </div>
  );
}

function Figures({ items }) {
  return (
    <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-3 rounded-2xl bg-ink/[0.04] p-4 sm:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[15px] text-ink-soft">{label}</dt>
          <dd className="font-semibold tabular-nums">{value === undefined ? "—" : money(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function findErrors(form, n, { minimumWage }) {
  const insured = n("base") + (form.allowanceInsured ? n("allowance") : 0);
  const errors = [];
  if (insured < minimumWage)
    errors.push(`${form.year} 年全職月薪不能低於最低工資 ${money(minimumWage)} 元。部分工時的算法不同，歡迎用 LINE 問我們。`);
  if (n("base") + n("allowance") > MAX_SALARY)
    errors.push(`這裡可以試算到月薪 ${money(MAX_SALARY)} 元，更高的薪資歡迎用 LINE 問我們。`);
  if (n("personalLeave") + n("sickLeave") > 240) errors.push("請假時數合計不能超過 240 小時。");
  if (n("occupationalRate") > 2) errors.push("職災費率看起來太高，請確認繳款單上的百分比。");
  return errors;
}

export default function SalaryCalculator() {
  usePageMeta({
    title: `${currentYear} 薪資試算｜勞健保自付額、實領薪水、雇主成本｜誠誼稅務記帳士事務所`,
    description: `輸入月薪，馬上算出 ${currentYear} 年（${latest.roc} 年）勞保、健保、勞退、所得稅扣繳後的實領薪水，以及公司請一位員工每月的總成本。`,
  });

  const [form, setForm] = useState(defaults);
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));
  const n = (key) => Number(form[key]) || 0;

  const yearInfo = salaryYears[form.year];
  const { labor, employment } = yearInfo.rates;
  const errors = findErrors(form, n, yearInfo);
  const result = errors.length
    ? null
    : calculateSalary({
        year: form.year,
        base: n("base"),
        allowance: n("allowance"),
        allowanceInsured: form.allowanceInsured,
        overtime: n("overtime"),
        bonus: n("bonus"),
        personalLeaveHours: n("personalLeave"),
        sickLeaveHours: n("sickLeave"),
        healthDependents: form.healthDependents,
        pensionPercent: form.pensionPercent,
        taxDependents: form.taxDependents,
        occupationalRate: Math.round(n("occupationalRate") * 1000),
        otherDeduction: n("otherDeduction"),
        otherCost: n("otherCost"),
      });
  const field = (key) => ({ id: key, value: form[key], onChange: set(key) });

  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pb-6 pt-8 sm:pb-8 sm:pt-16">
        <h1 className="text-[34px] font-bold leading-tight tracking-tight sm:text-5xl">{currentYear} 薪資計算機</h1>
        <p className="mt-3 max-w-2xl text-pretty leading-7 text-ink-soft sm:mt-5 sm:text-lg sm:leading-8">
          輸入薪資與請假資料，馬上知道員工實領多少、公司每月要花多少。
        </p>
      </section>

      {/* 手機：結果固定在上方，往下填資料時數字跟著變 */}
      <section
        aria-label="薪資計算機"
        className="mx-auto flex max-w-6xl flex-col gap-4 px-5 pb-10 sm:gap-5 lg:grid lg:grid-cols-2 lg:items-start"
      >
        <form onSubmit={(e) => e.preventDefault()} className="contents lg:block lg:space-y-5">
          <Card title="薪資資料">
            <Choices legend="試算年度" options={yearOptions} value={form.year} onChange={set("year")} />
            <p className="text-[15px] leading-6 text-ink-soft">
              勞保 {labor / 1000}%＋就保 {employment / 1000}%，合計 {(labor + employment) / 1000}%。員工負擔 20%、公司 70%、政府 10%。
            </p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-5">
              <NumberField label="本薪" unit="元" {...field("base")} />
              <NumberField label="固定津貼" unit="元" {...field("allowance")} />
              <NumberField label="加班費" unit="元" {...field("overtime")} />
              <NumberField label="獎金／其他" unit="元" {...field("bonus")} />
            </div>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={form.allowanceInsured}
                onChange={(e) => set("allowanceInsured")(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-ink"
              />
              <span>
                <span className="font-semibold">固定津貼納入投保薪資</span>
                <span className="block text-[15px] leading-6 text-ink-soft">
                  每月固定發的津貼都要納入；只有實報實銷的差旅費這類才取消勾選。
                </span>
              </span>
            </label>
          </Card>

          <Card title="請假扣薪">
            <div className="grid grid-cols-2 gap-x-3">
              <NumberField label="事假" unit="小時" decimal hint="不給薪" {...field("personalLeave")} />
              <NumberField label="普通病假" unit="小時" decimal hint="給半薪" {...field("sickLeave")} />
            </div>
            <Figures
              items={[
                ["月工資總額", result?.monthly],
                ["每日工資", result?.dailyWage],
                ["每小時工資", result?.hourlyWage],
                ["事假扣薪", result?.personalLeave],
                ["病假扣薪", result?.sickLeave],
              ]}
            />
            <p className="text-[15px] leading-6 text-ink-soft">
              每日工資＝（本薪＋固定津貼）÷ 30，每小時工資再 ÷ 8。
            </p>
          </Card>

          <Card title="勞健保與勞退">
            <Choices
              legend="健保眷屬人數"
              hint="跟著這位員工一起加保的家人，最多計 3 人"
              options={[[0, "0 人"], [1, "1 人"], [2, "2 人"], [3, "3 人"]]}
              value={form.healthDependents}
              onChange={set("healthDependents")}
            />
            <Choices
              legend="員工自提勞退"
              hint="自願提繳，不提就選 0%"
              options={zeroToSix}
              value={form.pensionPercent}
              onChange={set("pensionPercent")}
            />
            {n("base") + n("allowance") > 90000 && (
              <Choices
                legend="配偶與受扶養親屬"
                hint="用來計算預扣所得稅"
                options={[[0, "0 人"], [1, "1 人"], [2, "2 人"], [3, "3 人"], [4, "4 人"]]}
                value={form.taxDependents}
                onChange={set("taxDependents")}
              />
            )}
            <div>
              <h3 className="font-semibold">投保級距</h3>
              <Figures
                items={[
                  ["勞保", result?.grades.labor],
                  ["就業保險", result?.grades.employment],
                  ["健保", result?.grades.health],
                  ["勞退", result?.grades.pension],
                  ["職災保險", result?.grades.occupational],
                ]}
              />
            </div>
          </Card>

          <Card title="其他設定">
            <NumberField
              label="職災保險費率"
              unit="%"
              decimal
              hint="依行業不同，請看勞保局繳款單；不確定就用平均 0.21%"
              {...field("occupationalRate")}
            />
            <div className="grid grid-cols-2 gap-x-3">
              <NumberField label="員工其他扣款" unit="元" {...field("otherDeduction")} />
              <NumberField label="公司其他負擔" unit="元" {...field("otherCost")} />
            </div>
            <button
              type="button"
              onClick={() => setForm(defaults)}
              className="min-h-11 font-semibold text-ink underline underline-offset-4"
            >
              恢復預設值
            </button>
          </Card>
        </form>

        <div className="contents lg:block lg:space-y-5">
          <div className="sticky top-[76px] z-20 order-first lg:static">
            <div
              className="glass-dark grid grid-cols-2 gap-4 rounded-[24px] px-5 py-4 text-white sm:rounded-[28px] sm:p-8"
              aria-live="polite"
            >
              <Headline label="員工每月實領" value={result?.net} note={result && `應發 ${money(result.paid)}`} />
              <Headline
                label="公司每月總成本"
                value={result?.cost}
                note={result && `一年約 ${money(result.yearlyCost)}`}
                className="border-l border-white/20 pl-4 sm:pl-8"
              />
            </div>
            {errors.length > 0 && (
              <div role="alert" className="mt-2 rounded-2xl bg-white px-4 py-3 leading-7 text-[#a33a2a] shadow-sm">
                {errors.map((e) => (
                  <p key={e}>{e}</p>
                ))}
              </div>
            )}
          </div>

          {result && (
            <>
              <div className="glass rounded-[28px] p-6">
                <h2 className="text-xl font-bold">員工薪資明細</h2>
                <Rows
                  rows={[
                    ["本薪＋固定津貼", result.monthly],
                    ["加班費", n("overtime")],
                    ["獎金／其他", n("bonus")],
                    ["事假扣薪", -result.personalLeave],
                    ["病假扣薪", -result.sickLeave],
                    ["勞保費", -result.employee.labor],
                    ["就業保險費", -result.employee.employment],
                    ["健保費（含眷屬）", -result.employee.health],
                    ["勞退自提", -result.employee.pension],
                    ["預扣所得稅", -result.employee.tax],
                    ["其他扣款", -result.employee.other],
                  ]}
                  total={result.net}
                  totalLabel="員工每月實領"
                />
              </div>
              <div className="glass rounded-[28px] p-6">
                <h2 className="text-xl font-bold">公司人事成本</h2>
                <Rows
                  rows={[
                    ["扣除請假後給付薪資", result.paid],
                    ["勞保費", result.employer.labor],
                    ["就業保險費", result.employer.employment],
                    ["職災保險費", result.employer.occupational],
                    ["工資墊償基金", result.employer.wageFund],
                    ["健保費", result.employer.health],
                    ["勞退 6%", result.employer.pension],
                    ["其他負擔", result.employer.other],
                  ]}
                  total={result.cost}
                  totalLabel="公司每月總成本"
                />
              </div>
            </>
          )}
          <p className="px-1 text-[15px] leading-7 text-ink-soft">
            單位：新臺幣元，以全職受僱員工、整月在保計算。加班費和獎金不列入投保級距，若常態發放就要計入投保薪資，請加到固定津貼。加班費以法定免稅時數內計算，未含二代健保補充保費。一年成本以固定薪資乘以 12 個月計算。結果供參考，實際金額以勞保局、健保署繳款單和國稅局規定為準。
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
        <SectionHeading
          title={`${currentYear} 年常見月薪對照`}
          desc="以沒有固定津貼、健保眷屬和自提勞退計算。"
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
                const r = calculateSalary({ base: s });
                return (
                  <tr key={s}>
                    <th scope="row" className="py-3 text-left font-semibold">{money(s)}</th>
                    <td className="hidden sm:table-cell">{money(r.employee.labor + r.employee.employment)}</td>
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
