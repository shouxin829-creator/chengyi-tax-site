// 各區塊共用的標題
export function SectionHeading({ eyebrow, title, desc, center = false }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && (
        <p className="text-[13px] font-semibold tracking-[0.22em] text-gold">{eyebrow}</p>
      )}
      <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {desc && <p className="mt-3 text-base leading-7 sm:mt-4 sm:leading-8 text-ink-soft sm:text-lg">{desc}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, desc }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-5 pt-8 sm:pb-6 sm:pt-16">
      <p className="text-[13px] font-semibold tracking-[0.22em] text-gold">{eyebrow}</p>
      <h1 className="mt-2 text-[34px] font-bold leading-tight tracking-tight sm:mt-4 sm:text-5xl">{title}</h1>
      {desc && (
        <p className="mt-3 max-w-3xl text-pretty text-base leading-7 text-ink-soft sm:mt-5 sm:text-lg sm:leading-8">
          {desc}
        </p>
      )}
    </section>
  );
}
