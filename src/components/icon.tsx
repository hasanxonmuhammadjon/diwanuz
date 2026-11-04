const PATHS: Record<string, React.ReactNode> = {
  heart: <path d="M12 20s-7-4.6-9.2-8.7C1.3 8.3 3 5 6.3 5c2 0 3.2 1 3.9 2.1L12 9l1.8-1.9C14.5 6 15.7 5 17.7 5 21 5 22.7 8.3 21.2 11.3 19 15.4 12 20 12 20z" />,
  "heart-fill": <path fill="currentColor" d="M12 20s-7-4.6-9.2-8.7C1.3 8.3 3 5 6.3 5c2 0 3.2 1 3.9 2.1L12 9l1.8-1.9C14.5 6 15.7 5 17.7 5 21 5 22.7 8.3 21.2 11.3 19 15.4 12 20 12 20z" />,
  bookmark: <path d="M6 4h12v17l-6-4-6 4z" />,
  "bookmark-fill": <path fill="currentColor" d="M6 4h12v17l-6-4-6 4z" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  download: <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" />,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l5 5" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  chevron: <path d="M7 10l5 5 5-5" />,
  comment: <path d="M4 5h16v11H9l-5 4z" />,
  repost: <path d="M7 7h11l-3-3M17 17H6l3 3M18 7v5M6 17v-5" />,
  shuffle: <path d="M3 7h3.5l9 10H20M3 17h3.5l2.5-2.8M13 8.8 15.5 7H20M18 4l3 3-3 3M18 14l3 3-3 3" />,
  scroll: <path d="M7 4h11v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-1h11v1a3 3 0 0 0 3 3M7 4a2 2 0 0 0-2 2v10M10 8h5M10 12h5" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5" /></>,
  trash: <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />,
  book: <path d="M4 5.5C6.5 4.3 9.5 4.3 12 6c2.5-1.7 5.5-1.7 8-.5V19c-2.5-1.2-5.5-1.2-8 .5-2.5-1.7-5.5-1.7-8-.5zM12 6v13.5" />,
  quote: <path d="M9 7c-3 1-5 3.5-5 7v3h6v-6H7c0-1.5 1-3 2-3zM19 7c-3 1-5 3.5-5 7v3h6v-6h-3c0-1.5 1-3 2-3z" />,
  feather: <path d="M20 4c-6 0-11 3-13 8l-2 8 8-2c5-2 8-7 8-13zM5 20l9-9" />,
};

export function Icon({ name, size = 18, className = "" }: { name: keyof typeof PATHS | string; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
