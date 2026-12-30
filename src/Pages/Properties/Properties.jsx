import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Polygon, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import apartmentImage from "../../assets/featured-apartment.jpg";
import saadatabadImage from "../../assets/featured-saadatabad.jpg";
import houseImage from "../../assets/home-hero.jpg";
import houseDayImage from "../../assets/home-hero-day.jpg";
import landscapeImage from "../../assets/vision.jpg";

/* ============================================================
   Listings.jsx — خانه‌نگار | جستجوی املاک روی نقشه مشهد
   (React + Tailwind CSS + react-leaflet)

   نصب پیش‌نیازها:
     npm i leaflet react-leaflet@4          (برای React 18)
     npm i leaflet react-leaflet@5          (برای React 19)

   - هدر هماهنگ با Home.jsx + نوار ناوبری پایین در موبایل
   - نوار فیلتر کشویی در دسکتاپ، همه فیلترها داخل دکمه فیلتر در موبایل
   - نقشه مشهد، طرقبه، شاندیز، گلبهار، چناران با خوشه‌بندی، انتخاب منطقه و محله،
     «جستجو در این محدوده» و اسلایدر کارت‌ها روی نقشه در موبایل
   - لیست ملک‌ها به صورت اسلایدر ۲×۲ در تبلت و دسکتاپ
   - شمارش بازدید هر کاربر از هر ملک و پنل مشاوران (?panel=agent)
   - فوتر کامل، حالت روشن/تیره
   ============================================================ */

/* ---------------- اتصال به سرور ----------------
   برای ارسال آمار بازدید به پنل املاک، آدرس API خود را اینجا بگذارید.
   هر بار که کاربری جزئیات ملکی را باز کند، این داده‌ها POST می‌شود:
   { propertyId, propertyTitle, visitorId, name, phone, count, at }
   تا وقتی خالی است، آمار فقط در همین مرورگر (localStorage) نگه داشته می‌شود.
------------------------------------------------- */
const VIEWS_API_URL = "";
const AGENT_PHONE = "05100000000";

/* ---------------- داده‌ها ----------------
   این آرایه را با داده‌های ثبت‌شده املاک‌دار (API) جایگزین کنید.
   قیمت‌ها به «میلیون تومان» هستند.
------------------------------------------- */
const PROPERTY_IMAGES = {
  "photo-1613490493576-7fde63acd811": houseDayImage,
  "photo-1545324418-cc1a3fa10c00": apartmentImage,
  "photo-1502672260266-1c1ef2d93688": saadatabadImage,
  "photo-1600596542815-ffad4c1539a9": houseImage,
  "photo-1600607687939-ce8a6c25118c": apartmentImage,
  "photo-1441986300917-64674bd600d8": saadatabadImage,
  "photo-1564013799919-ab600027ffc6": houseDayImage,
  "photo-1512917774080-9991f1c4c750": saadatabadImage,
  "photo-1500382017468-9049fed747ef": landscapeImage,
  "photo-1560448204-e02f11c3d0e2": apartmentImage,
  "photo-1580587771525-78b9dba3b914": houseImage,
  "photo-1497366216548-37526070297c": saadatabadImage,
  "photo-1493809842364-78817add7ffb": apartmentImage,
  "photo-1600585154340-be6161a56a0c": houseDayImage,
  "photo-1568605114967-8130f3a36994": houseImage,
  "photo-1522708323590-d24dbb6b0267": apartmentImage,
  "photo-1570129477492-45c003edd2be": houseDayImage,
  "photo-1628624747186-a941c476b7ef": landscapeImage,
  "photo-1484154218962-a197022b5858": saadatabadImage,
  "photo-1554995207-c18c203602cb": apartmentImage,
};
const IMG = (id) => PROPERTY_IMAGES[id] || apartmentImage;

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

// محله‌ها برای انتخاب سریع روی نقشه (از روی داده‌ها ساخته می‌شود)
const NEIGHBORHOODS = Object.values(
  PROPERTIES.reduce((acc, p) => {
    const k = `${p.city}|${p.district}`;
    if (!acc[k]) acc[k] = { name: p.district, city: p.city, lat: 0, lng: 0, count: 0 };
    acc[k].lat += p.lat; acc[k].lng += p.lng; acc[k].count += 1;
    return acc;
  }, {})
).map((n) => ({ ...n, lat: n.lat / n.count, lng: n.lng / n.count }));

const NAV_LINKS = [
  { label: "خانه", icon: "home", href: "/" },
  { label: "خرید ملک", icon: "search", deal: "sale" },
  { label: "اجاره", icon: "building", deal: "rent" },
  { label: "فروش ملک", icon: "layers", href: "#sell" },
  { label: "تماس با ما", icon: "mail", href: "#contact" },
];

const QUICK_LINKS = [
  { label: "خانه", icon: "home" },
  { label: "خرید ملک", icon: "search" },
  { label: "اجاره", icon: "building" },
  { label: "ملک‌های ذخیره‌شده", icon: "heart" },
  { label: "پرسش از مشاور", icon: "chat" },
  { label: "فروش ملک", icon: "layers" },
];

// نمونه آمار بازدید کاربران (برای نمایش پنل مشاور؛ با داده‌های سرور جایگزین شود)
const SAMPLE_VIEWS = [
  { visitorId: "v1", name: "علی محمدی", phone: "09151234567", propertyId: 1, count: 7, last: "۲ ساعت پیش" },
  { visitorId: "v2", name: "سارا رضایی", phone: "09157654321", propertyId: 14, count: 5, last: "امروز" },
  { visitorId: "v3", name: "مهدی کریمی", phone: "09359876543", propertyId: 1, count: 2, last: "دیروز" },
  { visitorId: "v4", name: "نرگس احمدی", phone: "09123456789", propertyId: 4, count: 4, last: "امروز" },
  { visitorId: "v5", name: "حسین یزدانی", phone: "09381112233", propertyId: 8, count: 3, last: "۳ روز پیش" },
  { visitorId: "v2", name: "سارا رضایی", phone: "09157654321", propertyId: 5, count: 2, last: "دیروز" },
  { visitorId: "v6", name: "مریم توکلی", phone: "09154445566", propertyId: 11, count: 6, last: "۵ ساعت پیش" },
];

/* ---------------- کمکی‌ها ---------------- */
const fa = (n) => Number(n).toLocaleString("fa-IR");
const money = (m) => (m >= 1000 ? `${fa(+(m / 1000).toFixed(1))} میلیارد` : `${fa(m)} میلیون`);
const mainPrice = (p) => (p.deal === "sale" ? p.price : p.deposit);
const pinLabel = (p) => (p.deal === "sale" ? money(p.price) : `اجاره ${fa(p.rent)} م`);
const typeLabel = (id) => TYPES.find((x) => x.id === id)?.label;
const daysLabel = (d) => (d === 0 ? "امروز" : d === 1 ? "دیروز" : `${fa(d)} روز پیش`);
const chunk = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));
const readLS = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } };
const priceSummary = (f) =>
  f.min === "" && f.max === "" ? "هر قیمتی" : f.max === "" ? `از ${money(+f.min)}` : f.min === "" ? `تا ${money(+f.max)}` : `${money(+f.min)} تا ${money(+f.max)}`;

function useMedia(query) {
  const [match, setMatch] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

function MapInstance({ onReady }) {
  const map = useMap();
  useEffect(() => {
    onReady(map);
    return () => onReady(null);
  }, [map, onReady]);
  return null;
}

// ارسال آمار بازدید به سرور املاک (در صورت تنظیم VIEWS_API_URL)
function reportView(payload) {
  if (!VIEWS_API_URL) return;
  fetch(VIEWS_API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true }).catch(() => {});
}

/* ---------------- تم ----------------
   سفید گرم + مشکی ذغالی + شامپاینی
-------------------------------------- */
const THEMES = {
  light: {
    page: "bg-[#f3eee6] text-[#41372e]",
    header: "bg-[#f3eee6]/85 backdrop-blur-xl",
    heading: "text-[#30251d]",
    muted: "text-[#796a5a]",
    accent: "text-[#9a6945]",
    surface: "bg-[#fbf8f2] border border-[#76583f]/10 shadow-[0_10px_30px_rgba(58,42,28,0.07)]",
    glass: "bg-[#fbf8f2]/80 backdrop-blur-xl backdrop-saturate-150 border border-white/75 shadow-[0_10px_30px_rgba(58,42,28,0.10)]",
    soft: "bg-[#eee6da]",
    softHover: "hover:bg-[#eee5d9]",
    field: "border border-[#76583f]/15 bg-[#f7f1e8] text-[#30251d] placeholder:text-[#9b8a78] focus-within:border-[#a8734c] focus:border-[#a8734c]",
    primary: "bg-[#39291f] text-[#fffaf2] hover:bg-[#503b2b]",
    chip: "border border-[#76583f]/15 bg-[#fbf8f2] text-[#49382a] hover:border-[#9a6945]/40 hover:bg-[#eee5d9]",
    chipOn: "border border-[#39291f] bg-[#39291f] text-[#fffaf2]",
    ghost: "text-[#49382a] hover:bg-[#9a6945]/[0.08]",
    navActive: "bg-[#39291f] text-[#fffaf2] shadow-[0_6px_16px_-6px_rgba(57,41,31,0.5)]",
    navIdle: "text-[#51463b] hover:text-[#39291f] hover:bg-[#9a6945]/[0.08]",
    badge: "bg-[#a8734c]/10 text-[#8a5c3b]",
    overlay: "bg-[#fbf8f2]/95 backdrop-blur-xl border border-[#76583f]/12 shadow-[0_10px_30px_rgba(58,42,28,0.2)] text-[#30251d]",
    divider: "border-[#76583f]/10",
    divideX: "divide-[#624a37]/10",
    backdrop: "bg-[#211811]/45 backdrop-blur-[2px]",
    ring: "ring-[1.5px] ring-[#a8734c]",
    logo: "bg-[#39291f] text-[#fffaf2]",
    segOn: "bg-[#fbf8f2] shadow-[0_6px_20px_-6px_rgba(58,42,28,0.25)]",
    bar: "bg-[#eee6da]",
    barFill: "bg-[#a8734c]",
    footer: "bg-[#fbf8f2] border-t border-[#76583f]/10",
    radialDisc: "border-[#76583f]/10 bg-[#fbf8f2]/85 shadow-[0_24px_60px_rgba(58,42,28,0.18)]",
    radialRing: "border-[#76583f]/15",
    radialItem: "border border-[#76583f]/10 bg-[#fbf8f2] text-[#49382a] hover:bg-[#eee5d9]",
    radialLabel: "text-[#39291f]",
    radialTrigger: "border-white bg-[#fbf8f2]/90 text-[#49382a] shadow-[0_12px_30px_rgba(58,42,28,0.2)]",
  },
  dark: {
    page: "bg-[#17120e] text-[#e9dfd2]",
    header: "bg-[#17120e]/85 backdrop-blur-xl",
    heading: "text-[#fff8ee]",
    muted: "text-[#b6a48f]",
    accent: "text-[#ddb17f]",
    surface: "bg-[rgba(31,24,19,0.78)] border border-[#f1dcc2]/12 shadow-[0_14px_36px_rgba(0,0,0,0.4)]",
    glass: "bg-[rgba(35,27,21,0.72)] backdrop-blur-xl backdrop-saturate-150 border border-[#f1dcc2]/15 shadow-[0_10px_30px_rgba(0,0,0,0.3)]",
    soft: "bg-[#2b221a]",
    softHover: "hover:bg-[#33281f]",
    field: "border border-[#f1dcc2]/15 bg-[#2b221a] text-[#fff8ee] placeholder:text-[#8f7f6d] focus-within:border-[#c29362] focus:border-[#c29362]",
    primary: "bg-[#c29362] text-[#21170f] hover:bg-[#d6aa7c]",
    chip: "border border-[#f1dcc2]/15 bg-[#211a14] text-[#e9dfd2] hover:border-[#c29362]/50 hover:bg-[#2b221a]",
    chipOn: "border border-[#c29362] bg-[#c29362] text-[#21170f]",
    ghost: "text-[#e1d3c3] hover:bg-white/[0.08]",
    navActive: "bg-[#c29362] text-[#21170f]",
    navIdle: "text-[#e1d3c3] hover:text-[#fff8ee] hover:bg-white/[0.08]",
    badge: "bg-[#c29362]/15 text-[#e2b886]",
    overlay: "bg-[#211a14]/95 backdrop-blur-xl border border-[#f1dcc2]/12 shadow-[0_14px_36px_rgba(0,0,0,0.45)] text-[#fff8ee]",
    divider: "border-[#f1dcc2]/10",
    divideX: "divide-[#f1dcc2]/10",
    backdrop: "bg-[#100b07]/75 backdrop-blur-[2px]",
    ring: "ring-[1.5px] ring-[#c29362]",
    logo: "bg-[#c29362] text-[#21170f]",
    segOn: "bg-[#33271e] shadow-[0_6px_20px_-6px_rgba(0,0,0,0.6)]",
    bar: "bg-white/10",
    barFill: "bg-[#c29362]",
    footer: "bg-[#17120e] border-t border-[#f1dcc2]/10",
    radialDisc: "border-[#f1dcc2]/10 bg-[rgba(31,24,19,0.82)] shadow-[0_24px_60px_rgba(0,0,0,0.5)]",
    radialRing: "border-[#f1dcc2]/20",
    radialItem: "border border-[#f1dcc2]/15 bg-white/10 text-[#fff8ee] hover:bg-white/20",
    radialLabel: "text-[#fff8ee]",
    radialTrigger: "border-[#f1dcc2]/30 bg-[rgba(31,24,19,0.82)] text-[#fff8ee] shadow-[0_12px_30px_rgba(0,0,0,0.4)]",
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
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  moon: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z",
  filter: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  bed: "M2 18V8M2 14h20v4M22 18v-5a3 3 0 0 0-3-3h-8v4M6 11.5a1.5 1.5 0 1 0 0-.01",
  bath: "M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V5a2 2 0 0 1 3.5-1.3M7 20l-1 2M17 20l1 2",
  area: "M4 4h16v16H4zM4 9h5M15 4v5M20 15h-5M9 20v-5",
  pin: "M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  close: "M18 6 6 18M6 6l12 12",
  dots: "M7 7h.01M17 7h.01M7 17h.01M17 17h.01",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  layers: "m12 3 9 5-9 5-9-5zM3 13l9 5 9-5",
  locate: "M12 2v3M12 19v3M2 12h3M19 12h3M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  expand: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  route: "M6 19a3 3 0 1 0 0-.01M18 5a3 3 0 1 0 0-.01M6 16V9a4 4 0 0 1 4-4h5M18 8v7a4 4 0 0 1-4 4H9",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z",
  chevron: "m6 9 6 6 6-6",
  chevL: "m15 18-6-6 6-6",
  chevR: "m9 18 6-6-6-6",
  arrow: "M19 12H5M11 18l-6-6 6-6",
  check: "M20 6 9 17l-5-5",
  sparkle: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  mail: "M3 5h18v14H3zM3 7l9 6 9-6",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  flame: "M12 22c4 0 7-3 7-7 0-3-2-6-4-8 0 3-2 4-3 4 0-3-1-6-4-9 0 4-3 6-3 11 0 5 3 9 7 9z",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM17.5 6.5h.01",
  telegram: "M21 4 3 11l6 2 2 6 3-4 5 4zM9 13l12-9",
  chat: "M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12z",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
};

const Icon = ({ name, size = 18, strokeWidth = 1.6, className = "", fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

/* ---------------- مارکرها ---------------- */
const pinIcon = (p, { active, mode }) =>
  L.divIcon({
    className: "kn-pin-wrap",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div class="kn-pin ${active ? "is-active" : ""} ${mode === "all" ? (p.deal === "sale" ? "is-sale" : "is-rent") : ""}"><span>${pinLabel(p)}</span></div>`,
  });

const clusterIcon = (n, active) =>
  L.divIcon({
    className: "kn-pin-wrap",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div class="kn-cluster ${active ? "is-active" : ""}" style="--s:${Math.min(56, 34 + n * 3)}px"><span>${fa(n)}</span></div>`,
  });

/* ============================================================
   صفحه اصلی
   ============================================================ */
export default function Listings() {
  const [theme, setTheme] = useState(() => (typeof window !== "undefined" && localStorage.getItem("khanehnegar-theme")) || "light");
  const t = THEMES[theme];
  const isDark = theme === "dark";
  const isLg = useMedia("(min-width: 1024px)");
  const isSm = useMedia("(min-width: 640px)");

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState("new");
  const [saved, setSaved] = useState(() => readLS("khanehnegar-saved", []));
  const [views, setViews] = useState(() => readLS("khanehnegar-views", {})); // { propertyId: count }
  const [visitor, setVisitor] = useState(() => readLS("khanehnegar-visitor", null));
  const [selectedId, setSelectedId] = useState(null);
  const [hoverId, setHoverId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [view, setView] = useState("list"); // موبایل: list | map
  const [showAll, setShowAll] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [activeQuick, setActiveQuick] = useState("خانه");
  const [agentOpen, setAgentOpen] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("panel") === "agent");
  const [regionOpen, setRegionOpen] = useState(false);
  const [map, setMap] = useState(null);
  const [layer, setLayer] = useState("map");
  const [inBounds, setInBounds] = useState(false);
  const [moved, setMoved] = useState(false);
  const [bounds, setBounds] = useState(null);
  const [zoom, setZoom] = useState(11);

  useEffect(() => {
    localStorage.setItem("khanehnegar-theme", theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);
  useEffect(() => { localStorage.setItem("khanehnegar-saved", JSON.stringify(saved)); }, [saved]);
  useEffect(() => { localStorage.setItem("khanehnegar-views", JSON.stringify(views)); }, [views]);
  useEffect(() => { visitor && localStorage.setItem("khanehnegar-visitor", JSON.stringify(visitor)); }, [visitor]);

  // اندازه نقشه بعد از تغییر چیدمان
  useEffect(() => {
    if (!map) return;
    const id = setTimeout(() => {
      map.invalidateSize();
      // اگر نقشه هنگام بارگذاری پنهان بوده، حالا که دیده می‌شود کل محدوده را نشان بده
      const size = map.getSize();
      if (!fittedRef.current && size.x > 0 && size.y > 0) {
        map.fitBounds(L.latLngBounds(PROPERTIES.map((p) => [p.lat, p.lng])), { padding: [50, 50] });
        fittedRef.current = true;
      }
    }, 260);
    return () => clearTimeout(id);
  }, [map, view, showAll, isLg]);
  const fittedRef = useRef(false);

  useEffect(() => {
    if (!map) return;
    const update = () => { setBounds(map.getBounds()); setZoom(map.getZoom()); };
    const userMoved = () => setMoved(true);
    update();
    map.on("moveend", update);
    map.on("dragend", userMoved);
    const el = map.getContainer();
    el.addEventListener("wheel", userMoved, { passive: true });
    el.addEventListener("touchend", userMoved, { passive: true });
    return () => {
      map.off("moveend", update);
      map.off("dragend", userMoved);
      el.removeEventListener("wheel", userMoved);
      el.removeEventListener("touchend", userMoved);
    };
  }, [map]);

  // قفل اسکرول هنگام باز بودن لایه‌های تمام‌صفحه
  useEffect(() => {
    const lock = showAll || sheetOpen || detail || agentOpen || (view === "map" && !isLg);
    document.body.style.overflow = lock ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [showAll, sheetOpen, detail, view, isLg, agentOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (detail) setDetail(null);
      else if (agentOpen) setAgentOpen(false);
      else if (sheetOpen) setSheetOpen(false);
      else if (regionOpen) setRegionOpen(false);
      else if (showAll) setShowAll(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail, sheetOpen, showAll, agentOpen, regionOpen]);

  const filtered = useMemo(() => {
    const f = filters;
    const list = PROPERTIES.filter((p) => {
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

  const markers = showAll ? PROPERTIES : listed;
  const selected = PROPERTIES.find((p) => p.id === selectedId) || null;
  const moreCount = (filters.areaMin !== "" || filters.areaMax !== "") + filters.features.length;
  const activeCount =
    moreCount + (filters.deal !== "all") + filters.types.length + (filters.city !== "همه محدوده") +
    (filters.min !== "" || filters.max !== "") + (filters.rooms > 0) + inBounds;

  const cityCounts = useMemo(() => {
    const c = {};
    PROPERTIES.forEach((p) => { c[p.city] = (c[p.city] || 0) + 1; });
    return c;
  }, []);

  // خوشه‌بندی مارکرها بر اساس فاصله روی صفحه
  const clusters = useMemo(() => {
    const single = (p) => ({ key: `p${p.id}`, items: [p], lat: p.lat, lng: p.lng });
    if (!map || zoom >= 15) return markers.map(single);
    const cell = 84;
    const groups = new Map();
    const solo = [];
    markers.forEach((p) => {
      if (p.id === selectedId) return solo.push(single(p));
      const pt = map.project([p.lat, p.lng], zoom);
      const k = `${Math.floor(pt.x / cell)}:${Math.floor(pt.y / cell)}`;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(p);
    });
    return [
      ...solo,
      ...[...groups.values()].map((items) =>
        items.length === 1
          ? single(items[0])
          : { key: `c${items.map((i) => i.id).join("-")}`, items, lat: items.reduce((s, i) => s + i.lat, 0) / items.length, lng: items.reduce((s, i) => s + i.lng, 0) / items.length }
      ),
    ];
  }, [map, markers, zoom, selectedId]);

  /* ----- اکشن‌ها ----- */
  const setF = (patch) => setFilters((f) => ({ ...f, ...patch }));
  const resetAll = () => { setFilters(EMPTY_FILTERS); setInBounds(false); };
  const toggleSave = (id) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const focusProperty = (p, { switchView = true } = {}) => {
    setSelectedId(p.id);
    if (switchView) setView("map");
    const go = () => map && map.flyTo([p.lat, p.lng], Math.max(map.getZoom(), 15), { duration: 1 });
    setTimeout(go, view === "map" || isLg ? 0 : 300);
  };

  const flyTo = (center, z) => { setMoved(false); map && map.flyTo(center, z, { duration: 1.1 }); };
  const flyToCity = (name) => {
    const c = CITIES.find((x) => x.name === name);
    setF({ city: name });
    c && flyTo(c.center, c.zoom);
  };

  const openShowAll = () => {
    setShowAll(true);
    setSelectedId(null);
    setRegionOpen(false);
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

  // شمارش بازدید: هر بار که جزئیات ملک باز شود
  const openDetail = (p) => {
    const count = (views[p.id] || 0) + 1;
    setViews((v) => ({ ...v, [p.id]: count }));
    setDetail(p);
    reportView({
      propertyId: p.id,
      propertyTitle: p.title,
      visitorId: visitor?.id || null,
      name: visitor?.name || null,
      phone: visitor?.phone || null,
      count,
      at: new Date().toISOString(),
    });
  };

  const saveVisitor = (data) => {
    const v = { id: visitor?.id || `v-${Date.now().toString(36)}`, ...data };
    setVisitor(v);
    // ارسال بازدیدهای قبلی این کاربر به همراه مشخصاتش
    Object.entries(views).forEach(([id, count]) => {
      const p = PROPERTIES.find((x) => x.id === Number(id));
      p && reportView({ propertyId: p.id, propertyTitle: p.title, visitorId: v.id, name: v.name, phone: v.phone, count, at: new Date().toISOString() });
    });
  };

  const onNav = (link) => {
    if (link.deal) setF({ deal: link.deal });
    if (link.href) window.location.href = link.href;
  };
  const activeNav = filters.deal === "rent" ? "اجاره" : "خرید ملک";

  /* ----- چیدمان کانتینر نقشه ----- */
  const mapWrap = showAll
    ? "fixed inset-0 z-[60]"
    : `${view === "map" ? "fixed inset-x-0 top-16 bottom-0 z-30" : "hidden"} lg:sticky lg:inset-auto lg:z-auto lg:block lg:top-[84px] lg:h-[calc(100dvh-104px)] lg:rounded-[28px] lg:border ${t.divider}`;
  const mobileMap = !isLg && (view === "map" || showAll);
  const carouselItems = showAll ? PROPERTIES : listed;

  return (
    <div dir="rtl" className={`relative isolate min-h-screen w-full overflow-x-clip font-['Vazirmatn',system-ui,sans-serif] antialiased transition-colors duration-500 ${t.page} ${isDark ? "kn-dark" : ""}`}>
      <style>{css}</style>
      <div aria-hidden="true" className="kn-bg pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px]" />

      {/* ---------------- هدر (هماهنگ با صفحه اصلی) ---------------- */}
      <header className={`sticky top-0 z-40 h-16 transition-colors ${t.header}`}>
        <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-3 px-4 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-8">
          <a href="/" aria-label="خانه‌نگار، صفحه اصلی" className="flex items-center gap-2.5">
            <span className={`grid h-10 w-10 place-items-center rounded-2xl shadow-md ${t.logo}`}>
              <Icon name="building" size={19} />
            </span>
            <span className={`whitespace-nowrap text-base font-bold ${t.heading}`}>خانه‌نگار</span>
          </a>

          <nav aria-label="منوی اصلی" className={`hidden gap-1 rounded-full p-1.5 md:flex ${t.glass}`}>
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href || "#"}
                aria-current={activeNav === link.label ? "page" : undefined}
                onClick={(e) => { if (link.deal) { e.preventDefault(); onNav(link); } }}
                className={`rounded-full px-3.5 py-2 text-[13px] transition-colors duration-300 lg:px-5 ${activeNav === link.label ? t.navActive : t.navIdle}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center justify-end gap-2">
            <ThemeToggle isDark={isDark} onToggle={() => setTheme(isDark ? "light" : "dark")} t={t} />
            <button aria-label="ملک‌های ذخیره‌شده" title="ذخیره‌شده‌ها" className={`relative grid h-10 w-10 place-items-center rounded-full transition hover:scale-105 ${t.glass}`}>
              <Icon name="heart" size={17} fill={saved.length ? "currentColor" : "none"} />
              {saved.length > 0 && <span className={`absolute -left-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-bold ${t.primary}`}>{fa(saved.length)}</span>}
            </button>
            <Link to="/user" aria-label="حساب کاربری" title={visitor ? visitor.name : "حساب کاربری"} className={`grid h-10 w-10 place-items-center rounded-full transition hover:scale-105 ${t.glass}`}>
              {visitor ? <span className={`text-sm font-bold ${t.heading}`}>{visitor.name.trim()[0]}</span> : <Icon name="user" size={18} />}
            </Link>
          </div>
        </div>
      </header>

      {/* ---------------- عنوان و فیلترها ---------------- */}
      <section className="mx-auto max-w-[1600px] px-4 pt-6 lg:px-8 lg:pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={`flex items-center gap-2 text-xs font-medium ${t.accent}`}>
              <span className="h-px w-6 bg-current" /> خراسان رضوی · مشهد و اطراف
            </p>
            <h1 className={`mt-2 text-[26px] font-extrabold leading-tight tracking-tight sm:text-[32px] ${t.heading}`}>
              خانه‌ای که دنبالش هستید، <span className={`block font-light sm:inline ${t.muted}`}>روی نقشه</span>
            </h1>
          </div>
          <div className={`hidden rounded-full p-1 lg:flex ${t.soft}`}>
            {[{ id: "all", l: "همه" }, { id: "sale", l: "خرید" }, { id: "rent", l: "رهن و اجاره" }].map((d) => (
              <button key={d.id} onClick={() => setF({ deal: d.id })} className={`rounded-full px-5 py-2 text-[13px] font-medium transition ${filters.deal === d.id ? `${t.segOn} ${t.heading}` : t.muted}`}>
                {d.l}
              </button>
            ))}
          </div>
        </div>

        {/* دسکتاپ: نوار فیلتر */}
        {isLg ? (
          <FilterBar t={t} filters={filters} setF={setF} flyToCity={flyToCity} cityCounts={cityCounts} moreCount={moreCount} onMore={() => setSheetOpen(true)} />
        ) : (
          /* موبایل و تبلت: جستجو + دکمه فیلتر */
          <div className="mt-5 flex items-center gap-2">
            <label className={`flex h-12 flex-1 items-center gap-2.5 rounded-full px-4 ${t.field} shadow-[0_8px_24px_-14px_rgba(57,41,31,0.2)]`}>
              <Icon name="search" size={17} className={t.muted} />
              <input value={filters.q} onChange={(e) => setF({ q: e.target.value })} placeholder="محله، خیابان یا عنوان ملک" className="w-full bg-transparent text-sm outline-none" />
              {filters.q && <button onClick={() => setF({ q: "" })} aria-label="پاک کردن" className={t.muted}><Icon name="close" size={15} /></button>}
            </label>
            <button onClick={() => setSheetOpen(true)} aria-label="فیلترها" className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-full ${t.primary}`}>
              <Icon name="filter" size={18} />
              {activeCount > 0 && <span className={`absolute -left-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white px-1 text-[10px] font-bold text-white ${isDark ? "bg-[#c29362]" : "bg-[#a8734c]"}`}>{fa(activeCount)}</span>}
            </button>
          </div>
        )}

        {/* فیلترهای فعال */}
        {activeCount > 0 && (
          <div className="kn-scroll -mx-4 mt-3 flex items-center gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            <ActiveChips t={t} filters={filters} setF={setF} inBounds={inBounds} clearBounds={() => setInBounds(false)} />
            <button onClick={resetAll} className={`shrink-0 px-2 text-xs underline-offset-4 hover:underline ${t.muted}`}>پاک کردن همه</button>
          </div>
        )}
      </section>

      {/* ---------------- بدنه ---------------- */}
      <main className="mx-auto grid max-w-[1600px] gap-6 px-4 pb-12 pt-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:px-8">
        {/* لیست */}
        <section className="min-w-0">
          <ShowAllBanner t={t} isDark={isDark} count={PROPERTIES.length} cities={Object.keys(cityCounts).length} onOpen={openShowAll} />

          {listed.length === 0 ? (
            <div className={`mt-5 rounded-[28px] px-6 py-16 text-center ${t.surface}`}>
              <div className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${t.soft}`}><Icon name="search" size={22} /></div>
              <p className={`mt-4 font-bold ${t.heading}`}>ملکی با این شرایط پیدا نشد</p>
              <p className={`mt-1 text-sm ${t.muted}`}>فیلترها را کمتر کنید یا محدوده نقشه را تغییر دهید.</p>
              <button onClick={resetAll} className={`mt-6 rounded-full px-6 py-2.5 text-sm font-medium ${t.primary}`}>پاک کردن فیلترها</button>
            </div>
          ) : (
            <ListingSlider
              t={t}
              items={listed}
              paged={isSm}
              sort={sort}
              setSort={setSort}
              renderCard={(p) => (
                <PropertyCard
                  key={p.id}
                  p={p}
                  t={t}
                  active={selectedId === p.id}
                  saved={saved.includes(p.id)}
                  onSave={() => toggleSave(p.id)}
                  onMap={() => focusProperty(p)}
                  onDetail={() => openDetail(p)}
                  onHover={setHoverId}
                />
              )}
            />
          )}
        </section>

        {/* نقشه */}
        <section className={`${mapWrap} overflow-hidden`}>
          <div dir="ltr" className={`absolute inset-0 ${layer === "map" ? (isDark ? "kn-tiles-dark" : "kn-tiles-light") : ""}`}>
            <MapContainer center={[36.34, 59.45]} zoom={11} minZoom={9} maxZoom={18} maxBounds={MAX_BOUNDS} maxBoundsViscosity={0.9} zoomControl={false} className="h-full w-full">
              <MapInstance onReady={setMap} />
              <TileLayer key={layer} url={TILES[layer].url} attribution={TILES[layer].attr} maxZoom={19} />
              <Polygon positions={COVERAGE} interactive={false} pathOptions={{ color: isDark ? "#c29362" : "#39291f", weight: 1.2, dashArray: "4 7", fillColor: isDark ? "#c29362" : "#a8734c", fillOpacity: 0.04 }} />
              {clusters.map((c) => {
                if (c.items.length === 1) {
                  const p = c.items[0];
                  const on = selectedId === p.id || hoverId === p.id;
                  return (
                    <Marker
                      key={c.key}
                      position={[p.lat, p.lng]}
                      icon={pinIcon(p, { active: on, mode: showAll ? "all" : "filtered" })}
                      zIndexOffset={on ? 1000 : 0}
                      eventHandlers={{ click: () => { setSelectedId(p.id); map && map.panTo([p.lat, p.lng]); } }}
                    />
                  );
                }
                const on = c.items.some((p) => p.id === hoverId);
                return (
                  <Marker
                    key={c.key}
                    position={[c.lat, c.lng]}
                    icon={clusterIcon(c.items.length, on)}
                    zIndexOffset={on ? 900 : 100}
                    eventHandlers={{ click: () => map && map.flyToBounds(L.latLngBounds(c.items.map((p) => [p.lat, p.lng])), { padding: [90, 90], maxZoom: 16, duration: 0.9 }) }}
                  />
                );
              })}
            </MapContainer>
          </div>

          {/* نوار بالای نقشه */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
            <div className="pointer-events-auto relative">
              <button onClick={() => setRegionOpen(!regionOpen)} aria-expanded={regionOpen} className={`flex h-11 items-center gap-2 rounded-full pl-3 pr-4 text-[13px] font-medium ${t.overlay}`}>
                <Icon name="target" size={16} />
                <span className="max-w-[140px] truncate">{filters.city === "همه محدوده" ? "مناطق و محله‌ها" : filters.city}</span>
                <Icon name="chevron" size={14} className={`transition ${regionOpen ? "rotate-180" : ""}`} />
              </button>
              {regionOpen && (
                <RegionPanel
                  t={t}
                  cityCounts={cityCounts}
                  current={filters.city}
                  onCity={(c) => { flyToCity(c.name); setRegionOpen(false); }}
                  onHood={(n) => { setF({ city: n.city }); flyTo([n.lat, n.lng], 15); setRegionOpen(false); }}
                />
              )}
            </div>
            <div className="pointer-events-auto flex items-start gap-2">
              {showAll ? (
                <>
                  <div className={`hidden rounded-full px-4 py-3 text-xs sm:flex sm:items-center sm:gap-4 ${t.overlay}`}>
                    <span className="font-bold">{fa(PROPERTIES.length)} ملک ثبت‌شده</span>
                    <span className="flex items-center gap-1.5"><i className={`h-2 w-2 rounded-full ${isDark ? "bg-[#f1e4d3]" : "bg-[#39291f]"}`} />فروش</span>
                    <span className="flex items-center gap-1.5"><i className={`h-2 w-2 rounded-full ${isDark ? "bg-[#c29362]" : "bg-[#a8734c]"}`} />اجاره</span>
                  </div>
                  <button onClick={() => setShowAll(false)} className={`flex h-11 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium ${t.overlay}`}>
                    <Icon name="close" size={15} /> بستن
                  </button>
                </>
              ) : (
                <>
                  <button onClick={openShowAll} className={`hidden h-11 items-center gap-2 rounded-full px-4 text-[13px] font-medium sm:flex ${t.overlay}`}>
                    <Icon name="expand" size={14} /> همه املاک
                  </button>
                  {view === "map" && (
                    <button onClick={() => setView("list")} className={`flex h-11 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium lg:hidden ${t.primary} shadow-lg`}>
                      <Icon name="list" size={16} /> لیست
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* شهرها */}
          <div className="kn-scroll absolute inset-x-0 top-[64px] z-[400] flex gap-1.5 overflow-x-auto px-3 sm:top-[72px] sm:px-4">
            {CITIES.map((c) => (
              <button key={c.name} onClick={() => flyToCity(c.name)} className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${filters.city === c.name ? t.chipOn : t.overlay}`}>
                {c.name}
                {c.name !== "همه محدوده" && <span className="mr-1 opacity-60">{fa(cityCounts[c.name] || 0)}</span>}
              </button>
            ))}
          </div>

          {/* جستجو در این محدوده */}
          {(moved || inBounds) && !showAll && (
            <div className="pointer-events-none absolute inset-x-0 top-[108px] z-[450] flex justify-center sm:top-[118px]">
              {inBounds && !moved ? (
                <button onClick={() => setInBounds(false)} className={`kn-pop pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium ${t.overlay}`}>
                  <Icon name="check" size={14} /> نمایش ملک‌های همین محدوده <Icon name="close" size={13} className={t.muted} />
                </button>
              ) : (
                <button onClick={() => { setInBounds(true); setMoved(false); }} className={`kn-pop pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium shadow-lg ${t.primary}`}>
                  <Icon name="search" size={14} /> جستجو در این محدوده
                </button>
              )}
            </div>
          )}

          {/* کنترل‌های کناری */}
          <div className={`absolute left-3 z-[500] flex flex-col gap-2 sm:left-4 ${mobileMap ? "top-[160px]" : "bottom-5"} lg:bottom-5 lg:top-auto`}>
            <div className={`flex flex-col overflow-hidden rounded-full ${t.overlay}`}>
              <button onClick={() => map && map.zoomIn()} aria-label="بزرگ‌نمایی" className="grid h-10 w-10 place-items-center"><Icon name="plus" size={17} /></button>
              <span className={`mx-2.5 border-t ${t.divider}`} />
              <button onClick={() => map && map.zoomOut()} aria-label="کوچک‌نمایی" className="grid h-10 w-10 place-items-center"><Icon name="minus" size={17} /></button>
            </div>
            <button onClick={locateMe} aria-label="موقعیت من" title="موقعیت من" className={`grid h-10 w-10 place-items-center rounded-full ${t.overlay}`}><Icon name="locate" size={17} /></button>
            <button onClick={() => setLayer(layer === "map" ? "satellite" : "map")} aria-label="تغییر لایه" title={layer === "map" ? "نمای ماهواره" : "نمای نقشه"} className={`grid h-10 w-10 place-items-center rounded-full ${t.overlay} ${layer === "satellite" ? t.ring : ""}`}><Icon name="layers" size={17} /></button>
          </div>

          {/* دسکتاپ: کارت ملک انتخاب‌شده */}
          {selected && isLg && (
            <div className={`kn-pop absolute bottom-5 right-4 z-[500] w-[350px] overflow-hidden rounded-[22px] ${t.overlay}`}>
              <MiniCard p={selected} t={t} onDetail={() => openDetail(selected)} onClose={() => setSelectedId(null)} />
            </div>
          )}

          {/* موبایل: اسلایدر کارت‌ها روی نقشه */}
          {mobileMap && carouselItems.length > 0 && (
            <MapCarousel
              t={t}
              items={carouselItems}
              selectedId={selectedId}
              bottom={showAll ? "bottom-4" : "bottom-[92px]"}
              onActive={(p) => { setSelectedId(p.id); map && map.panTo([p.lat, p.lng], { animate: true }); }}
              onDetail={openDetail}
            />
          )}
        </section>
      </main>

      {/* دکمه نمایش نقشه در موبایل */}
      {!showAll && view === "list" && (
        <button
          onClick={() => setView("map")}
          className={`fixed bottom-[92px] md:bottom-6 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-3 text-[13px] font-medium shadow-[0_12px_30px_rgba(0,0,0,0.25)] lg:hidden ${t.primary}`}
        >
          <Icon name="map" size={16} /> نمایش روی نقشه
        </button>
      )}

      <Footer t={t} isDark={isDark} onCity={(name) => { flyToCity(name); window.scrollTo({ top: 0, behavior: "smooth" }); }} onAgent={() => setAgentOpen(true)} />

      {/* موبایل: نوار ناوبری پایین (مثل صفحه اصلی) */}
      {!showAll && <RadialMenu active={activeQuick} onSelect={setActiveQuick} t={t} />}
      {!showAll && <BottomNav t={t} active={activeNav} onSelect={onNav} />}

      {/* فیلترها: شیت موبایل / کشوی دسکتاپ */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[70]">
          <div className={`kn-fade absolute inset-0 ${t.backdrop}`} onClick={() => setSheetOpen(false)} />
          <div className={`kn-sheet absolute inset-x-0 bottom-0 flex max-h-[90dvh] flex-col rounded-t-[28px] md:inset-y-3 md:left-3 md:right-auto md:max-h-none md:w-[420px] md:rounded-[28px] ${t.surface}`}>
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-current opacity-15 md:hidden" />
            <div className="flex items-center justify-between px-6 pb-1 pt-4">
              <p className={`text-lg font-bold ${t.heading}`}>{isLg ? "فیلترهای بیشتر" : "فیلترها"}</p>
              <button onClick={() => setSheetOpen(false)} aria-label="بستن" className={`grid h-9 w-9 place-items-center rounded-full ${t.ghost}`}><Icon name="close" size={17} /></button>
            </div>
            <div className="kn-scroll flex-1 overflow-y-auto px-6 pb-4">
              <FilterPanel t={t} filters={filters} setF={setF} full={!isLg} cityCounts={cityCounts} flyToCity={flyToCity} sort={sort} setSort={setSort} inBounds={inBounds} setInBounds={setInBounds} />
            </div>
            <div className={`flex items-center gap-3 border-t px-6 py-4 ${t.divider}`}>
              <button onClick={resetAll} className={`px-2 text-sm font-medium underline-offset-4 hover:underline ${t.heading}`}>پاک کردن</button>
              <button onClick={() => setSheetOpen(false)} className={`mr-auto rounded-full px-7 py-3 text-sm font-medium ${t.primary}`}>نمایش {fa(listed.length)} ملک</button>
            </div>
          </div>
        </div>
      )}

      {detail && (
        <DetailModal
          p={detail}
          t={t}
          myViews={views[detail.id] || 0}
          visitor={visitor}
          onSaveVisitor={saveVisitor}
          saved={saved.includes(detail.id)}
          onSave={() => toggleSave(detail.id)}
          onClose={() => setDetail(null)}
          onMap={() => { const p = detail; setDetail(null); setShowAll(false); focusProperty(p); }}
        />
      )}

      {agentOpen && <AgentPanel t={t} visitor={visitor} views={views} onClose={() => setAgentOpen(false)} />}
    </div>
  );
}

/* ============================================================
   اجزا
   ============================================================ */
function RadialMenu({ active, onSelect, t }) {
  const [open, setOpen] = useState(false);
  const isMobile = useMedia("(max-width: 767px)");
  const radius = isMobile ? 88 : 92;
  const shift = isMobile ? { x: 100, y: -150 } : { x: 100, y: 0 };

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="بستن منوی سریع"
          onClick={() => setOpen(false)}
          className={`fixed inset-0 z-40 cursor-default backdrop-blur-[3px] md:bg-transparent md:backdrop-blur-none ${t.backdrop}`}
        />
      )}
      <div className="fixed bottom-[calc(12px+env(safe-area-inset-bottom))] left-3 z-50">
        <div
          className="relative h-[64px] w-[64px] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] md:h-[56px] md:w-[56px]"
          style={{ transform: open ? `translate(${shift.x}px, ${shift.y}px)` : "translate(0,0)" }}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border backdrop-blur-2xl transition-all duration-500 ${t.radialDisc} ${
              open ? "h-[250px] w-[250px] opacity-100" : "h-[56px] w-[56px] opacity-0"
            }`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 top-1/2 h-[184px] w-[184px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed transition-all duration-500 ${t.radialRing} ${
              open ? "scale-100 opacity-100" : "scale-50 opacity-0"
            }`}
          />
          <ul id="properties-radial-items" className="absolute inset-0">
            {QUICK_LINKS.map((item, index) => {
              const angle = (-90 + (360 / QUICK_LINKS.length) * index) * (Math.PI / 180);
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const isActive = active === item.label;
              return (
                <li
                  key={item.label}
                  className="absolute left-1/2 top-1/2 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
                  style={{
                    transform: open
                      ? `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1)`
                      : "translate(-50%, -50%) scale(0.3)",
                    opacity: open ? 1 : 0,
                    transitionDelay: open ? `${index * 40}ms` : "0ms",
                    pointerEvents: open ? "auto" : "none",
                  }}
                >
                  <button
                    type="button"
                    title={item.label}
                    aria-label={item.label}
                    tabIndex={open ? 0 : -1}
                    onClick={() => {
                      onSelect(item.label);
                      setOpen(false);
                    }}
                    className={`group grid h-12 w-12 place-items-center rounded-full transition-all duration-200 hover:scale-110 ${
                      isActive ? `${t.primary} shadow-lg` : t.radialItem
                    }`}
                  >
                    <Icon name={item.icon} size={18} />
                    <span className={`pointer-events-none absolute -bottom-5 whitespace-nowrap text-[10px] font-medium opacity-0 transition-opacity group-hover:opacity-100 ${t.radialLabel}`}>
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            aria-label={open ? "بستن منوی سریع" : "باز کردن منوی سریع"}
            aria-expanded={open}
            aria-controls="properties-radial-items"
            onClick={() => setOpen((value) => !value)}
            className={`relative z-10 grid h-[64px] w-[64px] place-items-center rounded-[22px] border backdrop-blur-xl transition-all duration-300 active:scale-95 md:h-[56px] md:w-[56px] md:rounded-full md:hover:scale-105 ${t.radialTrigger}`}
          >
            <span className={`transition-transform duration-500 ${open ? "rotate-90" : "rotate-0"}`}>
              <Icon name={open ? "close" : "dots"} size={20} strokeWidth={1.9} />
            </span>
          </button>
        </div>
      </div>
    </>
  );
}

function ThemeToggle({ isDark, onToggle, t }) {
  return (
    <button onClick={onToggle} aria-label={isDark ? "فعال‌سازی حالت روشن" : "فعال‌سازی حالت تیره"} className={`relative grid h-10 w-10 place-items-center overflow-hidden rounded-full transition hover:scale-105 ${t.glass}`}>
      <span className={`absolute transition-all duration-500 ${isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`}><Icon name="sun" size={18} /></span>
      <span className={`absolute transition-all duration-500 ${isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`}><Icon name="moon" size={17} /></span>
    </button>
  );
}

/* نوار ناوبری شناور پایین در موبایل با نشانگر متحرک */
function BottomNav({ t, active, onSelect }) {
  const index = Math.max(0, NAV_LINKS.findIndex((l) => l.label === active));
  const [tapped, setTapped] = useState(null);
  const width = 100 / NAV_LINKS.length;
  return (
    <nav aria-label="منوی اصلی" className={`fixed bottom-[calc(12px+env(safe-area-inset-bottom))] left-[88px] right-3 z-40 h-[64px] rounded-[22px] p-1.5 md:hidden ${t.glass}`}>
      <div className="relative flex h-full items-stretch">
        <span aria-hidden="true" className={`absolute inset-y-0 rounded-[16px] transition-[right] duration-500 ease-[cubic-bezier(.34,1.4,.5,1)] ${t.navActive}`} style={{ width: `${width}%`, right: `${index * width}%` }} />
        {NAV_LINKS.map((link, i) => {
          const on = i === index;
          return (
            <a
              key={link.label}
              href={link.href || "#"}
              aria-current={on ? "page" : undefined}
              aria-label={link.label}
              onClick={(e) => { if (link.deal) e.preventDefault(); onSelect(link); setTapped(link.label + Date.now()); }}
              className={`relative z-10 flex min-w-0 flex-1 flex-col items-center justify-center rounded-[16px] transition-colors duration-300 active:scale-95 ${on ? "" : t.muted}`}
            >
              <span key={on ? tapped || "on" : "off"} className={`transition-transform duration-300 ${on ? "kn-bounce -translate-y-[1px]" : "translate-y-[7px]"}`}>
                <Icon name={link.icon} size={20} strokeWidth={on ? 2 : 1.6} />
              </span>
              <span className={`max-w-full truncate px-0.5 text-[10px] font-semibold leading-4 transition-all duration-300 ${on ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"}`}>{link.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

/* ---------- قطعات فیلتر (بیرون از رندر تا ورودی‌ها فوکوس را از دست ندهند) ---------- */
function Block({ t, title, children, hint }) {
  return (
    <div className={`border-b py-5 last:border-0 ${t.divider}`}>
      <div className="mb-3 flex items-baseline justify-between">
        <p className={`text-sm font-bold ${t.heading}`}>{title}</p>
        {hint && <span className={`text-[11px] ${t.muted}`}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function RangeFields({ t, a, b, onA, onB }) {
  const field = `h-11 w-full rounded-xl px-3.5 text-sm outline-none transition ${t.field}`;
  return (
    <div className="flex items-center gap-2">
      <input inputMode="numeric" value={a} onChange={(e) => onA(e.target.value.replace(/\D/g, ""))} placeholder="حداقل" className={field} />
      <span className={t.muted}>–</span>
      <input inputMode="numeric" value={b} onChange={(e) => onB(e.target.value.replace(/\D/g, ""))} placeholder="حداکثر" className={field} />
    </div>
  );
}

function PricePicker({ t, filters, setF }) {
  return (
    <>
      <RangeFields t={t} a={filters.min} b={filters.max} onA={(v) => setF({ min: v })} onB={(v) => setF({ max: v })} />
      <div className="mt-3 flex flex-wrap gap-1.5">
        {[[0, 5000], [5000, 10000], [10000, 20000], [20000, ""]].map(([a, b]) => {
          const on = filters.min === String(a || "") && filters.max === String(b);
          return (
            <button key={a} onClick={() => setF(on ? { min: "", max: "" } : { min: String(a || ""), max: String(b) })} className={`rounded-full px-3 py-1.5 text-xs transition ${on ? t.chipOn : t.chip}`}>
              {b === "" ? `بالای ${money(a)}` : a === 0 ? `تا ${money(b)}` : `${money(a)} تا ${money(b)}`}
            </button>
          );
        })}
      </div>
    </>
  );
}

function RoomsPicker({ t, value, onChange }) {
  return (
    <div className={`grid grid-cols-6 gap-1 rounded-full p-1 ${t.soft}`}>
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <button key={n} onClick={() => onChange(n)} className={`rounded-full py-2 text-[13px] transition ${value === n ? `${t.segOn} ${t.heading} font-bold` : t.muted}`}>
          {n === 0 ? "همه" : `${fa(n)}${n === 5 ? "+" : ""}`}
        </button>
      ))}
    </div>
  );
}

function TypeGrid({ t, filters, setF }) {
  const toggle = (id) => setF({ types: filters.types.includes(id) ? filters.types.filter((x) => x !== id) : [...filters.types, id] });
  return (
    <div className="grid grid-cols-4 gap-2">
      {TYPES.map((x) => {
        const on = filters.types.includes(x.id);
        return (
          <button key={x.id} onClick={() => toggle(x.id)} className={`flex flex-col items-center gap-2 rounded-2xl py-3.5 text-xs font-medium transition ${on ? t.chipOn : t.chip}`}>
            <Icon name={x.icon} size={20} /> {x.label}
          </button>
        );
      })}
    </div>
  );
}

function CityList({ t, current, cityCounts, onPick }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {CITIES.map((c) => (
        <button key={c.name} onClick={() => onPick(c.name)} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] transition ${current === c.name ? t.chipOn : t.chip}`}>
          {c.name}
          {c.name !== "همه محدوده" && <span className="text-[11px] opacity-60">{fa(cityCounts[c.name] || 0)}</span>}
        </button>
      ))}
    </div>
  );
}

function FeaturePicker({ t, filters, setF }) {
  return (
    <div className="flex flex-wrap gap-2">
      {FEATURES.map((x) => {
        const on = filters.features.includes(x.id);
        return (
          <button key={x.id} onClick={() => setF({ features: on ? filters.features.filter((f) => f !== x.id) : [...filters.features, x.id] })} className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] transition ${on ? t.chipOn : t.chip}`}>
            {on && <Icon name="check" size={13} />} {x.label}
          </button>
        );
      })}
    </div>
  );
}

/* نوار فیلتر دسکتاپ: هر بخش یک منوی کشویی کوچک دارد */
function FilterBar({ t, filters, setF, flyToCity, cityCounts, moreCount, onMore }) {
  const [open, setOpen] = useState(null);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(null);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  const typeValue = filters.types.length ? filters.types.map(typeLabel).join("، ") : "همه انواع";
  const segs = [
    { id: "city", label: "محدوده", value: filters.city, w: "w-[340px]" },
    { id: "type", label: "نوع ملک", value: typeValue, w: "w-[360px]" },
    { id: "price", label: filters.deal === "rent" ? "ودیعه" : "قیمت", value: priceSummary(filters), w: "w-[340px]" },
    { id: "rooms", label: "خواب", value: filters.rooms ? `${fa(filters.rooms)}+ خواب` : "مهم نیست", w: "w-[320px]" },
  ];
  return (
    <div ref={ref} className={`relative mt-6 flex h-[68px] items-center rounded-full p-1.5 ${t.surface}`}>
      <label className={`flex h-full min-w-0 flex-[1.4] cursor-text flex-col justify-center rounded-full px-6 transition ${open === "q" ? t.segOn : t.softHover}`} onClick={() => setOpen("q")}>
        <span className={`text-[11px] font-bold ${t.heading}`}>جستجو</span>
        <input value={filters.q} onChange={(e) => setF({ q: e.target.value })} placeholder="محله، خیابان یا عنوان ملک" className="mt-0.5 w-full bg-transparent text-[13px] outline-none placeholder:opacity-60" />
      </label>
      {segs.map((s) => (
        <div key={s.id} className="relative flex h-full min-w-0 flex-1 items-center">
          <span className={`h-7 border-r ${t.divider} ${open === s.id ? "opacity-0" : ""}`} />
          <button onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id} className={`flex h-full min-w-0 flex-1 flex-col justify-center rounded-full px-5 text-right transition ${open === s.id ? t.segOn : t.softHover}`}>
            <span className={`text-[11px] font-bold ${t.heading}`}>{s.label}</span>
            <span className={`mt-0.5 truncate text-[13px] ${t.muted}`}>{s.value}</span>
          </button>
          {open === s.id && (
            <div className={`kn-pop absolute right-0 top-[calc(100%+14px)] z-50 rounded-[24px] p-5 ${s.w} ${t.overlay}`}>
              {s.id === "city" && <CityList t={t} current={filters.city} cityCounts={cityCounts} onPick={(n) => { flyToCity(n); setOpen(null); }} />}
              {s.id === "type" && <TypeGrid t={t} filters={filters} setF={setF} />}
              {s.id === "price" && (<><p className={`mb-3 text-xs ${t.muted}`}>به میلیون تومان</p><PricePicker t={t} filters={filters} setF={setF} /></>)}
              {s.id === "rooms" && <RoomsPicker t={t} value={filters.rooms} onChange={(n) => { setF({ rooms: n }); setOpen(null); }} />}
            </div>
          )}
        </div>
      ))}
      <button onClick={() => { setOpen(null); onMore(); }} className={`relative mr-1 flex h-full shrink-0 items-center gap-2 rounded-full px-6 text-[13px] font-medium transition ${t.primary}`}>
        <Icon name="filter" size={16} /> فیلترها
        {moreCount > 0 && <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] font-bold text-white ${isDark ? "bg-[#c29362]" : "bg-[#a8734c]"}`}>{fa(moreCount)}</span>}
      </button>
    </div>
  );
}

function ActiveChips({ t, filters, setF, inBounds, clearBounds }) {
  const chips = [
    filters.deal !== "all" && { l: filters.deal === "sale" ? "خرید" : "رهن و اجاره", x: () => setF({ deal: "all" }) },
    filters.city !== "همه محدوده" && { l: filters.city, x: () => setF({ city: "همه محدوده" }) },
    ...filters.types.map((id) => ({ l: typeLabel(id), x: () => setF({ types: filters.types.filter((y) => y !== id) }) })),
    (filters.min !== "" || filters.max !== "") && { l: priceSummary(filters), x: () => setF({ min: "", max: "" }) },
    filters.rooms > 0 && { l: `${fa(filters.rooms)}+ خواب`, x: () => setF({ rooms: 0 }) },
    (filters.areaMin !== "" || filters.areaMax !== "") && { l: `متراژ ${filters.areaMin ? fa(filters.areaMin) : "۰"}–${filters.areaMax ? fa(filters.areaMax) : "∞"}`, x: () => setF({ areaMin: "", areaMax: "" }) },
    ...filters.features.map((id) => ({ l: FEATURES.find((f) => f.id === id)?.label, x: () => setF({ features: filters.features.filter((y) => y !== id) }) })),
    inBounds && { l: "محدوده نقشه", x: clearBounds },
  ].filter(Boolean);
  return chips.map((c, i) => (
    <button key={i} onClick={c.x} className={`flex shrink-0 items-center gap-1.5 rounded-full py-1.5 pl-2.5 pr-3 text-xs ${t.badge}`}>
      {c.l} <Icon name="close" size={12} />
    </button>
  ));
}

function FilterPanel({ t, filters, setF, full, cityCounts, flyToCity, sort, setSort, inBounds, setInBounds }) {
  return (
    <div>
      {full && (
        <>
          <Block t={t} title="نوع معامله">
            <div className={`grid grid-cols-3 gap-1 rounded-full p-1 ${t.soft}`}>
              {[{ id: "all", l: "همه" }, { id: "sale", l: "خرید" }, { id: "rent", l: "رهن و اجاره" }].map((d) => (
                <button key={d.id} onClick={() => setF({ deal: d.id })} className={`rounded-full py-2.5 text-[13px] transition ${filters.deal === d.id ? `${t.segOn} ${t.heading} font-bold` : t.muted}`}>{d.l}</button>
              ))}
            </div>
          </Block>
          <Block t={t} title="محدوده"><CityList t={t} current={filters.city} cityCounts={cityCounts} onPick={flyToCity} /></Block>
          <Block t={t} title="نوع ملک"><TypeGrid t={t} filters={filters} setF={setF} /></Block>
          <Block t={t} title={filters.deal === "rent" ? "ودیعه" : "قیمت"} hint="میلیون تومان"><PricePicker t={t} filters={filters} setF={setF} /></Block>
          <Block t={t} title="تعداد خواب"><RoomsPicker t={t} value={filters.rooms} onChange={(n) => setF({ rooms: n })} /></Block>
        </>
      )}
      <Block t={t} title="متراژ" hint="متر مربع">
        <RangeFields t={t} a={filters.areaMin} b={filters.areaMax} onA={(v) => setF({ areaMin: v })} onB={(v) => setF({ areaMax: v })} />
      </Block>
      <Block t={t} title="امکانات"><FeaturePicker t={t} filters={filters} setF={setF} /></Block>
      {full && (
        <Block t={t} title="مرتب‌سازی">
          <div className="flex flex-wrap gap-1.5">
            {SORTS.map((s) => (
              <button key={s.id} onClick={() => setSort(s.id)} className={`rounded-full px-3.5 py-2 text-[13px] transition ${sort === s.id ? t.chipOn : t.chip}`}>{s.label}</button>
            ))}
          </div>
        </Block>
      )}
      <Block t={t} title="محدوده نقشه">
        <button onClick={() => setInBounds(!inBounds)} aria-pressed={inBounds} className="flex w-full items-center justify-between gap-3 text-right text-[13px]">
          <span className={t.muted}>فقط ملک‌هایی که داخل کادر فعلی نقشه هستند</span>
          <Switch on={inBounds} t={t} />
        </button>
      </Block>
    </div>
  );
}

function Switch({ on, t }) {
  return (
    <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? t.primary : t.soft}`}>
      <span className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${on ? "right-[23px]" : "right-[3px]"}`} />
    </span>
  );
}

function ShowAllBanner({ t, isDark, count, cities, onOpen }) {
  return (
    <button onClick={onOpen} className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-[24px] p-3 text-right transition hover:-translate-y-0.5 ${t.surface}`}>
      <span className="kn-mini-map relative grid h-16 w-20 shrink-0 place-items-center overflow-hidden rounded-[16px] sm:w-24" data-theme={isDark ? "dark" : "light"}>
        <span className={`kn-ping absolute h-3 w-3 rounded-full ${isDark ? "bg-[#c29362]" : "bg-[#a8734c]"}`} style={{ top: "32%", right: "30%" }} />
        <span className={`absolute h-2 w-2 rounded-full ${isDark ? "bg-[#f1e4d3]" : "bg-[#39291f]"}`} style={{ top: "58%", right: "58%" }} />
        <span className={`absolute h-2 w-2 rounded-full ${isDark ? "bg-[#f1e4d3]" : "bg-[#39291f]"}`} style={{ top: "40%", right: "70%" }} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] font-bold ${t.heading}`}>نقشه همه املاک ثبت‌شده</span>
        <span className={`mt-1 block truncate text-xs ${t.muted}`}>{fa(count)} ملک در {fa(cities)} شهر · مشهد، طرقبه، شاندیز، گلبهار و چناران</span>
      </span>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition group-hover:-translate-x-1 ${t.primary}`}><Icon name="arrow" size={16} /></span>
    </button>
  );
}

/* لیست ملک‌ها: اسلایدر صفحه‌ای ۲×۲ (تبلت و دسکتاپ) و لیست عمودی (موبایل) */
function ListingSlider({ t, items, paged, renderCard, sort, setSort }) {
  const ref = useRef(null);
  const [page, setPage] = useState(0);
  const pages = useMemo(() => chunk(items, 4), [items]);
  const key = items.map((p) => p.id).join(",");

  useEffect(() => { setPage(0); ref.current?.scrollTo({ left: 0 }); }, [key]);

  useEffect(() => {
    if (!paged || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setPage(Number(e.target.dataset.i))),
      { root: ref.current, threshold: 0.6 }
    );
    [...ref.current.children].forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [paged, key]);

  const go = (i) => {
    const el = ref.current?.children[Math.max(0, Math.min(pages.length - 1, i))];
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  };

  const header = (
    <div className="mb-4 mt-6 flex items-center justify-between gap-3">
      <div>
        <p className={`text-[15px] font-bold ${t.heading}`}>{fa(items.length)} ملک</p>
        {paged && pages.length > 1 && <p className={`mt-0.5 text-xs ${t.muted}`}>صفحه {fa(page + 1)} از {fa(pages.length)}</p>}
      </div>
      <div className="flex items-center gap-2">
        <div className="relative hidden sm:block">
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={`h-10 cursor-pointer appearance-none rounded-full pl-9 pr-4 text-[13px] font-medium outline-none ${t.chip}`}>
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
          <Icon name="chevron" size={14} className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${t.muted}`} />
        </div>
        {paged && pages.length > 1 && (
          <>
            <button onClick={() => go(page - 1)} disabled={page === 0} aria-label="صفحه قبل" className={`grid h-10 w-10 place-items-center rounded-full transition disabled:opacity-30 ${t.chip}`}><Icon name="chevR" size={17} /></button>
            <button onClick={() => go(page + 1)} disabled={page === pages.length - 1} aria-label="صفحه بعد" className={`grid h-10 w-10 place-items-center rounded-full transition disabled:opacity-30 ${t.primary}`}><Icon name="chevL" size={17} /></button>
          </>
        )}
      </div>
    </div>
  );

  if (!paged)
    return (
      <>
        {header}
        <div className="grid gap-5">{items.map(renderCard)}</div>
      </>
    );

  return (
    <>
      {header}
      <div ref={ref} className="kn-scroll -mx-1 flex snap-x snap-mandatory overflow-x-auto scroll-smooth">
        {pages.map((group, i) => (
          <div key={i} data-i={i} className="grid w-full shrink-0 snap-start grid-cols-2 content-start gap-4 px-1 pb-2">
            {group.map(renderCard)}
          </div>
        ))}
      </div>
      {pages.length > 1 && (
        <div className="mt-5 flex items-center justify-center gap-1.5">
          {pages.map((_, i) => (
            <button key={i} onClick={() => go(i)} aria-label={`صفحه ${fa(i + 1)}`} className={`h-1.5 rounded-full transition-all duration-300 ${i === page ? `w-6 ${t.barFill}` : `w-1.5 ${t.bar}`}`} />
          ))}
        </div>
      )}
    </>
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
    <div className={`flex min-w-0 flex-wrap items-center gap-x-3.5 gap-y-1 text-xs ${t.muted}`}>
      {items.map((s) => (
        <span key={s.icon} className="flex items-center gap-1.5"><Icon name={s.icon} size={14} /> {s.v}</span>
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
      className={`group cursor-pointer overflow-hidden rounded-[24px] p-2 outline-none transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_40px_-20px_rgba(58,42,28,0.3)] focus-visible:-translate-y-1 ${t.surface} ${active ? t.ring : ""}`}
    >
      <div className="relative aspect-[16/11] overflow-hidden rounded-[18px]">
        <img src={p.image} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
        <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between">
          <span className="rounded-full bg-[#fbf8f2]/95 px-2.5 py-1 text-[11px] font-medium text-[#39291f] backdrop-blur">{p.deal === "sale" ? "فروش" : "رهن و اجاره"}</span>
          <button onClick={stop(onSave)} aria-label="ذخیره" className={`grid h-8 w-8 place-items-center rounded-full bg-[#fbf8f2]/95 backdrop-blur transition hover:scale-110 ${saved ? t.accent : "text-[#39291f]"}`}>
            <Icon name="heart" size={15} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
        {p.tag && (
          <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-full bg-[#39291f]/80 px-2.5 py-1 text-[11px] text-white backdrop-blur"><Icon name="sparkle" size={11} />{p.tag}</span>
        )}
        <span className="absolute bottom-2.5 left-2.5 flex translate-y-1 items-center gap-1 rounded-full bg-[#fbf8f2]/95 px-2.5 py-1 text-[11px] font-medium text-[#39291f] opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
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
          <button onClick={stop(onDetail)} className={`flex shrink-0 items-center gap-1 text-xs font-bold ${t.heading} hover:opacity-70`}>جزئیات <Icon name="arrow" size={13} /></button>
        </div>
      </div>
    </article>
  );
}

function MiniCard({ p, t, onDetail, onClose }) {
  return (
    <div className="flex gap-3 p-2.5">
      <img src={p.image} alt={p.title} className="h-[92px] w-[92px] shrink-0 rounded-[14px] object-cover" />
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <div className="flex items-start justify-between gap-2">
          <Price p={p} t={t} small />
          {onClose && <button onClick={onClose} aria-label="بستن" className={`-ml-1 -mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${t.muted} ${t.softHover}`}><Icon name="close" size={14} /></button>}
        </div>
        <p className="mt-0.5 truncate text-[13px] font-medium">{p.title}</p>
        <p className={`truncate text-[11px] ${t.muted}`}>{p.address}</p>
        <div className="mt-auto flex gap-1.5 pt-2">
          <button onClick={onDetail} className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${t.primary}`}>جزئیات</button>
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`} target="_blank" rel="noreferrer" className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium ${t.chip}`}><Icon name="route" size={13} /> مسیریابی</a>
        </div>
      </div>
    </div>
  );
}

/* موبایل: اسلایدر افقی کارت‌ها روی نقشه، هماهنگ با مارکرها */
function MapCarousel({ t, items, selectedId, onActive, onDetail, bottom }) {
  const ref = useRef(null);
  const fromScroll = useRef(false);
  const timer = useRef(null);
  const lockUntil = useRef(0);
  const onActiveRef = useRef(onActive);
  onActiveRef.current = onActive;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const p = items.find((x) => x.id === Number(e.target.dataset.id));
        if (!p || p.id === selectedId || Date.now() < lockUntil.current) return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => { fromScroll.current = true; onActiveRef.current(p); }, 120);
      }),
      { root, threshold: 0.75 }
    );
    [...root.children].forEach((c) => io.observe(c));
    return () => { io.disconnect(); clearTimeout(timer.current); };
  }, [items, selectedId]);

  // کلیک روی مارکر ← کارت همان ملک وسط می‌آید
  useEffect(() => {
    if (fromScroll.current) { fromScroll.current = false; return; }
    lockUntil.current = Date.now() + 800;
    const el = ref.current?.querySelector(`[data-id="${selectedId}"]`);
    el && el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [selectedId]);

  return (
    <div ref={ref} className={`kn-scroll absolute inset-x-0 ${bottom} z-[500] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[9vw] pb-1`}>
      {items.map((p) => (
        <div key={p.id} data-id={p.id} className={`w-[82vw] max-w-[380px] shrink-0 snap-center overflow-hidden rounded-[22px] transition ${t.overlay} ${selectedId === p.id ? t.ring : ""}`}>
          <MiniCard p={p} t={t} onDetail={() => onDetail(p)} />
        </div>
      ))}
    </div>
  );
}

/* انتخاب شهر و محله روی نقشه */
function RegionPanel({ t, cityCounts, current, onCity, onHood }) {
  const [q, setQ] = useState("");
  const hoods = NEIGHBORHOODS.filter((n) => !q.trim() || n.name.includes(q.trim()) || n.city.includes(q.trim()));
  const grouped = hoods.reduce((a, n) => ((a[n.city] = a[n.city] || []).push(n), a), {});
  return (
    <div className={`kn-pop absolute right-0 top-[calc(100%+8px)] z-[600] flex max-h-[min(440px,60dvh)] w-[min(320px,calc(100vw-24px))] flex-col overflow-hidden rounded-[24px] ${t.overlay}`}>
      <div className="p-3 pb-2">
        <label className={`flex h-10 items-center gap-2 rounded-full px-3.5 ${t.field}`}>
          <Icon name="search" size={15} className={t.muted} />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی شهر یا محله…" className="w-full bg-transparent text-[13px] outline-none" />
        </label>
      </div>
      <div className="kn-scroll overflow-y-auto px-3 pb-3">
        {!q && (
          <div className="mb-3 grid grid-cols-3 gap-1.5">
            {CITIES.map((c) => (
              <button key={c.name} onClick={() => onCity(c)} className={`rounded-2xl px-2 py-2.5 text-center text-xs font-medium transition ${current === c.name ? t.chipOn : t.chip}`}>
                {c.name}
                <span className="mt-0.5 block text-[10px] opacity-60">{c.name === "همه محدوده" ? "نمای کلی" : `${fa(cityCounts[c.name] || 0)} ملک`}</span>
              </button>
            ))}
          </div>
        )}
        {Object.entries(grouped).map(([city, list]) => (
          <div key={city} className="mb-2">
            <p className={`px-2 pb-1 pt-2 text-[11px] font-bold ${t.muted}`}>محله‌های {city}</p>
            {list.map((n) => (
              <button key={n.name + n.city} onClick={() => onHood(n)} className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-right text-[13px] transition ${t.softHover}`}>
                <span className="flex items-center gap-2"><Icon name="pin" size={14} className={t.muted} />{n.name}</span>
                <span className={`text-[11px] ${t.muted}`}>{fa(n.count)} ملک</span>
              </button>
            ))}
          </div>
        ))}
        {hoods.length === 0 && <p className={`py-6 text-center text-xs ${t.muted}`}>محله‌ای با این نام پیدا نشد</p>}
      </div>
    </div>
  );
}

function DetailModal({ p, t, saved, onSave, onClose, onMap, myViews, visitor, onSaveVisitor }) {
  const askLead = !visitor?.phone && myViews >= 2;
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <div className={`kn-fade absolute inset-0 ${t.backdrop}`} onClick={onClose} />
      <div className={`kn-sheet kn-scroll relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] sm:rounded-[28px] ${t.surface}`}>
        <div className="relative p-2 pb-0">
          <img src={p.image} alt={p.title} className="h-60 w-full rounded-[22px] object-cover sm:h-80" />
          <div className="absolute inset-x-5 top-5 flex justify-between">
            <button onClick={onClose} aria-label="بستن" className="grid h-10 w-10 place-items-center rounded-full bg-[#fbf8f2]/95 text-[#39291f] backdrop-blur"><Icon name="close" size={17} /></button>
            <button onClick={onSave} aria-label="ذخیره" className={`grid h-10 w-10 place-items-center rounded-full bg-[#fbf8f2]/95 backdrop-blur ${saved ? t.accent : "text-[#39291f]"}`}>
              <Icon name="heart" size={17} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>
        </div>
        <div className="space-y-6 p-6 sm:p-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className={`text-xs ${t.muted}`}>{typeLabel(p.type)} · {p.deal === "sale" ? "فروش" : "رهن و اجاره"} · {daysLabel(p.days)}</p>
              {myViews > 1 && <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] ${t.badge}`}><Icon name="eye" size={12} /> {fa(myViews)} بار دیده‌اید</span>}
            </div>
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
          {askLead && <LeadForm t={t} onSave={onSaveVisitor} />}
          <div className="flex flex-col gap-2 sm:flex-row">
            <a href={`tel:${AGENT_PHONE}`} className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-medium ${t.primary}`}><Icon name="phone" size={15} /> تماس با مشاور</a>
            <button onClick={onMap} className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3.5 text-sm font-medium ${t.chip}`}><Icon name="pin" size={15} /> نمایش روی نقشه</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const validPhone = (v) => /^09\d{9}$/.test(v.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
const normPhone = (v) => v.replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\D/g, "");

/* وقتی کاربر یک ملک را چند بار دیده، پیشنهاد تماس مشاور */
function LeadForm({ t, onSave }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);
  const ok = name.trim().length > 1 && validPhone(phone);
  if (done) return <p className={`rounded-2xl px-4 py-3.5 text-sm ${t.badge}`}>ممنون! مشاور ما به‌زودی با شما تماس می‌گیرد.</p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!ok) return; onSave({ name: name.trim(), phone: normPhone(phone) }); setDone(true); }} className={`rounded-[22px] p-4 ${t.soft}`}>
      <p className={`flex items-center gap-2 text-sm font-bold ${t.heading}`}><Icon name="sparkle" size={15} className={t.accent} /> به نظر این ملک را پسندیده‌اید</p>
      <p className={`mt-1 text-xs leading-6 ${t.muted}`}>نام و شماره‌تان را بگذارید تا مشاور برای بازدید با شما هماهنگ کند.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام و نام خانوادگی" className={`h-11 flex-1 rounded-full px-4 text-sm outline-none ${t.field}`} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" dir="ltr" placeholder="09xx xxx xxxx" className={`h-11 flex-1 rounded-full px-4 text-right text-sm outline-none ${t.field}`} />
        <button disabled={!ok} className={`h-11 shrink-0 rounded-full px-5 text-sm font-medium transition disabled:opacity-40 ${t.primary}`}>ثبت</button>
      </div>
    </form>
  );
}

/* ---------------- پنل مشاور: چه کسی چند بار هر ملک را دیده ----------------
   آدرس: ?panel=agent  (در پروژه واقعی پشت ورود مشاور قرار بگیرد)
   داده‌ها در اینجا از SAMPLE_VIEWS + بازدیدهای همین مرورگر ساخته می‌شود؛
   در نسخه واقعی از سروری که VIEWS_API_URL به آن داده می‌فرستد خوانده شود.
----------------------------------------------------------------------------- */
function AgentPanel({ t, visitor, views, onClose }) {
  const [tab, setTab] = useState("leads");
  const rows = useMemo(() => {
    const mine = Object.entries(views).map(([id, count]) => ({
      visitorId: visitor?.id || "me",
      name: visitor?.name || "بازدیدکننده ناشناس",
      phone: visitor?.phone || "",
      propertyId: Number(id),
      count,
      last: "همین حالا",
    }));
    return [...SAMPLE_VIEWS, ...mine]
      .map((r) => ({ ...r, p: PROPERTIES.find((x) => x.id === r.propertyId) }))
      .filter((r) => r.p)
      .sort((a, b) => b.count - a.count);
  }, [views, visitor]);

  const total = rows.reduce((s, r) => s + r.count, 0);
  const people = new Set(rows.map((r) => r.visitorId)).size;
  const hot = rows.filter((r) => r.count >= 5).length;
  const max = Math.max(...rows.map((r) => r.count), 1);
  const byProperty = Object.values(
    rows.reduce((a, r) => {
      (a[r.propertyId] = a[r.propertyId] || { p: r.p, list: [], total: 0 }).list.push(r);
      a[r.propertyId].total += r.count;
      return a;
    }, {})
  ).sort((a, b) => b.total - a.total);

  const Row = ({ r, showProperty }) => (
    <div className="flex items-center gap-3 py-3">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${r.count >= 5 ? t.primary : t.soft}`}>{r.name.trim()[0]}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className={`truncate text-sm font-bold ${t.heading}`}>{r.name}</p>
          {r.count >= 5 && <span className={`flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${t.badge}`}><Icon name="flame" size={11} />علاقه‌مند جدی</span>}
        </div>
        <p className={`truncate text-[11px] ${t.muted}`}>{showProperty ? `${r.p.title} · ` : ""}آخرین بازدید {r.last}</p>
        <div className={`mt-1.5 h-1 w-full overflow-hidden rounded-full ${t.bar}`}><div className={`h-full rounded-full ${t.barFill}`} style={{ width: `${(r.count / max) * 100}%` }} /></div>
      </div>
      <div className="shrink-0 text-center">
        <p className={`text-lg font-extrabold leading-none ${t.heading}`}>{fa(r.count)}</p>
        <p className={`text-[10px] ${t.muted}`}>بازدید</p>
      </div>
      {r.phone ? (
        <a href={`tel:${r.phone}`} aria-label={`تماس با ${r.name}`} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${t.primary}`}><Icon name="phone" size={15} /></a>
      ) : (
        <span title="شماره ثبت نشده" className={`grid h-10 w-10 shrink-0 place-items-center rounded-full opacity-40 ${t.chip}`}><Icon name="phone" size={15} /></span>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
      <div className={`kn-fade absolute inset-0 ${t.backdrop}`} onClick={onClose} />
      <div className={`kn-sheet relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] ${t.surface}`}>
        <div className="flex items-start justify-between gap-3 p-6 pb-4">
          <div>
            <p className={`text-xs font-medium ${t.accent}`}>پنل مشاوران خانه‌نگار</p>
            <p className={`mt-1 text-xl font-extrabold ${t.heading}`}>چه کسی بیشتر علاقه دارد؟</p>
            <p className={`mt-1 text-xs ${t.muted}`}>به مشتری‌هایی که یک ملک را بیشتر دیده‌اند زودتر زنگ بزنید.</p>
          </div>
          <button onClick={onClose} aria-label="بستن" className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${t.ghost}`}><Icon name="close" size={17} /></button>
        </div>
        <div className="grid grid-cols-3 gap-2 px-6">
          {[{ l: "کل بازدیدها", v: total, i: "eye" }, { l: "بازدیدکننده", v: people, i: "users" }, { l: "علاقه‌مند جدی", v: hot, i: "flame" }].map((s) => (
            <div key={s.l} className={`rounded-2xl p-3.5 ${t.soft}`}>
              <Icon name={s.i} size={16} className={t.accent} />
              <p className={`mt-2 text-xl font-extrabold ${t.heading}`}>{fa(s.v)}</p>
              <p className={`text-[11px] ${t.muted}`}>{s.l}</p>
            </div>
          ))}
        </div>
        <div className={`mx-6 mt-4 grid grid-cols-2 gap-1 rounded-full p-1 ${t.soft}`}>
          {[{ id: "leads", l: "مشتری‌های داغ" }, { id: "props", l: "بر اساس ملک" }].map((x) => (
            <button key={x.id} onClick={() => setTab(x.id)} className={`rounded-full py-2 text-[13px] transition ${tab === x.id ? `${t.segOn} ${t.heading} font-bold` : t.muted}`}>{x.l}</button>
          ))}
        </div>
        <div className="kn-scroll flex-1 overflow-y-auto px-6 pb-6 pt-2">
          {tab === "leads" ? (
            <div className={`divide-y ${t.divideX}`}>{rows.map((r, i) => <Row key={i} r={r} showProperty />)}</div>
          ) : (
            byProperty.map((g) => (
              <div key={g.p.id} className={`mt-3 rounded-[22px] border p-3 ${t.divider}`}>
                <div className="flex items-center gap-3">
                  <img src={g.p.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate text-sm font-bold ${t.heading}`}>{g.p.title}</p>
                    <p className={`text-[11px] ${t.muted}`}>{fa(g.total)} بازدید از {fa(g.list.length)} نفر</p>
                  </div>
                </div>
                <div className={`mt-1 divide-y ${t.divideX}`}>{g.list.map((r, i) => <Row key={i} r={r} />)}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- فوتر ---------------- */
function Footer({ t, isDark, onCity, onAgent }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const col = (title, items) => (
    <div>
      <p className={`text-sm font-bold ${t.heading}`}>{title}</p>
      <ul className="mt-4 space-y-3">
        {items.map((x) => (
          <li key={x.l}>
            {x.onClick ? (
              <button onClick={x.onClick} className={`text-[13px] transition hover:translate-x-[-2px] ${t.muted} hover:opacity-100 ${isDark ? "hover:text-[#fff8ee]" : "hover:text-[#39291f]"}`}>{x.l}</button>
            ) : (
              <a href={x.href || "#"} className={`text-[13px] transition ${t.muted} ${isDark ? "hover:text-[#fff8ee]" : "hover:text-[#39291f]"}`}>{x.l}</a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <footer id="contact" className={`relative mt-24 pb-28 md:pb-0 ${t.footer}`}>
      <div className="mx-auto max-w-[1600px] px-4 lg:px-8">
        {/* فراخوان ثبت ملک */}
        <div id="sell" className={`relative -translate-y-1/2 overflow-hidden rounded-[28px] px-6 py-7 sm:px-10 ${isDark ? "bg-[#c29362] text-[#21170f]" : "bg-[#39291f] text-[#fffaf2]"}`}>
          <div aria-hidden="true" className="kn-cta-glow absolute inset-0" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xl font-extrabold sm:text-2xl">ملک‌تان را با خانه‌نگار بفروشید</p>
              <p className="mt-1.5 text-sm opacity-70">ثبت رایگان آگهی، عکاسی حرفه‌ای و نمایش روی نقشه برای هزاران خریدار در مشهد.</p>
            </div>
            <a href="#sell" className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition hover:scale-[1.03] ${isDark ? "bg-[#21170f] text-[#fff8ee]" : "bg-[#fbf8f2] text-[#39291f]"}`}>
              ثبت رایگان ملک <Icon name="arrow" size={15} />
            </a>
          </div>
        </div>

        <div className="-mt-4 grid gap-10 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className={`grid h-10 w-10 place-items-center rounded-2xl ${t.logo}`}><Icon name="building" size={19} /></span>
              <span className={`text-base font-bold ${t.heading}`}>خانه‌نگار</span>
            </div>
            <p className={`mt-4 max-w-xs text-[13px] leading-7 ${t.muted}`}>خرید، فروش و اجاره ملک در مشهد، طرقبه، شاندیز، گلبهار و چناران؛ با مشاوران محلی و نقشه دقیق هر ملک.</p>
            <div className="mt-5 flex gap-2">
              {[{ i: "instagram", l: "اینستاگرام" }, { i: "telegram", l: "تلگرام" }, { i: "chat", l: "واتساپ" }].map((s) => (
                <a key={s.i} href="#" aria-label={s.l} className={`grid h-10 w-10 place-items-center rounded-full transition hover:-translate-y-0.5 ${t.chip}`}><Icon name={s.i} size={17} /></a>
              ))}
            </div>
          </div>

          {col("خدمات", [
            { l: "خرید ملک", href: "#" },
            { l: "رهن و اجاره", href: "#" },
            { l: "ثبت آگهی فروش", href: "#sell" },
            { l: "مشاوره و کارشناسی قیمت", href: "#" },
            { l: "پنل مشاوران املاک", onClick: onAgent },
          ])}

          {col("مناطق پرطرفدار", CITIES.slice(1).map((c) => ({ l: `املاک ${c.name}`, onClick: () => onCity(c.name) })))}

          <div>
            <p className={`text-sm font-bold ${t.heading}`}>در تماس باشیم</p>
            <ul className={`mt-4 space-y-3 text-[13px] ${t.muted}`}>
              <li className="flex items-start gap-2"><Icon name="pin" size={15} className="mt-0.5 shrink-0" /> مشهد، بلوار سجاد، ساختمان خانه‌نگار</li>
              <li><a href={`tel:${AGENT_PHONE}`} className="flex items-center gap-2"><Icon name="phone" size={15} /> <span dir="ltr">051-0000-0000</span></a></li>
              <li><a href="mailto:info@khanehnegar.ir" className="flex items-center gap-2"><Icon name="mail" size={15} /> info@khanehnegar.ir</a></li>
            </ul>
            <form onSubmit={(e) => { e.preventDefault(); if (/\S+@\S+\.\S+/.test(email)) { setSent(true); setEmail(""); } }} className="mt-5">
              <p className={`mb-2 text-xs ${t.muted}`}>{sent ? "عضو خبرنامه شدید ✓" : "ملک‌های تازه را زودتر از همه ببینید"}</p>
              <div className={`flex items-center gap-1 rounded-full p-1 ${t.field}`}>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" dir="ltr" placeholder="email@example.com" className="min-w-0 flex-1 bg-transparent px-3 text-right text-[13px] outline-none" />
                <button className={`h-9 shrink-0 rounded-full px-4 text-xs font-medium ${t.primary}`}>عضویت</button>
              </div>
            </form>
          </div>
        </div>

        <div className={`flex flex-col items-center justify-between gap-3 border-t py-6 text-xs sm:flex-row ${t.divider} ${t.muted}`}>
          <p>© ۱۴۰۵ خانه‌نگار. تمامی حقوق محفوظ است.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:underline">قوانین و مقررات</a>
            <a href="#" className="hover:underline">حریم خصوصی</a>
            <a href="#" className="hover:underline">سوالات متداول</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ---------------- استایل‌ها ---------------- */
const css = `
.kn-scroll{scrollbar-width:none}
.kn-scroll::-webkit-scrollbar{display:none}
.kn-bg{background:
  radial-gradient(55% 60% at 88% -8%, rgba(168,115,76,.16), transparent 70%),
  radial-gradient(45% 50% at 5% -5%, rgba(57,41,31,.05), transparent 70%)}
.kn-bg::after{content:"";position:absolute;inset:0;
  background-image:radial-gradient(rgba(57,41,31,.07) 1px, transparent 1.3px);background-size:22px 22px;
  -webkit-mask-image:radial-gradient(70% 90% at 70% 0%, #000 20%, transparent 75%);mask-image:radial-gradient(70% 90% at 70% 0%, #000 20%, transparent 75%)}
.kn-dark .kn-bg{background:radial-gradient(55% 60% at 88% -8%, rgba(194,147,98,.12), transparent 70%)}
.kn-dark .kn-bg::after{background-image:radial-gradient(rgba(255,255,255,.06) 1px, transparent 1.3px)}
.kn-cta-glow{background:radial-gradient(40% 120% at 0% 50%, rgba(168,115,76,.28), transparent 70%),radial-gradient(30% 80% at 100% 0%, rgba(255,255,255,.08), transparent 70%)}
.kn-dark .kn-cta-glow{background:radial-gradient(40% 120% at 0% 50%, rgba(194,147,98,.22), transparent 70%)}
.leaflet-container{font-family:'Vazirmatn',system-ui,sans-serif;background:#f3eee6}
.kn-dark .leaflet-container{background:#211a14}
.leaflet-control-attribution{font-size:10px;border-radius:8px 0 0 0;background:rgba(255,255,255,.7)!important}
.kn-pin-wrap{background:none;border:0}
.kn-pin{position:absolute;transform:translate(-50%,-100%);direction:rtl;white-space:nowrap;
  background:#fbf8f2;color:#39291f;font:700 12px/1 'Vazirmatn',system-ui,sans-serif;
  padding:8px 11px;border-radius:999px;box-shadow:0 1px 2px rgba(0,0,0,.08),0 6px 16px rgba(57,41,31,.18);
  transition:transform .2s ease,background .2s ease,color .2s ease;cursor:pointer}
.kn-pin::after{content:"";position:absolute;left:50%;bottom:-4px;width:8px;height:8px;background:inherit;transform:translateX(-50%) rotate(45deg);border-radius:1px}
.kn-pin:hover{transform:translate(-50%,-100%) scale(1.06)}
.kn-pin.is-active{background:#39291f;color:#fffaf2;transform:translate(-50%,-100%) scale(1.12)}
.kn-pin.is-sale{background:#39291f;color:#fffaf2}
.kn-pin.is-rent{background:#a8734c;color:#fffaf2}
.kn-pin.is-sale.is-active,.kn-pin.is-rent.is-active{background:#fbf8f2;color:#39291f;box-shadow:0 0 0 2px #39291f,0 8px 20px rgba(0,0,0,.25)}
.kn-dark .kn-pin.is-active{background:#c29362;color:#21170f}
.kn-dark .kn-pin.is-sale{background:#f1e4d3;color:#21170f}
.kn-dark .kn-pin.is-rent{background:#a8734c;color:#fff8ee}
.kn-dark .kn-pin.is-sale.is-active,.kn-dark .kn-pin.is-rent.is-active{background:#211a14;color:#fff8ee;box-shadow:0 0 0 2px #c29362,0 8px 20px rgba(0,0,0,.4)}
.kn-cluster{position:absolute;transform:translate(-50%,-50%);width:var(--s);height:var(--s);border-radius:999px;display:grid;place-items:center;
  background:#39291f;color:#fffaf2;font:800 13px/1 'Vazirmatn',system-ui,sans-serif;cursor:pointer;
  box-shadow:0 0 0 6px rgba(57,41,31,.12),0 8px 20px rgba(57,41,31,.25);transition:transform .2s ease}
.kn-cluster:hover,.kn-cluster.is-active{transform:translate(-50%,-50%) scale(1.12)}
.kn-dark .kn-cluster{background:#c29362;color:#21170f;box-shadow:0 0 0 6px rgba(194,147,98,.15),0 8px 20px rgba(0,0,0,.5)}
.kn-tiles-light .leaflet-tile-pane{filter:grayscale(1) brightness(1.04) contrast(.88)}
.kn-tiles-dark .leaflet-tile-pane{filter:grayscale(1) invert(1) brightness(.78) contrast(.9)}
.kn-mini-map{background:
  linear-gradient(90deg,transparent 47%,rgba(57,41,31,.08) 47% 53%,transparent 53%),
  linear-gradient(0deg,transparent 60%,rgba(57,41,31,.08) 60% 66%,transparent 66%),
  linear-gradient(35deg,transparent 30%,rgba(57,41,31,.06) 30% 36%,transparent 36%),#f3eee6}
.kn-mini-map[data-theme=dark]{background:
  linear-gradient(90deg,transparent 47%,rgba(255,255,255,.08) 47% 53%,transparent 53%),
  linear-gradient(0deg,transparent 60%,rgba(255,255,255,.08) 60% 66%,transparent 66%),
  linear-gradient(35deg,transparent 30%,rgba(255,255,255,.06) 30% 36%,transparent 36%),#211a14}
@keyframes knPing{0%{box-shadow:0 0 0 0 rgba(168,115,76,.6)}100%{box-shadow:0 0 0 12px rgba(168,115,76,0)}}
.kn-ping{animation:knPing 1.8s ease-out infinite}
@keyframes knUp{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}
@keyframes knFade{from{opacity:0}to{opacity:1}}
@keyframes knBounce{0%{transform:translateY(4px) scale(.7)}55%{transform:translateY(-3px) scale(1.18)}100%{transform:translateY(-1px) scale(1)}}
.kn-sheet{animation:knUp .35s cubic-bezier(.2,.8,.2,1)}
.kn-pop{animation:knUp .28s cubic-bezier(.2,.8,.2,1)}
.kn-fade{animation:knFade .25s ease}
.kn-bounce{animation:knBounce .45s cubic-bezier(.34,1.4,.5,1) both}
@media (prefers-reduced-motion:reduce){.kn-sheet,.kn-pop,.kn-fade,.kn-bounce,.kn-ping{animation:none}}
`;
