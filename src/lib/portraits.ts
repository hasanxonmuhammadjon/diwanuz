// Poet portraits in public/portraits, all under free licences (public domain, CC0, CC BY, CC BY-SA).
// portrait-slugs.json is tiny and safe to ship to the browser; portraits.json holds the credits.
import slugs from "@/content/corpus/portrait-slugs.json";

const WITH_PORTRAIT = new Set<string>(slugs);

export const portraitOf = (poet?: string) => (poet && WITH_PORTRAIT.has(poet) ? `/portraits/${poet}.jpg` : null);
