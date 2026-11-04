import { portraitOf } from "@/lib/portraits";

const TONES = ["#5f2a27", "#7a3b2f", "#976d57", "#51301f", "#8a4b34", "#6b4a3a", "#a4553c", "#4a2a1b"];

function tone(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + (ch.codePointAt(0) ?? 0)) >>> 0;
  return TONES[h % TONES.length];
}

/** A poet's free-licence portrait when one exists, else a monogram in a ring. */
export function Avatar({ name, poet, size = 44 }: { name: string; poet?: string; size?: number }) {
  const portrait = portraitOf(poet);
  if (portrait) {
    return (
      <img
        src={portrait}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        className="inline-block shrink-0 rounded-full object-cover object-top ring-2 ring-[#f0ece8]/70"
        style={{ width: size, height: size }}
      />
    );
  }
  const letter = [...name.replace(/^[^\p{L}]+/u, "")][0]?.toUpperCase() ?? "?";
  return (
    <span
      aria-hidden="true"
      className="inline-grid shrink-0 place-items-center rounded-full font-serif font-bold text-[#fff8f3] ring-2 ring-[#f0ece8]/70"
      style={{ width: size, height: size, background: tone(name), fontSize: size * 0.42 }}
    >
      {letter}
    </span>
  );
}
