export const SITE_NAME = "Turkiy Devon";

export const NAV = [
  {
    label: "Shoirlar",
    href: "/shoirlar",
    items: [
      { href: "/davlatlar", label: "Davlatlar bo'yicha" },
      { href: "/shoirlar/xalqlar", label: "Xalqlar bo'yicha" },
      { href: "/shoirlar/davrlar", label: "Davrlar bo'yicha" },
      { href: "/shoirlar/jamoa", label: "Jamoa shoirlari" },
      { href: "/shoirlar/shoiralar", label: "Shoiralar" },
      { href: "/shoirlar/erkaklar", label: "Shoirlar" },
      { href: "/shoirlar", label: "Barcha shoirlar" },
    ],
  },
  {
    label: "She'rlar",
    href: "/sherlar",
    items: [
      { href: "/mavzular", label: "Mavzu bo'yicha" },
      { href: "/vaznlar", label: "Vazn bo'yicha" },
      { href: "/qofiyalar", label: "Qofiya bo'yicha" },
      { href: "/sherlar", label: "Barcha she'rlar" },
    ],
  },
  {
    label: "Iqtiboslar",
    href: "/iqtiboslar",
    items: [
      { href: "/iqtiboslar", label: "Barcha iqtiboslar" },
      { href: "/iqtiboslar#mavzular", label: "Iqtibos mavzulari" },
    ],
  },
  { href: "/kitob", label: "Kitoblar", badge: "Yangi" },
  { href: "/lugat", label: "She'riy lug'at" },
  { href: "/jamoa", label: "Jamoa" },
  {
    label: "Loyihalar",
    href: "/loyihalar",
    items: [
      { href: "/loyihalar/yozuv", label: "Yozuv o'girgich" },
      { href: "/oqish", label: "Qo'lyozma o'qish" },
      { href: "/kitob", label: "Navoiy kutubxonasi" },
      { href: "/lugat/navoiy", label: "Navoiy lug'ati" },
      { href: "/qolyozmalar", label: "Qo'lyozmalar to'plami" },
      { href: "/aruz", label: "Aruz skaneri" },
      { href: "/dataset", label: "Ochiq dataset" },
    ],
  },
] as const;
