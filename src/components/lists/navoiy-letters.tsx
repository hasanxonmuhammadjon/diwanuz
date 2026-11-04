import Link from "next/link";

/** Letter pills of the Navoiy dictionary, each with its entry count. */
export function NavoiyLetters({ letters, current }: { letters: { letter: string; count: number }[]; current?: string }) {
  return (
    <nav aria-label="Harflar" className="flex flex-wrap gap-2">
      {letters.map(({ letter, count }) => (
        <Link
          key={letter}
          href={`/lugat/navoiy/${encodeURIComponent(letter)}`}
          aria-current={letter === current ? "page" : undefined}
          className={`inline-flex items-baseline gap-1.5 rounded-full border px-3 py-1 ${letter === current ? "border-gold bg-cream-3 text-navy" : "border-sand text-ink-2 hover:border-sand-2 hover:text-navy"}`}
        >
          <span className="font-serif text-lg font-bold">{letter.toUpperCase()}</span>
          <span className="text-xs tabular-nums text-ink-3">{count}</span>
        </Link>
      ))}
    </nav>
  );
}
