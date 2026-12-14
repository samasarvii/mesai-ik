// Okul takvimi: haftalık ders programından bugünün ve sonraki günlerin dersleri. Program sabit, kodun içinde.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const { ground, well, ink, gray, accent, t, second, hero, root: base } = system({ ground: { light: "#B0204F", dark: "#741536" }, well: { light: "#921A41", dark: "#5A0F29" }, ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFCC", dark: "#FFFFFFB3" }, accent: { light: "#FFD9A8", dark: "#FFC9A0" }, muted: { light: "#FFFFFFCC", dark: "#FFFFFF96" } });
const TR = "tr-TR", TEN = 600000, HOUR = 3600000, LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// Haftalık program. d: haftanın günü (1 Pazartesi ... 6 Cumartesi). Saatler dakika olarak.
const m = s => +s.slice(0, 2) * 60 + +s.slice(3, 5);
const PROGRAM = [
  [1, "08:40", "10:30", "Mikrobiyoloji", "A-B230", "SUAM"],
  [1, "12:40", "14:30", "Tıbbi Terminoloji", "A-B156", "SUAM"],
  [1, "14:40", "16:30", "Cinsel Sağlık Bilgisi", "A-B261", "SUAM"],
  [2, "08:40", "10:30", "Anatomi", "MX-109", "Merkez"],
  [2, "10:40", "12:30", "Fizyoloji", "MX-109", "Merkez"],
  [2, "12:40", "14:30", "Meslek Etiği", "MX-112", "Merkez"],
  [3, "14:40", "16:30", "Radyasyondan Korunma", "MX-Z02", "Merkez"],
  [3, "16:40", "17:30", "İlkyardım", "MX-Z02", "Merkez"],
  [3, "17:40", "19:30", "İlkyardım uygulama", "MB-B106", "SUAM"],
  [4, "12:40", "16:30", "İç Hastalıkları", "A-B229", "SUAM"],
  [5, "17:40", "19:30", "Fransız Dili ve Kültürü", "Online", ""],
  [6, "14:40", "16:30", "Bilgi Teknolojileri", "Online", ""],
].map(([d, a, b, name, room, place]) => ({ d, a: m(a), b: m(b), from: a, to: b, name, room, place }));

// Önümüzdeki 8 günün bitmemiş dersleri, saat sırasıyla.
const at = (base, min) => { const x = new Date(base); x.setHours(Math.floor(min / 60), min % 60, 0, 0); return x.getTime(); };
const classes = now => { const out = [], d0 = new Date(now);
  for (let i = 0; i < 8; i++) { const base = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i).getTime(), wd = new Date(base).getDay();
    for (const c of PROGRAM) if (c.d === wd) { const e = { ...c, a: at(base, c.a), b: at(base, c.b) }; if (e.b > now) out.push(e); } }
  return out.sort((x, y) => x.a - y.a); };

widget = {
  layout: 2,
  initialState: {}, refreshMinutes: 720,
  timeline(ctx) { const at = classes(ctx.now).slice(0, 8).flatMap(e => [e.a - TEN, e.a, e.b]);
    return [...new Set([...at, ...midnights(ctx.now).map(x => x.at)])].filter(x => x > ctx.now).sort((x, y) => x - y).slice(0, 30).map(at => ({ at, state: {} })); },
  relevantNow(ctx) { return classes(ctx.now).some(e => ctx.now >= e.a - TEN && ctx.now < e.a + TEN); },
  render(ctx) {
    const f = ctx.family, now = ctx.now, small = f === "small", day = x => dayOf(x, ctx.timeZone), today = day(now);
    const rows = classes(now), it = rows[0];
    // Saatler programdaki gibi, 24 saat düzeninde.
    const span = e => e.from + "–" + e.to;
    const wd = e => (day(e.a) === today ? "Bugün" : day(e.a) === today + 1 ? "Yarın" : sayDay(day(e.a), TR, { weekday: "long" }));
    const tag = e => (e.a <= now ? "Şimdi" : "Sıradaki");
    if (small) return List({ ...base, id: "dersler", spacing: 0, padding: { horizontal: 4 } }, Header({ height: 32 }, t("Dersler", 15, "semibold", LEFT)),
      rows.map(e => VStack({ align: "leading", spacing: 4, height: ctx.height - 64, ...LEFT },
        t(e.name, 15, "semibold", { lineLimit: 2 }),
        second(e === it ? tag(e) + " · " + e.from : (day(e.a) === today ? "" : sayDay(day(e.a), TR, { weekday: "short" }) + " ") + e.from, 15),
        Spacer({ minLength: 0 }),
        t(e.room, 15, "bold", { color: e === it ? accent : ink, minScale: 0.8 }))));
    // 2, 4 veya 7 kutu bir sayfada. Her kutu bir derslik kapısındaki levha gibi.
    const n = { medium: 2, large: 4 }[f] || 7, paged = rows.length > n, h = Math.min(112, Math.floor((ctx.height - (paged ? 48 : 24)) / Math.min(n, rows.length))), size = 13;
    // Gün adı, o günün ilk kutusunun yanında. Sayfalıysa ray ilk günü tutar, kutular kendi gününü söyler.
    const rail = rows.map((e, i) => (i && (paged || day(e.a) === day(rows[i - 1].a)) ? null : HStack({ padding: { top: i * h + 4 } }, i * h + 120 > ctx.height ? second(sayDay(day(e.a), TR, { weekday: "short" })) : hero(sayDay(day(e.a), TR, { weekday: "short" }), sayDay(day(e.a), TR, { day: "numeric" })))));
    const box = e => { const now1 = e === it, fg = now1 ? ground : ink, fg2 = now1 ? ground : gray, other = paged && day(e.a) !== day(it.a) ? sayDay(day(e.a), TR, { weekday: "short" }) + " " : "";
      return HStack({ padding: { top: 8 }, ...LEFT }, HStack({ spacing: 8, height: h - 8, padding: { horizontal: 12 }, background: now1 ? accent : well, cornerRadius: 16, ...LEFT },
        VStack({ align: "leading", spacing: n > 4 ? 6 : 4, ...LEFT },
          t((now1 ? tag(e) + " · " : "") + e.name, size, "semibold", { color: fg, lineLimit: h > 65 ? 2 : 1 }),
          t(other + span(e) + " · " + e.room, size, "regular", { color: fg2 })))); };
    return HStack({ ...base, padding: { leading: 4 }, align: "top", spacing: 0 },
      ZStack({ align: "topLeading", width: 60, maxHeight: "infinity", frameAlign: "topLeading" }, rail),
      List({ id: "dersler", spacing: 0, margin: { top: -8 } }, rows.map(box)));
  },
};
