import React, { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Polygon } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/* ============================================================
   Listings.jsx — خانه‌نگار | جستجوی املاک روی نقشه مشهد
   (React + Tailwind CSS + react-leaflet)

   نصب پیش‌نیازها:
     npm i leaflet react-leaflet@4          (برای React 18)
     npm i leaflet react-leaflet@5          (برای React 19)

   - نقشه محدوده مشهد، طرقبه، شاندیز، گلبهار، چناران و اطراف
   - کلیک روی هر ملک ← نقشه به محل آن می‌رود و کارتش باز می‌شود
   - بخش «همه املاک ثبت‌شده روی نقشه» به صورت تمام‌صفحه
   - فیلترها، مرتب‌سازی، ذخیره ملک، حالت روشن/تیره
   - کاملاً رسپانسیو: موبایل با جابه‌جایی لیست/نقشه و فیلتر کشویی
   ============================================================ */

/* ---------------- داده‌ها ----------------
   این آرایه را با داده‌های ثبت‌شده املاک‌دار (API) جایگزین کنید.
   قیمت‌ها به «میلیون تومان» هستند.
------------------------------------------- */
const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

const PROPERTIES = [
  { id: 1, title: "ویلای مدرن با استخر", deal: "sale", type: "villa", city: "شاندیز", district: "ویلاشهر", address: "شاندیز، بلوار ویلاشهر، ویلاشهر ۱۲", lat: 36.3962, lng: 59.2987, price: 38000, area: 450, land: 900, rooms: 4, baths: 3, year: 1401, features: ["parking", "pool", "storage"], image: IMG("photo-1613490493576-7fde63acd811"), days: 1, tag: "ویژه" },
  { id: 2, title: "آپارتمان نوساز قاسم‌آباد", deal: "sale", type: "apartment", city: "مشهد", district: "قاسم‌آباد", address: "مشهد، بلوار امامت، امامت ۲۴", lat: 36.3552, lng: 59.5296, price: 9800, area: 135, rooms: 3, baths: 2, year: 1402, features: ["parking", "elevator", "storage"], image: IMG("photo-1545324418-cc1a3fa10c00"), days: 0 },
  { id: 3, title: "واحد دنج در سجاد", deal: "rent", type: "apartment", city: "مشهد", district: "سجاد", address: "مشهد، بلوار سجاد، حامد شمالی ۵", lat: 36.3178, lng: 59.5762, deposit: 600, rent: 22, area: 110, rooms: 2, baths: 1, year: 1398, features: ["parking", "elevator"], image: IMG("photo-1502672260266-1c1ef2d93688"), days: 2 },
  { id: 4, title: "ویلای باغ طرقبه", deal: "sale", type: "villa", city: "طرقبه", district: "مرکز شهر", address: "طرقبه، بلوار امام رضا، کوچه باغ ۷", lat: 36.3108, lng: 59.3762, price: 24500, area: 280, land: 1200, rooms: 3, baths: 2, year: 1396, features: ["parking", "pool"], image: IMG("photo-1600596542815-ffad4c1539a9"), days: 4, tag: "تور سه‌بعدی" },
  { id: 5, title: "آپارتمان لوکس احمدآباد", deal: "sale", type: "apartment", city: "مشهد", district: "احمدآباد", address: "مشهد، خیابان احمدآباد، عارف ۸", lat: 36.3025, lng: 59.5835, price: 14200, area: 165, rooms: 3, baths: 2, year: 1400, features: ["parking", "elevator", "storage", "furnished"], image: IMG("photo-1600607687939-ce8a6c25118c"), days: 1 },
  { id: 6, title: "مغازه بر بلوار وکیل‌آباد", deal: "rent", type: "commercial", city: "مشهد", district: "وکیل‌آباد", address: "مشهد، بلوار وکیل‌آباد، نبش هنرستان", lat: 36.3402, lng: 59.5062, deposit: 1500, rent: 65, area: 70, rooms: 0, baths: 1, year: 1399, features: ["parking"], image: IMG("photo-1441986300917-64674bd600d8"), days: 6 },
  { id: 7, title: "ویلای کوهپایه گلبهار", deal: "sale", type: "villa", city: "گلبهار", district: "فاز ۲", address: "گلبهار، بلوار شهید چمران، فاز ۲", lat: 36.5186, lng: 59.2125, price: 12800, area: 240, land: 500, rooms: 3, baths: 2, year: 1399, features: ["parking", "storage"], image: IMG("photo-1564013799919-ab600027ffc6"), days: 3 },
  { id: 8, title: "آپارتمان رو به پارک کوهسنگی", deal: "rent", type: "apartment", city: "مشهد", district: "کوهسنگی", address: "مشهد، خیابان کوهسنگی، کوهسنگی ۲۱", lat: 36.2775, lng: 59.5802, deposit: 900, rent: 30, area: 125, rooms: 2, baths: 2, year: 1397, features: ["parking", "elevator", "storage"], image: IMG("photo-1512917774080-9991f1c4c750"), days: 0 },
  { id: 9, title: "زمین مسکونی شاندیز", deal: "sale", type: "land", city: "شاندیز", district: "جاده ویرانی", address: "شاندیز، جاده ویرانی، بعد از میدان", lat: 36.4035, lng: 59.2885, price: 7500, area: 600, rooms: 0, baths: 0, features: [], image: IMG("photo-1500382017468-9049fed747ef"), days: 9 },
  { id: 10, title: "آپارتمان دوخوابه هاشمیه", deal: "sale", type: "apartment", city: "مشهد", district: "هاشمیه", address: "مشهد، بلوار هاشمیه، هاشمیه ۳۲", lat: 36.3385, lng: 59.5455, price: 8600, area: 118, rooms: 2, baths: 1, year: 1401, features: ["parking", "elevator"], image: IMG("photo-1560448204-e02f11c3d0e2"), days: 2 },
  { id: 11, title: "ویلای جاغرق با چشم‌انداز", deal: "rent", type: "villa", city: "طرقبه", district: "جاغرق", address: "طرقبه، روستای جاغرق، کوچه چنار", lat: 36.3355, lng: 59.3255, deposit: 1200, rent: 45, area: 220, land: 700, rooms: 3, baths: 2, year: 1395, features: ["parking", "pool", "furnished"], image: IMG("photo-1580587771525-78b9dba3b914"), days: 5 },
  { id: 12, title: "واحد اداری بلوار سجاد", deal: "sale", type: "commercial", city: "مشهد", district: "سجاد", address: "مشهد، بلوار سجاد، برج تجاری", lat: 36.3205, lng: 59.5705, price: 11500, area: 95, rooms: 0, baths: 1, year: 1400, features: ["parking", "elevator"], image: IMG("photo-1497366216548-37526070297c"), days: 7 },
  { id: 13, title: "آپارتمان نزدیک حرم", deal: "rent", type: "apartment", city: "مشهد", district: "امام رضا", address: "مشهد، خیابان امام رضا، امام رضا ۱۸", lat: 36.2832, lng: 59.6098, deposit: 400, rent: 18, area: 90, rooms: 2, baths: 1, year: 1394, features: ["elevator", "furnished"], image: IMG("photo-1493809842364-78817add7ffb"), days: 1 },
  { id: 14, title: "پنت‌هاوس الهیه", deal: "sale", type: "apartment", city: "مشهد", district: "الهیه", address: "مشهد، بلوار الهیه، الهیه ۱۵", lat: 36.3702, lng: 59.5585, price: 26000, area: 260, rooms: 4, baths: 3, year: 1402, features: ["parking", "elevator", "storage", "pool"], image: IMG("photo-1600585154340-be6161a56a0c"), days: 0, tag: "ویژه" },
  { id: 15, title: "ویلای باغ چناران", deal: "sale", type: "villa", city: "چناران", district: "حاشیه شهر", address: "چناران، جاده رادکان، باغ‌های شمالی", lat: 36.6458, lng: 59.1208, price: 9200, area: 200, land: 1500, rooms: 3, baths: 2, year: 1397, features: ["parking", "storage"], image: IMG("photo-1568605114967-8130f3a36994"), days: 8 },
  { id: 16, title: "آپارتمان سه‌خوابه معلم", deal: "rent", type: "apartment", city: "مشهد", district: "معلم", address: "مشهد، بلوار معلم، معلم ۴۳", lat: 36.3455, lng: 59.5572, deposit: 1000, rent: 28, area: 150, rooms: 3, baths: 2, year: 1399, features: ["parking", "elevator", "storage"], image: IMG("photo-1522708323590-d24dbb6b0267"), days: 3 },
  { id: 17, title: "ویلای دوبلکس گلبهار", deal: "rent", type: "villa", city: "گلبهار", district: "فاز ۱", address: "گلبهار، بلوار امام خمینی، فاز ۱", lat: 36.5248, lng: 59.2252, deposit: 500, rent: 20, area: 210, land: 350, rooms: 4, baths: 2, year: 1398, features: ["parking"], image: IMG("photo-1570129477492-45c003edd2be"), days: 2 },
  { id: 18, title: "زمین تجاری طرقبه", deal: "sale", type: "land", city: "طرقبه", district: "ورودی شهر", address: "طرقبه، بلوار ورودی، روبه‌روی پارک", lat: 36.3062, lng: 59.3852, price: 15000, area: 800, rooms: 0, baths: 0, features: [], image: IMG("photo-1628624747186-a941c476b7ef"), days: 11 },
  { id: 19, title: "آپارتمان پیروزی", deal: "sale", type: "apartment", city: "مشهد", district: "پیروزی", address: "مشهد، بلوار پیروزی، پیروزی ۵۶", lat: 36.2905, lng: 59.5485, price: 6900, area: 105, rooms: 2, baths: 1, year: 1396, features: ["parking", "elevator"], image: IMG("photo-1484154218962-a197022b5858"), days: 4 },
  { id: 20, title: "واحد نورگیر طبرسی", deal: "rent", type: "apartment", city: "مشهد", district: "طبرسی", address: "مشهد، خیابان طبرسی، طبرسی ۲۵", lat: 36.3105, lng: 59.6395, deposit: 300, rent: 14, area: 85, rooms: 2, baths: 1, year: 1393, features: ["storage"], image: IMG("photo-1554995207-c18c203602cb"), days: 5 },
];

const CITIES = [
  { name: "همه محدوده", center: [36.42, 59.4], zoom: 10 },
  { name: "مشهد", center: [36.315, 59.57], zoom: 12 },
  { name: "طرقبه", center: [36.315, 59.365], zoom: 13 },
  { name: "شاندیز", center: [36.398, 59.295], zoom: 14 },
  { name: "گلبهار", center: [36.521, 59.218], zoom: 14 },
  { name: "چناران", center: [36.645, 59.121], zoom: 14 },
];

// محدوده مجاز حرکت نقشه (مشهد و شهرهای اطراف)
const MAX_BOUNDS = [
  [35.95, 58.85],
  [36.85, 59.95],
];

// محدوده تحت پوشش خانه‌نگار
const COVERAGE = [
  [36.71, 59.05], [36.7, 59.22], [36.56, 59.3], [36.46, 59.46], [36.42, 59.68],
  [36.27, 59.74], [36.2, 59.62], [36.24, 59.42], [36.28, 59.3], [36.36, 59.22], [36.5, 59.12], [36.62, 59.02],
];

const TYPES = [
  { id: "villa", label: "ویلا", icon: "home" },
  { id: "apartment", label: "آپارتمان", icon: "building" },
  { id: "commercial", label: "تجاری", icon: "briefcase" },
  { id: "land", label: "زمین", icon: "map" },
];

const FEATURES = [
  { id: "parking", label: "پارکینگ" },
  { id: "elevator", label: "آسانسور" },
  { id: "storage", label: "انباری" },
  { id: "pool", label: "استخر" },
  { id: "furnished", label: "مبله" },
];

const SORTS = [
  { id: "new", label: "جدیدترین" },
  { id: "cheap", label: "ارزان‌ترین" },
  { id: "expensive", label: "گران‌ترین" },
  { id: "area", label: "بیشترین متراژ" },
];

const EMPTY_FILTERS = { deal: "all", types: [], city: "همه محدوده", min: "", max: "", rooms: 0, areaMin: "", areaMax: "", features: [], q: "" };

// نقشه OpenStreetMap بدون نیاز به کلید API (رنگ تم با فیلتر CSS اعمال می‌شود)
const TILES = {
  map: { url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", attr: "&copy; مشارکت‌کنندگان OpenStreetMap" },
  satellite: { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", attr: "&copy; Esri" },
};

/* ---------------- کمکی‌ها ---------------- */
const fa = (n) => Number(n).toLocaleString("fa-IR");
const money = (m) => (m >= 1000 ? `${fa(+(m / 1000).toFixed(1))} میلیارد` : `${fa(m)} میلیون`);
const mainPrice = (p) => (p.deal === "sale" ? p.price : p.deposit);
const pinLabel = (p) => (p.deal === "sale" ? money(p.price) : `اجاره ${fa(p.rent)} م`);
const typeLabel = (id) => TYPES.find((x) => x.id === id)?.label;
const daysLabel = (d) => (d === 0 ? "امروز" : d === 1 ? "دیروز" : `${fa(d)} روز پیش`);

/* ---------------- تم ----------------
   پالت مینیمال: سفید گرم + مشکی ذغالی + یک رنگ تأکیدی شامپاینی
-------------------------------------- */
const THEMES = {
  light: {
    page: "bg-[#F6F5F2] text-[#3A3A3C]",
    heading: "text-[#141416]",
    muted: "text-[#8B8B90]",
    accent: "text-[#9A7646]",
    surface: "bg-white border border-black/[0.05] shadow-[0_1px_2px_rgba(20,20,22,0.04),0_8px_24px_rgba(20,20,22,0.04)]",
    header: "bg-[#F6F5F2]/80 backdrop-blur-xl",
    soft: "bg-[#F1EFEA]",
    softHover: "hover:bg-black/[0.04]",
    field: "border border-black/[0.08] bg-white text-[#141416] placeholder:text-[#A5A5AA] focus-within:border-black/25 focus:border-black/25",
    primary: "bg-[#141416] text-white hover:bg-[#2C2C30]",
    chip: "border border-black/[0.08] bg-white text-[#3A3A3C] hover:border-black/20",
    chipOn: "border border-[#141416] bg-[#141416] text-white",
    ghost: "text-[#3A3A3C] hover:bg-black/[0.04]",
    badge: "bg-[#9A7646]/10 text-[#86663B]",
    overlay: "bg-white/95 backdrop-blur-xl border border-black/[0.05] shadow-[0_10px_30px_rgba(20,20,22,0.12)] text-[#141416]",
    divider: "border-black/[0.06]",
    backdrop: "bg-[#141416]/40 backdrop-blur-[2px]",
    ring: "ring-[1.5px] ring-[#141416]",
    logo: "bg-[#141416] text-white",
  },
  dark: {
    page: "bg-[#0E0E10] text-[#C9C9CD]",
    heading: "text-[#F7F6F3]",
    muted: "text-[#86868C]",
    accent: "text-[#D8BC8E]",
    surface: "bg-[#161618] border border-white/[0.06] shadow-[0_8px_24px_rgba(0,0,0,0.35)]",
    header: "bg-[#0E0E10]/80 backdrop-blur-xl",
    soft: "bg-[#1E1E21]",
    softHover: "hover:bg-white/[0.06]",
    field: "border border-white/[0.08] bg-[#161618] text-[#F7F6F3] placeholder:text-[#6E6E74] focus-within:border-white/25 focus:border-white/25",
    primary: "bg-[#F4F1EA] text-[#141416] hover:bg-white",
    chip: "border border-white/[0.08] bg-[#161618] text-[#C9C9CD] hover:border-white/20",
    chipOn: "border border-[#F4F1EA] bg-[#F4F1EA] text-[#141416]",
    ghost: "text-[#C9C9CD] hover:bg-white/[0.06]",
    badge: "bg-[#D8BC8E]/12 text-[#D8BC8E]",
    overlay: "bg-[#161618]/95 backdrop-blur-xl border border-white/[0.07] shadow-[0_10px_30px_rgba(0,0,0,0.5)] text-[#F7F6F3]",
    divider: "border-white/[0.07]",
    backdrop: "bg-black/60 backdrop-blur-[2px]",
    ring: "ring-[1.5px] ring-[#D8BC8E]",
    logo: "bg-[#F4F1EA] text-[#141416]",
  },
};

/* ---------------- آیکون‌ها ---------------- */
const PATHS = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  building: "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4",
  briefcase: "M3 8h18v12H3zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm10 2-4.35-4.35",
  heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z",
  bell: "M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
  filter: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  bed: "M2 18V8M2 14h20v4M22 18v-5a3 3 0 0 0-3-3h-8v4M6 11.5a1.5 1.5 0 1 0 0-.01",
  bath: "M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V5a2 2 0 0 1 3.5-1.3M7 20l-1 2M17 20l1 2",
  area: "M4 4h16v16H4zM4 9h5M15 4v5M20 15h-5M9 20v-5",
  pin: "M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  close: "M18 6 6 18M6 6l12 12",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  layers: "m12 3 9 5-9 5-9-5zM3 13l9 5 9-5",
  locate: "M12 2v3M12 19v3M2 12h3M19 12h3M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  expand: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  route: "M6 19a3 3 0 1 0 0-.01M18 5a3 3 0 1 0 0-.01M6 16V9a4 4 0 0 1 4-4h5M18 8v7a4 4 0 0 1-4 4H9",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z",
  chevron: "m6 9 6 6 6-6",
  arrow: "M19 12H5M11 18l-6-6 6-6",
  check: "M20 6 9 17l-5-5",
  sparkle: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z",
};

const Icon = ({ name, size = 18, strokeWidth = 1.6, className = "", fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

/* ---------------- مارکر قیمت ---------------- */
// در زوم‌های دور، مارکرها به نقطه کوچک تبدیل می‌شوند تا روی هم نیفتند
const pinIcon = (p, { active, mode, compact }) =>
  L.divIcon({
    className: "kn-pin-wrap",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div class="kn-pin ${compact && !active ? "is-dot" : ""} ${active ? "is-active" : ""} ${mode === "all" ? (p.deal === "sale" ? "is-sale" : "is-rent") : ""}"><span>${pinLabel(p)}</span></div>`,
  });

/* ============================================================
   صفحه اصلی
   ============================================================ */
export default function Listings() {
  const [theme, setTheme] = useState(() => (typeof window !== "undefined" && localStorage.getItem("khanehnegar-theme")) || "light");
  const t = THEMES[theme];
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState("new");
  const [saved, setSaved] = useState(() => {
    try { return JSON.parse(localStorage.getItem("khanehnegar-saved") || "[]"); } catch { return []; }
  });
  const [selectedId, setSelectedId] = useState(null);
  const [hoverId, setHoverId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [view, setView] = useState("list"); // موبایل: list | map
  const [showAll, setShowAll] = useState(false); // نمایش همه املاک روی نقشه
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [map, setMap] = useState(null);
  const [layer, setLayer] = useState("map"); // map | satellite
  const [inBounds, setInBounds] = useState(false);
  const [bounds, setBounds] = useState(null);
  const [zoom, setZoom] = useState(11);

  useEffect(() => { localStorage.setItem("khanehnegar-theme", theme); }, [theme]);
  useEffect(() => { localStorage.setItem("khanehnegar-saved", JSON.stringify(saved)); }, [saved]);

  // اندازه نقشه بعد از تغییر چیدمان
  useEffect(() => {
    if (!map) return;
    const id = setTimeout(() => map.invalidateSize(), 260);
    return () => clearTimeout(id);
  }, [map, view, showAll]);

  // نمایش اولیه: همه املاک داخل کادر نقشه
  useEffect(() => {
    if (map) map.fitBounds(L.latLngBounds(PROPERTIES.map((p) => [p.lat, p.lng])), { padding: [50, 50] });
  }, [map]);

  useEffect(() => {
    if (!map) return;
    const update = () => { setBounds(map.getBounds()); setZoom(map.getZoom()); };
    update();
    map.on("moveend", update);
    return () => map.off("moveend", update);
  }, [map]);

  // قفل اسکرول هنگام باز بودن لایه‌های تمام‌صفحه
  useEffect(() => {
    const lock = showAll || filtersOpen || detail || view === "map";
    document.body.style.overflow = lock ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [showAll, filtersOpen, detail, view]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (detail) setDetail(null);
      else if (filtersOpen) setFiltersOpen(false);
      else if (showAll) setShowAll(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail, filtersOpen, showAll]);

  const filtered = useMemo(() => {
    const f = filters;
    let list = PROPERTIES.filter((p) => {
      if (f.deal !== "all" && p.deal !== f.deal) return false;
      if (f.types.length && !f.types.includes(p.type)) return false;
      if (f.city !== "همه محدوده" && p.city !== f.city) return false;
      if (f.min !== "" && mainPrice(p) < Number(f.min)) return false;
      if (f.max !== "" && mainPrice(p) > Number(f.max)) return false;
      if (f.rooms && p.rooms < f.rooms) return false;
      if (f.areaMin !== "" && p.area < Number(f.areaMin)) return false;
      if (f.areaMax !== "" && p.area > Number(f.areaMax)) return false;
      if (f.features.length && !f.features.every((x) => p.features.includes(x))) return false;
      if (f.q.trim()) {
        const q = f.q.trim();
        if (![p.title, p.address, p.district, p.city].some((s) => s.includes(q))) return false;
      }
      return true;
    });
    const by = {
      new: (a, b) => a.days - b.days,
      cheap: (a, b) => mainPrice(a) - mainPrice(b),
      expensive: (a, b) => mainPrice(b) - mainPrice(a),
      area: (a, b) => b.area - a.area,
    };
    return [...list].sort(by[sort]);
  }, [filters, sort]);

  const listed = useMemo(
    () => (inBounds && bounds ? filtered.filter((p) => bounds.contains([p.lat, p.lng])) : filtered),
    [filtered, inBounds, bounds]
  );

  const markers = showAll ? PROPERTIES : filtered;
  const selected = PROPERTIES.find((p) => p.id === selectedId) || null;
  const moreFilterCount =
    (filters.min !== "" || filters.max !== "") + (filters.rooms > 0) + (filters.areaMin !== "" || filters.areaMax !== "") + filters.features.length;
  const activeFilterCount = moreFilterCount + (filters.deal !== "all") + filters.types.length + (filters.city !== "همه محدوده");

  const cityCounts = useMemo(() => {
    const c = {};
    PROPERTIES.forEach((p) => { c[p.city] = (c[p.city] || 0) + 1; });
    return c;
  }, []);

  /* ----- اکشن‌ها ----- */
  const focusProperty = (p) => {
    setSelectedId(p.id);
    setView("map");
    const go = () => map && map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 15), { duration: 1.1 });
    setTimeout(go, view === "map" ? 0 : 300);
  };

  const flyToCity = (name) => {
    const c = CITIES.find((x) => x.name === name);
    setFilters((f) => ({ ...f, city: name }));
    c && map && map.flyTo(c.center, c.zoom, { duration: 1.1 });
  };

  const openShowAll = () => {
    setShowAll(true);
    setSelectedId(null);
    setTimeout(() => {
      if (!map) return;
      map.invalidateSize();
      map.flyToBounds(L.latLngBounds(PROPERTIES.map((p) => [p.lat, p.lng])), { padding: [70, 70], duration: 1.1 });
    }, 320);
  };

  const locateMe = () => {
    if (!navigator.geolocation || !map) return;
    navigator.geolocation.getCurrentPosition((pos) => map.flyTo([pos.coords.latitude, pos.coords.longitude], 15), () => {});
  };

  const toggleSave = (id) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const setF = (patch) => setFilters((f) => ({ ...f, ...patch }));
  const toggleType = (id) => setF({ types: filters.types.includes(id) ? filters.types.filter((x) => x !== id) : [...filters.types, id] });
  const resetAll = () => { setFilters(EMPTY_FILTERS); setInBounds(false); };

  /* ----- چیدمان کانتینر نقشه ----- */
  const mapWrap = showAll
    ? "fixed inset-0 z-[60]"
    : `${view === "map" ? "fixed inset-x-0 top-16 bottom-0 z-30" : "hidden"} lg:sticky lg:inset-auto lg:z-auto lg:block lg:top-20 lg:h-[calc(100dvh-6rem)] lg:rounded-[24px]`;

  const dealTabs = [{ id: "all", l: "همه" }, { id: "sale", l: "خرید" }, { id: "rent", l: "رهن و اجاره" }];

  return (
    <div dir="rtl" className={`min-h-screen w-full overflow-x-hidden font-['Vazirmatn',system-ui,sans-serif] antialiased transition-colors duration-500 ${t.page} ${theme === "dark" ? "kn-dark" : ""}`}>
      <style>{css}</style>

      {/* ---------------- هدر ---------------- */}
      <header className={`sticky top-0 z-40 h-16 ${t.header}`}>
        <div className="mx-auto flex h-full max-w-[1600px] items-center gap-4 px-4 lg:px-8">
          <a href="/" className="flex shrink-0 items-center gap-2.5">
            <span className={`grid h-9 w-9 place-items-center rounded-full ${t.logo}`}>
              <Icon name="home" size={17} />
            </span>
            <span className={`text-[17px] font-extrabold tracking-tight ${t.heading}`}>خانه‌نگار</span>
          </a>

          <label className={`mx-auto hidden h-10 w-full max-w-md items-center gap-2.5 rounded-full px-4 transition md:flex ${t.field}`}>
            <Icon name="search" size={16} className={t.muted} />
            <input value={filters.q} onChange={(e) => setF({ q: e.target.value })} placeholder="جستجوی محله، خیابان یا عنوان ملک" className="w-full bg-transparent text-sm outline-none" />
          </label>

          <div className="mr-auto flex items-center gap-1 md:mr-0">
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="تغییر تم" className={`grid h-10 w-10 place-items-center rounded-full transition ${t.ghost}`}>
              <Icon name={theme === "dark" ? "sun" : "moon"} size={17} />
            </button>
            <button aria-label="اعلان‌ها" className={`relative hidden h-10 w-10 place-items-center rounded-full transition sm:grid ${t.ghost}`}>
              <Icon name="bell" size={17} />
              <span className="absolute right-[11px] top-[10px] h-1.5 w-1.5 rounded-full bg-[#C8A574]" />
            </button>
            <button aria-label="ملک‌های ذخیره‌شده" className={`flex h-10 items-center gap-1.5 rounded-full px-3.5 transition ${t.chip}`}>
              <Icon name="heart" size={15} fill={saved.length ? "currentColor" : "none"} />
              <span className="text-sm font-medium">{fa(saved.length)}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ---------------- نوار فیلتر بالا ---------------- */}
      <div className="mx-auto max-w-[1600px] px-4 pt-2 lg:px-8">
        <label className={`mb-3 flex h-11 items-center gap-2.5 rounded-full px-4 md:hidden ${t.field}`}>
          <Icon name="search" size={16} className={t.muted} />
          <input value={filters.q} onChange={(e) => setF({ q: e.target.value })} placeholder="محله، خیابان یا عنوان ملک" className="w-full bg-transparent text-sm outline-none" />
        </label>

        <div className="kn-scroll -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0">
          <div className={`flex shrink-0 gap-0.5 rounded-full p-1 ${t.soft}`}>
            {dealTabs.map((d) => (
              <button key={d.id} onClick={() => setF({ deal: d.id })} className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition ${filters.deal === d.id ? `${t.chipOn} shadow-sm` : `border border-transparent ${t.muted}`}`}>
                {d.l}
              </button>
            ))}
          </div>

          <PillSelect t={t} value={filters.city} onChange={flyToCity} icon="pin">
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>{c.name}{c.name !== "همه محدوده" ? ` (${fa(cityCounts[c.name] || 0)})` : ""}</option>
            ))}
          </PillSelect>

          <span className={`mx-1 h-6 shrink-0 border-r ${t.divider}`} />

          {TYPES.map((x) => (
            <button key={x.id} onClick={() => toggleType(x.id)} className={`flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium transition ${filters.types.includes(x.id) ? t.chipOn : t.chip}`}>
              <Icon name={x.icon} size={15} /> {x.label}
            </button>
          ))}

          <span className={`mx-1 h-6 shrink-0 border-r ${t.divider}`} />

          <button onClick={() => setFiltersOpen(true)} className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] font-medium transition ${moreFilterCount ? t.chipOn : t.chip}`}>
            <Icon name="filter" size={15} /> فیلترهای بیشتر
            {moreFilterCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] ring-1 ring-current">{fa(moreFilterCount)}</span>}
          </button>

          {activeFilterCount > 0 && (
            <button onClick={resetAll} className={`h-10 shrink-0 px-2 text-[13px] underline-offset-4 hover:underline ${t.muted}`}>پاک کردن</button>
          )}
        </div>
      </div>

      {/* ---------------- بدنه ---------------- */}
      <main className="mx-auto grid max-w-[1600px] gap-6 px-4 pb-28 pt-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:px-8 lg:pb-10">
        {/* لیست */}
        <section className="min-w-0">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className={`text-[22px] font-extrabold tracking-tight sm:text-2xl ${t.heading}`}>
                املاک {filters.city === "همه محدوده" ? "مشهد و اطراف" : filters.city}
              </h1>
              <p className={`mt-1 text-[13px] ${t.muted}`}>{fa(listed.length)} ملک{inBounds ? " در کادر نقشه" : " پیدا شد"}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setInBounds(!inBounds)}
                className={`hidden h-9 items-center gap-2 rounded-full px-3 text-[13px] transition lg:flex ${t.ghost}`}
                aria-pressed={inBounds}
              >
                <span className={`relative h-[18px] w-8 rounded-full transition ${inBounds ? (theme === "dark" ? "bg-[#F4F1EA]" : "bg-[#141416]") : theme === "dark" ? "bg-white/15" : "bg-black/15"}`}>
                  <span className={`absolute top-[2px] h-[14px] w-[14px] rounded-full transition-all ${theme === "dark" && inBounds ? "bg-[#141416]" : "bg-white"} ${inBounds ? "right-[16px]" : "right-[2px]"}`} />
                </span>
                داخل کادر نقشه
              </button>
              <PillSelect t={t} value={sort} onChange={setSort} small>
                {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </PillSelect>
            </div>
          </div>

          {/* بخش نمایش همه املاک روی نقشه */}
          <ShowAllBanner t={t} theme={theme} count={PROPERTIES.length} cities={Object.keys(cityCounts).length} onOpen={openShowAll} />

          {listed.length === 0 ? (
            <div className={`mt-5 rounded-[24px] px-6 py-14 text-center ${t.surface}`}>
              <div className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${t.soft}`}><Icon name="search" size={22} /></div>
              <p className={`mt-4 font-bold ${t.heading}`}>ملکی با این شرایط پیدا نشد</p>
              <p className={`mt-1 text-sm ${t.muted}`}>فیلترها را کمتر کنید یا محدوده نقشه را تغییر دهید.</p>
              <button onClick={resetAll} className={`mt-6 rounded-full px-6 py-2.5 text-sm font-medium ${t.primary}`}>پاک کردن فیلترها</button>
            </div>
          ) : (
            <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
              {listed.map((p) => (
                <PropertyCard
                  key={p.id}
                  p={p}
                  t={t}
                  active={selectedId === p.id}
                  saved={saved.includes(p.id)}
                  onSave={() => toggleSave(p.id)}
                  onMap={() => focusProperty(p)}
                  onDetail={() => setDetail(p)}
                  onHover={setHoverId}
                />
              ))}
            </div>
          )}
        </section>

        {/* نقشه */}
        <section className={`${mapWrap} overflow-hidden`}>
          <div dir="ltr" className={`absolute inset-0 ${layer === "map" ? (theme === "dark" ? "kn-tiles-dark" : "kn-tiles-light") : ""}`}>
            <MapContainer
              ref={setMap}
              center={[36.34, 59.45]}
              zoom={11}
              minZoom={9}
              maxZoom={18}
              maxBounds={MAX_BOUNDS}
              maxBoundsViscosity={0.9}
              zoomControl={false}
              className="h-full w-full"
            >
              <TileLayer key={layer} url={TILES[layer].url} attribution={TILES[layer].attr} maxZoom={19} />
              <Polygon positions={COVERAGE} pathOptions={{ color: theme === "dark" ? "#D8BC8E" : "#141416", weight: 1.2, dashArray: "4 7", fillColor: theme === "dark" ? "#D8BC8E" : "#9A7646", fillOpacity: 0.04 }} />
              {markers.map((p) => (
                <Marker
                  key={p.id}
                  position={[p.lat, p.lng]}
                  icon={pinIcon(p, { active: selectedId === p.id || hoverId === p.id, mode: showAll ? "all" : "filtered", compact: zoom < 12 })}
                  zIndexOffset={selectedId === p.id || hoverId === p.id ? 1000 : 0}
                  eventHandlers={{ click: () => { setSelectedId(p.id); map && map.panTo([p.lat, p.lng]); } }}
                />
              ))}
            </MapContainer>
          </div>

          {/* کنترل‌های بالای نقشه */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
            <div className="pointer-events-auto">
              {showAll ? (
                <div className={`rounded-2xl px-4 py-3 ${t.overlay}`}>
                  <p className="text-[13px] font-bold">همه املاک ثبت‌شده · {fa(PROPERTIES.length)} ملک</p>
                  <div className={`mt-2 flex items-center gap-4 text-xs ${t.muted}`}>
                    <span className="flex items-center gap-1.5"><i className={`h-2 w-2 rounded-full ${theme === "dark" ? "bg-[#F4F1EA]" : "bg-[#141416]"}`} />فروش {fa(PROPERTIES.filter((p) => p.deal === "sale").length)}</span>
                    <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#B08A55]" />اجاره {fa(PROPERTIES.filter((p) => p.deal === "rent").length)}</span>
                  </div>
                </div>
              ) : (
                <button onClick={openShowAll} className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium ${t.overlay}`}>
                  <Icon name="expand" size={14} /> نمایش همه املاک
                </button>
              )}
            </div>
            <div className="pointer-events-auto flex gap-2">
              {showAll && (
                <button onClick={() => setShowAll(false)} className={`flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-medium ${t.overlay}`}>
                  <Icon name="close" size={15} /> بستن
                </button>
              )}
              {!showAll && view === "map" && (
                <button onClick={() => setView("list")} aria-label="بستن نقشه" className={`grid h-10 w-10 place-items-center rounded-full lg:hidden ${t.overlay}`}>
                  <Icon name="close" size={17} />
                </button>
              )}
            </div>
          </div>

          {/* شهرها در حالت تمام‌صفحه */}
          {showAll && (
            <div className="kn-scroll absolute inset-x-3 top-[5.5rem] z-[500] flex gap-1.5 overflow-x-auto sm:inset-x-4 sm:top-[5.75rem]">
              {CITIES.map((c) => (
                <button key={c.name} onClick={() => map && map.flyTo(c.center, c.zoom, { duration: 1.1 })} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${t.overlay}`}>
                  {c.name}{c.name !== "همه محدوده" && <span className={`mr-1 ${t.muted}`}>{fa(cityCounts[c.name] || 0)}</span>}
                </button>
              ))}
            </div>
          )}

          {/* کنترل‌های کناری */}
          <div className="absolute bottom-24 left-3 z-[500] flex flex-col gap-2 sm:bottom-5 sm:left-4">
            <div className={`flex flex-col overflow-hidden rounded-full ${t.overlay}`}>
              <button onClick={() => map && map.zoomIn()} aria-label="بزرگ‌نمایی" className="grid h-10 w-10 place-items-center"><Icon name="plus" size={17} /></button>
              <span className={`mx-2.5 border-t ${t.divider}`} />
              <button onClick={() => map && map.zoomOut()} aria-label="کوچک‌نمایی" className="grid h-10 w-10 place-items-center"><Icon name="minus" size={17} /></button>
            </div>
            <button onClick={locateMe} aria-label="موقعیت من" className={`grid h-10 w-10 place-items-center rounded-full ${t.overlay}`}><Icon name="locate" size={17} /></button>
            <button onClick={() => setLayer(layer === "map" ? "satellite" : "map")} aria-label="تغییر لایه" className={`grid h-10 w-10 place-items-center rounded-full ${t.overlay} ${layer === "satellite" ? t.ring : ""}`}><Icon name="layers" size={17} /></button>
          </div>

          {/* کارت ملک انتخاب‌شده */}
          {selected && (
            <div className={`kn-pop absolute bottom-4 right-3 left-16 z-[500] overflow-hidden rounded-[20px] sm:left-auto sm:right-4 sm:w-[340px] ${t.overlay}`}>
              <div className="flex gap-3 p-2.5">
                <img src={selected.image} alt={selected.title} className="h-[92px] w-[92px] shrink-0 rounded-[14px] object-cover" />
                <div className="flex min-w-0 flex-1 flex-col py-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <Price p={selected} t={t} small />
                    <button onClick={() => setSelectedId(null)} aria-label="بستن" className={`-ml-1 -mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${t.muted} ${t.softHover}`}><Icon name="close" size={14} /></button>
                  </div>
                  <p className="mt-0.5 truncate text-[13px] font-medium">{selected.title}</p>
                  <p className={`truncate text-[11px] ${t.muted}`}>{selected.address}</p>
                  <div className="mt-auto flex gap-1.5 pt-2">
                    <button onClick={() => setDetail(selected)} className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${t.primary}`}>جزئیات</button>
                    <a href={`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`} target="_blank" rel="noreferrer" className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium ${t.chip}`}>
                      <Icon name="route" size={13} /> مسیریابی
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* دکمه جابه‌جایی لیست/نقشه در موبایل */}
      {!showAll && (
        <button
          onClick={() => setView(view === "map" ? "list" : "map")}
          className={`fixed left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-3 text-[13px] font-medium shadow-[0_12px_30px_rgba(0,0,0,0.22)] transition-[bottom] lg:hidden ${t.primary} ${view === "map" && selected ? "bottom-40" : "bottom-6"}`}
        >
          <Icon name={view === "map" ? "list" : "map"} size={16} />
          {view === "map" ? "نمایش لیست" : "نمایش روی نقشه"}
        </button>
      )}

      {/* فیلترهای بیشتر (کشویی) */}
      {filtersOpen && (
        <div className="fixed inset-0 z-[70]">
          <div className={`kn-fade absolute inset-0 ${t.backdrop}`} onClick={() => setFiltersOpen(false)} />
          <div className={`kn-sheet absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-[28px] md:inset-y-3 md:left-3 md:right-auto md:max-h-none md:w-[400px] md:rounded-[28px] ${t.surface}`}>
            <div className="flex items-center justify-between px-6 pb-2 pt-5">
              <p className={`text-lg font-bold ${t.heading}`}>فیلترها</p>
              <button onClick={() => setFiltersOpen(false)} aria-label="بستن" className={`grid h-9 w-9 place-items-center rounded-full ${t.ghost}`}><Icon name="close" size={17} /></button>
            </div>
            <div className="kn-scroll flex-1 overflow-y-auto px-6 pb-4">
              <FilterPanel t={t} theme={theme} filters={filters} setF={setF} />
            </div>
            <div className={`flex items-center gap-3 border-t px-6 py-4 ${t.divider}`}>
              <button onClick={resetAll} className={`px-2 text-sm font-medium underline-offset-4 hover:underline ${t.heading}`}>پاک کردن</button>
              <button onClick={() => setFiltersOpen(false)} className={`mr-auto rounded-full px-6 py-3 text-sm font-medium ${t.primary}`}>نمایش {fa(listed.length)} ملک</button>
            </div>
          </div>
        </div>
      )}

      {/* جزئیات ملک */}
      {detail && (
        <DetailModal
          p={detail}
          t={t}
          saved={saved.includes(detail.id)}
          onSave={() => toggleSave(detail.id)}
          onClose={() => setDetail(null)}
          onMap={() => { const p = detail; setDetail(null); setShowAll(false); focusProperty(p); }}
        />
      )}
    </div>
  );
}

/* ============================================================
   اجزا
   ============================================================ */
function PillSelect({ t, value, onChange, children, icon, small }) {
  return (
    <div className="relative shrink-0">
      {icon && <Icon name={icon} size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${small ? "h-9" : "h-10"} cursor-pointer appearance-none rounded-full pl-9 text-[13px] font-medium outline-none transition ${icon ? "pr-9" : "pr-4"} ${t.chip}`}
      >
        {children}
      </select>
      <Icon name="chevron" size={14} className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${t.muted}`} />
    </div>
  );
}

function Price({ p, t, small }) {
  if (p.deal === "sale")
    return (
      <p className={`${small ? "text-[15px]" : "text-[17px]"} font-extrabold tracking-tight ${t.heading}`}>
        {money(p.price)} <span className={`text-[11px] font-normal ${t.muted}`}>تومان</span>
      </p>
    );
  return (
    <p className={`${small ? "text-[14px]" : "text-[15px]"} font-extrabold tracking-tight ${t.heading}`}>
      {money(p.deposit)} <span className={`text-[11px] font-normal ${t.muted}`}>ودیعه</span>
      <span className={`mx-1.5 font-normal ${t.muted}`}>·</span>
      {fa(p.rent)} م <span className={`text-[11px] font-normal ${t.muted}`}>اجاره</span>
    </p>
  );
}

function Specs({ p, t }) {
  const items = [
    p.rooms > 0 && { icon: "bed", v: `${fa(p.rooms)} خواب` },
    p.baths > 0 && { icon: "bath", v: `${fa(p.baths)} سرویس` },
    { icon: "area", v: `${fa(p.area)} متر` },
  ].filter(Boolean);
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs ${t.muted}`}>
      {items.map((s) => (
        <span key={s.icon} className="flex items-center gap-1.5">
          <Icon name={s.icon} size={14} /> {s.v}
        </span>
      ))}
    </div>
  );
}

function PropertyCard({ p, t, active, saved, onSave, onMap, onDetail, onHover }) {
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onMap}
      onKeyDown={(e) => e.key === "Enter" && onMap()}
      onMouseEnter={() => onHover(p.id)}
      onMouseLeave={() => onHover(null)}
      aria-label={`${p.title} — نمایش روی نقشه`}
      className={`group cursor-pointer overflow-hidden rounded-[22px] p-2 outline-none transition duration-300 hover:-translate-y-0.5 focus-visible:-translate-y-0.5 ${t.surface} ${active ? t.ring : ""}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[16px]">
        <img src={p.image} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#141416] backdrop-blur">{p.deal === "sale" ? "فروش" : "رهن و اجاره"}</span>
          <button onClick={stop(onSave)} aria-label="ذخیره" className={`grid h-8 w-8 place-items-center rounded-full bg-white/90 backdrop-blur transition hover:scale-105 ${saved ? "text-[#B5523B]" : "text-[#141416]"}`}>
            <Icon name="heart" size={15} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
        {p.tag && (
          <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-full bg-[#141416]/70 px-2.5 py-1 text-[11px] text-white backdrop-blur">
            <Icon name="sparkle" size={11} />{p.tag}
          </span>
        )}
        <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#141416] opacity-0 backdrop-blur transition group-hover:opacity-100">
          <Icon name="pin" size={12} /> روی نقشه
        </span>
      </div>

      <div className="px-2 pb-2 pt-3">
        <div className="flex items-baseline justify-between gap-2">
          <Price p={p} t={t} />
          <span className={`shrink-0 text-[11px] ${t.muted}`}>{daysLabel(p.days)}</span>
        </div>
        <h3 className={`mt-1 truncate text-sm font-medium ${t.heading}`}>{p.title}</h3>
        <p className={`mt-0.5 truncate text-xs ${t.muted}`}>{typeLabel(p.type)} · {p.city}، {p.district}</p>
        <div className={`mt-3 flex items-center justify-between gap-2 border-t pt-3 ${t.divider}`}>
          <Specs p={p} t={t} />
          <button onClick={stop(onDetail)} className={`flex shrink-0 items-center gap-1 text-xs font-medium ${t.heading} hover:opacity-70`}>
            جزئیات <Icon name="arrow" size={13} />
          </button>
        </div>
      </div>
    </article>
  );
}

function ShowAllBanner({ t, theme, count, cities, onOpen }) {
  return (
    <button
      onClick={onOpen}
      className={`group flex w-full items-center gap-4 rounded-[22px] p-3 text-right transition ${t.surface} hover:-translate-y-0.5`}
    >
      <span className="kn-mini-map relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-[14px] sm:h-16 sm:w-20" data-theme={theme}>
        <Icon name="map" size={20} className={t.heading} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-bold ${t.heading}`}>نقشه همه املاک ثبت‌شده</span>
        <span className={`mt-0.5 block truncate text-xs ${t.muted}`}>{fa(count)} ملک در {fa(cities)} شهر · مشهد، طرقبه، شاندیز، گلبهار و چناران</span>
      </span>
      <span className={`hidden shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-medium sm:flex ${t.primary}`}>
        مشاهده <Icon name="arrow" size={14} />
      </span>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full sm:hidden ${t.primary}`}><Icon name="arrow" size={15} /></span>
    </button>
  );
}

function FilterPanel({ t, theme, filters, setF }) {
  const toggle = (key, id) => setF({ [key]: filters[key].includes(id) ? filters[key].filter((x) => x !== id) : [...filters[key], id] });
  const Block = ({ title, children }) => (
    <div className={`border-b py-5 last:border-0 ${t.divider}`}>
      <p className={`mb-3 text-sm font-bold ${t.heading}`}>{title}</p>
      {children}
    </div>
  );
  const field = `h-11 w-full rounded-xl px-3.5 text-sm outline-none ${t.field}`;
  return (
    <div>
      <Block title={`${filters.deal === "rent" ? "ودیعه" : "قیمت"} (میلیون تومان)`}>
        <div className="flex items-center gap-2">
          <input inputMode="numeric" value={filters.min} onChange={(e) => setF({ min: e.target.value.replace(/\D/g, "") })} placeholder="حداقل" className={field} />
          <span className={t.muted}>–</span>
          <input inputMode="numeric" value={filters.max} onChange={(e) => setF({ max: e.target.value.replace(/\D/g, "") })} placeholder="حداکثر" className={field} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[[0, 5000], [5000, 10000], [10000, 20000], [20000, ""]].map(([a, b]) => {
            const on = filters.min === String(a || "") && filters.max === String(b);
            return (
              <button key={a} onClick={() => setF({ min: String(a || ""), max: String(b) })} className={`rounded-full px-3 py-1.5 text-xs transition ${on ? t.chipOn : t.chip}`}>
                {b === "" ? `بالای ${money(a)}` : a === 0 ? `تا ${money(b)}` : `${money(a)} تا ${money(b)}`}
              </button>
            );
          })}
        </div>
      </Block>

      <Block title="تعداد خواب">
        <div className={`grid grid-cols-6 gap-1 rounded-full p-1 ${t.soft}`}>
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setF({ rooms: n })} className={`rounded-full py-2 text-[13px] transition ${filters.rooms === n ? `${t.chipOn} shadow-sm` : `border border-transparent ${t.muted}`}`}>
              {n === 0 ? "همه" : `${fa(n)}${n === 5 ? "+" : ""}`}
            </button>
          ))}
        </div>
      </Block>

      <Block title="متراژ (متر مربع)">
        <div className="flex items-center gap-2">
          <input inputMode="numeric" value={filters.areaMin} onChange={(e) => setF({ areaMin: e.target.value.replace(/\D/g, "") })} placeholder="حداقل" className={field} />
          <span className={t.muted}>–</span>
          <input inputMode="numeric" value={filters.areaMax} onChange={(e) => setF({ areaMax: e.target.value.replace(/\D/g, "") })} placeholder="حداکثر" className={field} />
        </div>
      </Block>

      <Block title="امکانات">
        <div className="flex flex-wrap gap-2">
          {FEATURES.map((x) => {
            const on = filters.features.includes(x.id);
            return (
              <button key={x.id} onClick={() => toggle("features", x.id)} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] transition ${on ? t.chipOn : t.chip}`}>
                {on && <Icon name="check" size={13} />} {x.label}
              </button>
            );
          })}
        </div>
      </Block>
    </div>
  );
}

function DetailModal({ p, t, saved, onSave, onClose, onMap }) {
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <div className={`kn-fade absolute inset-0 ${t.backdrop}`} onClick={onClose} />
      <div className={`kn-sheet kn-scroll relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] sm:rounded-[28px] ${t.surface}`}>
        <div className="relative p-2 pb-0">
          <img src={p.image} alt={p.title} className="h-60 w-full rounded-[22px] object-cover sm:h-80" />
          <div className="absolute inset-x-5 top-5 flex justify-between">
            <button onClick={onClose} aria-label="بستن" className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#141416] backdrop-blur"><Icon name="close" size={17} /></button>
            <button onClick={onSave} aria-label="ذخیره" className={`grid h-10 w-10 place-items-center rounded-full bg-white/90 backdrop-blur ${saved ? "text-[#B5523B]" : "text-[#141416]"}`}>
              <Icon name="heart" size={17} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
        <div className="space-y-6 p-6 sm:p-7">
          <div>
            <p className={`text-xs ${t.muted}`}>{typeLabel(p.type)} · {p.deal === "sale" ? "فروش" : "رهن و اجاره"} · {daysLabel(p.days)}</p>
            <h2 className={`mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl ${t.heading}`}>{p.title}</h2>
            <p className={`mt-1.5 flex items-center gap-1 text-sm ${t.muted}`}><Icon name="pin" size={14} /> {p.address}</p>
          </div>
          <Price p={p} t={t} />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { l: "متراژ", v: `${fa(p.area)} متر` },
              p.land && { l: "زمین", v: `${fa(p.land)} متر` },
              p.rooms > 0 && { l: "خواب", v: fa(p.rooms) },
              p.baths > 0 && { l: "سرویس", v: fa(p.baths) },
              p.year && { l: "سال ساخت", v: fa(p.year).replace(/٬/g, "") },
            ].filter(Boolean).slice(0, 4).map((s) => (
              <div key={s.l} className={`rounded-2xl px-4 py-3.5 ${t.soft}`}>
                <p className={`text-[11px] ${t.muted}`}>{s.l}</p>
                <p className={`mt-0.5 font-bold ${t.heading}`}>{s.v}</p>
              </div>
            ))}
          </div>
          {p.features.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {p.features.map((f) => (
                <span key={f} className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs ${t.soft}`}><Icon name="check" size={12} />{FEATURES.find((x) => x.id === f)?.label}</span>
              ))}
            </div>
          )}
          <div className="flex flex-col gap-2 sm:flex-row">
            <a href="tel:05100000000" className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-medium ${t.primary}`}><Icon name="phone" size={15} /> تماس با مشاور</a>
            <button onClick={onMap} className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-medium ${t.chip}`}><Icon name="pin" size={15} /> نمایش روی نقشه</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- استایل‌های نقشه و انیمیشن ---------------- */
const css = `
.kn-scroll{scrollbar-width:none}
.kn-scroll::-webkit-scrollbar{display:none}
.leaflet-container{font-family:'Vazirmatn',system-ui,sans-serif;background:#ECEBE7}
.kn-dark .leaflet-container{background:#18181A}
.leaflet-control-attribution{font-size:10px;border-radius:8px 0 0 0;background:rgba(255,255,255,.7)!important}
.kn-pin-wrap{background:none;border:0}
.kn-pin{position:absolute;transform:translate(-50%,-100%);direction:rtl;white-space:nowrap;
  background:#fff;color:#141416;font:700 12px/1 'Vazirmatn',system-ui,sans-serif;letter-spacing:-.01em;
  padding:8px 11px;border-radius:999px;box-shadow:0 1px 2px rgba(0,0,0,.08),0 6px 16px rgba(20,20,22,.16);
  transition:transform .2s ease,background .2s ease,color .2s ease;cursor:pointer}
.kn-pin::after{content:"";position:absolute;left:50%;bottom:-4px;width:8px;height:8px;background:inherit;transform:translateX(-50%) rotate(45deg);border-radius:1px}
.kn-pin:hover{transform:translate(-50%,-100%) scale(1.06)}
.kn-pin.is-active{background:#141416;color:#fff;transform:translate(-50%,-100%) scale(1.1)}
.kn-pin.is-sale{background:#141416;color:#fff}
.kn-pin.is-rent{background:#B08A55;color:#fff}
.kn-pin.is-sale.is-active,.kn-pin.is-rent.is-active{background:#fff;color:#141416;box-shadow:0 0 0 2px #141416,0 8px 20px rgba(0,0,0,.25)}
.kn-pin.is-dot{padding:0;width:14px;height:14px;transform:translate(-50%,-50%);background:#141416;border:2.5px solid #fff}
.kn-pin.is-dot span,.kn-pin.is-dot::after{display:none}
.kn-pin.is-dot:hover{transform:translate(-50%,-50%) scale(1.25)}
.kn-pin.is-dot.is-rent{background:#B08A55}
.kn-dark .kn-pin.is-active{background:#D8BC8E;color:#141416}
.kn-dark .kn-pin.is-sale{background:#F4F1EA;color:#141416}
.kn-dark .kn-pin.is-dot{background:#F4F1EA;border-color:#18181A}
.kn-dark .kn-pin.is-dot.is-rent{background:#B08A55}
.kn-tiles-light .leaflet-tile-pane{filter:grayscale(1) brightness(1.04) contrast(.88)}
.kn-tiles-dark .leaflet-tile-pane{filter:grayscale(1) invert(1) brightness(.78) contrast(.9)}
.kn-mini-map{background:
  linear-gradient(90deg,transparent 47%,rgba(20,20,22,.08) 47% 53%,transparent 53%),
  linear-gradient(0deg,transparent 60%,rgba(20,20,22,.08) 60% 66%,transparent 66%),
  linear-gradient(35deg,transparent 30%,rgba(20,20,22,.06) 30% 36%,transparent 36%),#F1EFEA}
.kn-mini-map[data-theme=dark]{background:
  linear-gradient(90deg,transparent 47%,rgba(255,255,255,.08) 47% 53%,transparent 53%),
  linear-gradient(0deg,transparent 60%,rgba(255,255,255,.08) 60% 66%,transparent 66%),
  linear-gradient(35deg,transparent 30%,rgba(255,255,255,.06) 30% 36%,transparent 36%),#1E1E21}
@keyframes knUp{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}
@keyframes knFade{from{opacity:0}to{opacity:1}}
.kn-sheet{animation:knUp .35s cubic-bezier(.2,.8,.2,1)}
.kn-pop{animation:knUp .3s cubic-bezier(.2,.8,.2,1)}
.kn-fade{animation:knFade .25s ease}
@media (prefers-reduced-motion:reduce){.kn-sheet,.kn-pop,.kn-fade{animation:none}}
`;
