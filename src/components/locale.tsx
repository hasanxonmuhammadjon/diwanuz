"use client";

// Interface translation for static pages. Pages render Uzbek; for other languages this
// swaps text after hydration using public/i18n/<code>.json. Verse and names are left alone.

import { useEffect } from "react";

export const LOCALES = [
  { code: "uz", name: "O'zbekcha" },
  { code: "tr", name: "Türkçe" },
  { code: "az", name: "Azərbaycanca" },
  { code: "kk", name: "Қазақша" },
  { code: "ky", name: "Кыргызча" },
  { code: "tk", name: "Türkmençe" },
  { code: "tt", name: "Татарча" },
  { code: "ru", name: "Русский" },
  { code: "en", name: "English" },
];

const KEY = "ui";

export function currentLocale(): string {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved;
  } catch {
    return "uz";
  }
  // English browsers are common everywhere here, so they say little about the reader; they keep the default.
  const browser = navigator.language.slice(0, 2).toLowerCase();
  return browser !== "en" && LOCALES.some((l) => l.code === browser) ? browser : "uz";
}

export function setLocale(code: string) {
  try {
    localStorage.setItem(KEY, code);
  } catch {
    // Private mode: nothing to persist.
  }
  window.location.reload();
}

const SKIP = "script,style,textarea,input,select.no-i18n,.verse,.nastaliq,.arabic,[data-noi18n]";
const ATTRS = ["placeholder", "aria-label", "title", "alt"];

const patterns = new WeakMap<Record<string, string>, { re: RegExp; value: string }[]>();

function patternsOf(dict: Record<string, string>) {
  let list = patterns.get(dict);
  if (!list) {
    list = Object.keys(dict)
      .filter((k) => k.includes("{n}") && k !== "{n}")
      .sort((a, b) => b.length - a.length)
      .map((k) => ({
        re: new RegExp(`^${k.split("{n}").map((part) => part.replace(/[.*+?^$()|[\]\\]/g, "\\$&")).join("(.+?)")}$`, "su"),
        value: dict[k],
      }));
    patterns.set(dict, list);
  }
  return list;
}

export function translateString(dict: Record<string, string>, text: string): string | null {
  const core = text.trim();
  if (!core) return null;
  const wrap = (s: string) => text.replace(core, () => s);
  if (dict[core]) return wrap(dict[core]);
  // {n} stands for a number or a name, e.g. "{n} she'r", "{n} she'riyati".
  for (const { re, value } of patternsOf(dict)) {
    const m = core.match(re);
    if (m) {
      let i = 1;
      return wrap(value.replace(/\{n\}/g, () => {
        const part = m[i++] ?? "";
        return dict[part.trim()] ?? part;
      }));
    }
  }
  return null;
}

function translateTree(root: Node, dict: Record<string, string>) {
  const visitText = (node: Text) => {
    if (node.parentElement?.closest(SKIP)) return;
    const next = translateString(dict, node.nodeValue ?? "");
    if (next !== null && next !== node.nodeValue) node.nodeValue = next;
  };
  const visitEl = (el: Element) => {
    if (el.closest(SKIP) && !el.matches("input,textarea")) return;
    for (const attr of ATTRS) {
      const v = el.getAttribute(attr);
      if (v) {
        const next = translateString(dict, v);
        if (next !== null && next !== v) el.setAttribute(attr, next);
      }
    }
  };
  if (root.nodeType === Node.TEXT_NODE) return visitText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  visitEl(root as Element);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n.nodeType === Node.TEXT_NODE) visitText(n as Text);
    else visitEl(n as Element);
  }
}

export function LocaleRuntime() {
  useEffect(() => {
    const code = currentLocale();
    document.documentElement.lang = code;
    if (code === "uz") return;
    let observer: MutationObserver | null = null;
    let live = true;
    fetch(`/i18n/${code}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((dict: Record<string, string> | null) => {
        if (!dict || !live) return;
        translateTree(document.body, dict);
        document.title = translateString(dict, document.title) ?? document.title;
        observer = new MutationObserver((records) => {
          for (const r of records) {
            if (r.type === "characterData") translateTree(r.target, dict);
            if (r.type === "attributes") translateTree(r.target, dict);
            r.addedNodes.forEach((n) => translateTree(n, dict));
          }
        });
        observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      })
      .catch(() => {});
    return () => {
      live = false;
      observer?.disconnect();
    };
  }, []);
  return null;
}
