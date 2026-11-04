import { Icon } from "./icon";

// Flags live in public/flags. Peoples without one agreed, uncontested flag get a neutral globe.
const WITH_FLAG = new Set([
  "ozbekiston", "turkiya", "ozarbayjon", "qozogiston", "qirgiziston", "turkmaniston",
  "tatariston", "boshqirdiston", "qoraqalpogiston", "qrim", "gagauziya", "chuvashiya",
  "saxa", "tuva", "oltoy", "xakasiya",
]);

export function Flag({ slug, height = 18 }: { slug: string; height?: number }) {
  const width = Math.round(height * 1.5);
  if (!WITH_FLAG.has(slug)) {
    return (
      <span aria-hidden="true" className="inline-grid shrink-0 place-items-center rounded-[3px] bg-cream-3 text-ink-3" style={{ width, height }}>
        <Icon name="globe" size={Math.round(height * 0.75)} />
      </span>
    );
  }
  return (
    <img
      src={`/flags/${slug}.png`}
      alt=""
      width={width}
      height={height}
      loading="lazy"
      className="shrink-0 rounded-[3px] object-cover ring-1 ring-black/10"
      style={{ width, height }}
    />
  );
}
