import Link from "next/link";
import { HomeLive, HeroSearch, MyCountry } from "@/components/home-live";
import { Icon } from "@/components/icon";
import { Avatar } from "@/components/avatar";
import { Flag } from "@/components/flag";
import { activeEras, activeTopics, allCountries, allLines, corpusStats, getPoem, getPoet, POEMS, POETS, poemsOf, seededShuffle, toOldLines } from "@/lib/corpus";
import { Verse } from "@/components/verse";

const FEATURED_POETS = ["alisher-navoiy", "zahiriddin-muhammad-bobur", "boborahim-mashrab", "abai-qunanbaiuly", "yunus-emre", "mehemmed-fuzuli", "magtymguly-pyragy", "gabdulla-tukay"];

export default function Home() {
  const stats = corpusStats();
  const countries = allCountries();
  const eras = activeEras();
  const topics = activeTopics().slice(0, 12);
  const heroPoets = [...FEATURED_POETS.flatMap((s) => (getPoet(s) ? [getPoet(s)!] : [])), ...POETS].filter((p, i, a) => a.indexOf(p) === i).slice(0, 6);
  // One well-spread sample: the same poet never takes two cards.
  const picks = seededShuffle(POEMS, "tanlangan").filter((p, i, a) => a.findIndex((x) => x.poet === p.poet) === i).slice(0, 4);
  const spotlight = [...POETS].sort((a, b) => poemsOf(b.slug).length - poemsOf(a.slug).length).slice(0, 8);
  const dayPoem = getPoem(seededShuffle(POEMS, "kun").find((p) => allLines(p).length >= 6)?.slug ?? "");
  const dayPoet = dayPoem && getPoet(dayPoem.poet);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden text-center" style={{ background: "#2a1d18" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/manuscripts/navoiy-berlin-4054-p2.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 blur-[1px]" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(58,35,28,.82), rgba(35,22,18,.92))" }} />
        <div className="relative mx-auto max-w-3xl px-4 py-16 sm:py-24">
          <p className="mx-auto w-fit rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs text-[#f7efe9]">Turkiy xalqlar she'riyati kutubxonasi</p>
          <h1 className="mt-5 font-serif text-4xl !text-[#fff8f3] sm:text-6xl">Turkiy she'riyatning yagona uyi</h1>
          <p className="mt-4 text-[#f7efe9]/85">
            {stats.languages} ta turkiy tilda, {stats.poets} shoirning {stats.poems.toLocaleString("en-US")} ta she'ri. Barchasini eski yozuvda ham o'qing.
          </p>
          <HeroSearch />
          <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-[#f7efe9]/85">
            {heroPoets.map((p) => (
              <Link key={p.slug} href={`/shoir/${p.slug}`} className="border-b border-white/30 hover:text-white">{p.nameUz}</Link>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a href="/tasodifiy" className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20">
              <Icon name="shuffle" size={16} /> Tasodifiy she'r
            </a>
            <Link href="/oqish" className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-[#7a3b2f] to-[#cd6d51] px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110">
              <Icon name="scroll" size={16} /> Qo'lyozma o'qish
            </Link>
          </div>
        </div>
      </section>

      <MyCountry />

      {/* Moods */}
      <section className="bg-cream-2 px-4 py-14">
        <h2 className="section-title justify-center">Kayfiyatingizni toping</h2>
        <ul className="mx-auto mt-8 grid max-w-[1040px] grid-cols-2 gap-3 md:grid-cols-4">
          {topics.map((t) => (
            <li key={t.slug}>
              <Link href={`/mavzu/${t.slug}`} className="block rounded-md border border-rail bg-paper px-4 py-3.5 text-center text-sm font-medium text-ink-2 transition-colors hover:border-sand-2 hover:text-navy">
                {t.mood}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center"><Link href="/mavzular" className="text-sm text-gold hover:underline">Barchasini ko'rish</Link></p>
      </section>

      {/* Peoples and eras */}
      <section className="mx-auto grid max-w-[1180px] gap-12 px-4 py-14 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <h2 className="section-title">Turkiy davlatlar</h2>
            <Link href="/davlatlar" className="text-sm text-gold hover:underline">Barchasi</Link>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-2">
            {countries.filter((c) => c.kind === "davlat" || c.poems > 0).map((c) => (
              <li key={c.slug} className="border-b border-rail">
                <Link href={`/davlat/${c.slug}`} className="flex items-center justify-between gap-2 py-2.5 text-ink-2 hover:text-navy">
                  <span className="flex min-w-0 items-center gap-2.5"><Flag slug={c.slug} height={16} /><span className="truncate">{c.name}</span></span>
                  <span className="text-xs text-ink-3 tabular-nums">{c.poems}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="flex items-center justify-between">
            <h2 className="section-title">Adabiy davrlar</h2>
            <Link href="/shoirlar/davrlar" className="text-sm text-gold hover:underline">Barchasi</Link>
          </div>
          <ul className="mt-5 grid gap-x-6 sm:grid-cols-2">
            {eras.map((e) => (
              <li key={e.slug} className="border-b border-rail">
                <Link href={`/davr/${e.slug}`} className="flex items-baseline justify-between gap-2 py-2.5 text-ink-2 hover:text-navy">
                  <span>{e.name}</span>
                  <span className="text-xs text-ink-3 tabular-nums">{e.poets}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Community */}
      <section className="mx-auto max-w-[1180px] px-4">
        <div className="card grid items-center gap-8 p-8 sm:p-12 md:grid-cols-2">
          <div>
            <p className="w-fit rounded border border-sand-2 px-2 py-0.5 text-xs text-gold">Yangi</p>
            <h2 className="mt-3 font-serif text-4xl">Jamoaga qo'shiling</h2>
            <p className="mt-3 leading-relaxed text-ink-2">
              Shoirga obuna bo'ling — uning baytlari lentangizda chiqadi. O'z she'rlaringizni ulashing, baytlarni saqlang, boshqa o'quvchilar bilan fikr almashing.
            </p>
            <Link href="/jamoa" className="btn btn-navy mt-5 !rounded-full">Jamoani ochish</Link>
          </div>
          {dayPoem && dayPoet && (
            <div className="rounded-lg bg-cream-2 p-6">
              <div className="card rotate-[-1deg] p-6 shadow-md">
                <div className="flex items-center gap-3">
                  <Avatar name={dayPoet.nameUz} poet={dayPoet.slug} size={38} />
                  <p className="text-sm font-semibold text-navy">{dayPoet.nameUz}</p>
                </div>
                <Verse lines={allLines(dayPoem).slice(0, 2)} old={toOldLines(allLines(dayPoem).slice(0, 2), dayPoem.language)} language={dayPoem.language} className="verse mt-3 text-center text-lg leading-loose" />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Picks */}
      <section className="mx-auto max-w-[1180px] px-4 pt-14">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Tanlangan she'rlar</h2>
          <Link href="/sherlar" className="text-sm text-gold hover:underline">Barchasi</Link>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {picks.map((p) => {
            const poet = getPoet(p.poet);
            return (
              <li key={p.slug} className="card flex flex-col p-5">
                <Link href={`/sher/${p.slug}`} className="font-serif font-bold text-navy hover:underline">{p.title}</Link>
                <Verse lines={allLines(p).slice(0, 3)} old={toOldLines(allLines(p).slice(0, 3), p.language)} language={p.language} className="verse mt-3 flex-1 space-y-1 text-center text-[0.95rem] leading-relaxed text-ink-2" />
                <div className="mt-4 flex items-center gap-2 border-t border-rail pt-3 text-xs text-ink-3">
                  <Avatar name={poet?.nameUz ?? "?"} poet={p.poet} size={28} />
                  <Link href={`/shoir/${p.poet}`} className="truncate hover:text-navy">{poet?.nameUz}</Link>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <HomeLive
        spotlight={spotlight.map((p) => ({ slug: p.slug, name: p.nameUz, poems: poemsOf(p.slug).length }))}
      />

      {/* Poem of the day */}
      {dayPoem && dayPoet && (
        <section className="px-4 pt-14">
          <div className="mx-auto max-w-[1180px] rounded-lg bg-cream-2 px-6 py-12 text-center">
            <h2 className="section-title justify-center">Kun she'ri</h2>
            <Verse lines={allLines(dayPoem).slice(0, 6)} old={toOldLines(allLines(dayPoem).slice(0, 6), dayPoem.language)} language={dayPoem.language} className="verse mx-auto mt-6 max-w-2xl space-y-1 text-xl leading-loose" />
            <p className="mt-4 text-sm text-ink-3">
              <Link href={`/shoir/${dayPoet.slug}`} className="hover:text-navy">{dayPoet.nameUz}</Link> · {dayPoem.title}
            </p>
            <Link href={`/sher/${dayPoem.slug}`} className="btn btn-navy mt-5 !rounded-full text-sm">To'liq o'qish</Link>
          </div>
        </section>
      )}

      {/* Services */}
      <section className="mx-auto max-w-[1180px] px-4 pt-14">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Qo'shimcha xizmatlar</h2>
          <Link href="/xizmatlar" className="text-sm text-gold hover:underline">Barchasi</Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { href: "/oqish", icon: "scroll", t: "Qo'lyozma o'qish", d: "Arab yozuvidagi qo'lyozma rasmini yuklang — AI uni o'qib, lotin yozuviga o'giradi." },
            { href: "/aruz", icon: "feather", t: "Aruz skaneri", d: "Baytni hijolarga ajratadi va mumtoz vaznini aniqlaydi." },
            { href: "/lugat", icon: "quote", t: "She'riy lug'at", d: "Eski so'zlarning ma'nosi va she'rlardagi jonli namunalari." },
          ].map((s) => (
            <Link key={s.href} href={s.href} className="card block p-6 transition-colors hover:border-sand-2">
              <span className="text-gold"><Icon name={s.icon} size={24} /></span>
              <h3 className="mt-3 font-serif text-xl">{s.t}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">{s.d}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
