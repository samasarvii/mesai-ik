// Ne giysem: bulunduğun yerin havası ve bugün için kıyafet önerisi. Hava: Open-Meteo (anahtarsız).
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
const onGrid = s => s.match(/[A-Z][^A-Z]*/g).map(c => [c[0], ...(c.slice(1).match(/[\d.]+/g) || []).map((v, i) => (c[0] === "A" && i > 2 ? +v : v / 20))]);
const SKY_GLYPHS = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  sun: "M9.4 6.8C9.9 5.2 11.4 4.2 13 4.2C15.1 4.2 16.8 5.9 16.8 8C16.8 9.1 16.3 10.1 15.6 10.8C15.3 10.7 15.1 10.6 14.9 10.6C14 8.4 11.9 6.9 9.4 6.8Z", rays: "M13 1L13 2.2M17.9 3.1L17.1 3.9M20 8L18.8 8M8.1 3.1L8.9 3.9", moon: "M10.4 6.9C10.5 4.6 11.9 2.7 13.9 2C13.5 4.9 15.6 7.6 18.6 7.7C18.1 9.3 16.9 10.5 15.4 11C15.2 10.9 15.1 10.8 14.9 10.7C14.1 8.7 12.4 7.3 10.4 6.9Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };
const skyGlyph = (kind, font, cloud, sun, wet = cloud, night = false) => { const s = font * 1.2, fill = (k, c) => draw(onGrid(SKY_GLYPHS[k]), s, s, { fill: c }), rule = (k, c, w = 13) => draw(onGrid(SKY_GLYPHS[k]), s, s, line(c, s / w));
  return kind === "clear" ? Icon(night ? "moon" : "sun", { style: "fill", font, color: sun, label: kind }) : ZStack({ width: s, height: s, label: kind }, kind === "partly" ? [fill("low", cloud), fill(night ? "moon" : "sun", sun), night ? null : rule("rays", sun, 16)] : kind === "cloud" ? fill("mid", cloud) : [fill("high", cloud), kind === "storm" ? fill(kind, sun) : rule(kind, kind === "rain" || kind === "drizzle" ? wet : cloud, kind === "snow" ? 11 : 13)]); };

const P = (light, dark) => ({ light, dark });
// Gökyüzünün rengi: açık gündüz mavi, kapalı ve yağmurlu daha koyu, gece lacivert. Beyaz yazı her birinde okunur.
const LOOKS = { clearDay: P("#1F66D1", "#123A73"), cloudyDay: P("#3F64A0", "#1E3358"), rain: P("#34507F", "#1A2A47"), snow: P("#4B6A9E", "#253A5E"), clearNight: "#1C2463", cloudyNight: "#2A3350" };
const INK = "#FFFFFF", SOFT = "#FFFFFFD0", TRACK = "#FFFFFF2E", SUN = "#FFD166";
const wet = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95, white = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
const kind = (c, day) => (white(c) ? "snow" : wet(c) ? "rain" : c >= 3 ? (day ? "cloudyDay" : "cloudyNight") : day ? "clearDay" : "clearNight");
const word = c => (c === 0 ? "Açık" : c === 1 ? "Çoğunlukla açık" : c === 2 ? "Parçalı bulutlu" : c === 3 ? "Kapalı" : c <= 48 ? "Sisli" : c <= 57 ? "Çiseleme" : c <= 67 ? "Yağmurlu" : c <= 77 ? "Karlı" : c <= 82 ? "Sağanak" : c <= 86 ? "Kar sağanağı" : "Gök gürültülü");
const skyOf = (c, day, size = 17) => skyGlyph(c === 0 ? "clear" : c <= 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : c <= 57 ? "drizzle" : white(c) ? "snow" : c >= 95 ? "storm" : "rain", size, INK, SUN, "#9AD8FF", !day);

// Kıyafet kuralları, hissedilen sıcaklığa (°C) göre. long: cümle, short: tek kelime.
const WEAR = [[0, "Kalın mont, bere ve eldiven", "Kalın mont"], [7, "Kalın mont ve atkı", "Kalın mont"], [12, "Mont ve kazak", "Mont"], [17, "Ceket ya da hırka", "Ceket"], [22, "İnce kazak ya da gömlek", "İnce kat"], [27, "Tişört", "Tişört"], [99, "İnce, açık renk giysi", "Tişört"]];
// Her kıyafet düzeyi için çizilen parçalar.
const DRESS = { 0: ["beanie", "hoodie", "pants", "boot"], 7: ["hoodie", "pants", "boot"], 12: ["hoodie", "pants", "sneaker"], 17: ["shirt-folded", "pants", "sneaker"], 22: ["t-shirt", "pants", "sneaker"], 27: ["t-shirt", "sneaker", "sunglasses"], 99: ["t-shirt", "sunglasses", "sneaker"] };
const NAMES = { beanie: "Bere", hoodie: "Kalın üst", pants: "Pantolon", boot: "Bot", sneaker: "Spor ayakkabı", "shirt-folded": "Gömlek", "t-shirt": "Tişört", sunglasses: "Güneş gözlüğü", umbrella: "Şemsiye", snowflake: "Kar" };
const wear = feel => WEAR.find(([max]) => feel <= max) ?? WEAR[WEAR.length - 1];
// Yanına alınacaklar: şemsiye, bot, rüzgarlık, katman.
const extras = (hours, codes) => { const out = [], rain = Math.max(0, ...hours.map(h => h.rain ?? 0)), wind = Math.max(0, ...hours.map(h => h.wind ?? 0)), f = hours.map(h => h.feel);
  if (codes.some(white)) out.push(["snowflake", "Bot giy"]); else if (rain >= 40 || codes.some(wet)) out.push(["umbrella", "Şemsiye al"]);
  if (wind >= 30) out.push(["wind", "Rüzgarlık"]);
  if (f.length && Math.max(...f) - Math.min(...f) >= 8) out.push(["stack", "Kat kat giy"]);
  return out.slice(0, 2); };

widget = {
  layout: 2,
  initialState: { w: null, place: "", err: "", at: 0 },
  refreshMinutes: 60,
  async load(ctx) {
    let here;
    try { here = await location.current({ maxAge: 1800, place: true }); } catch (e) { if (!ctx.state.w) throw e; ctx.state.w = null; ctx.state.place = ""; ctx.state.err = "location"; return; }
    const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + here.latitude.toFixed(2) + "&longitude=" + here.longitude.toFixed(2)
      + "&current=temperature_2m,apparent_temperature,weather_code,is_day&hourly=temperature_2m,apparent_temperature,weather_code,is_day,precipitation_probability,wind_speed_10m"
      + "&daily=temperature_2m_max,temperature_2m_min,apparent_temperature_min,weather_code,precipitation_probability_max,sunrise,sunset&forecast_days=7&timezone=auto&timeformat=unixtime");
    if (!r.ok) throw new Error("HTTP " + r.status + " for forecast: " + (await r.text()).slice(0, 200));
    const d = await r.json();
    if (!d.current || !d.hourly || !d.daily) throw new Error("forecast gave another shape");
    const hr = d.hourly, from = ctx.now - 3600000;
    ctx.state.w = { zone: d.timezone, temp: d.current.temperature_2m, feel: d.current.apparent_temperature, code: d.current.weather_code, day: d.current.is_day === 1, rise: d.daily.sunrise[0] * 1000, set: d.daily.sunset[0] * 1000,
      hours: hr.time.map((t, i) => ({ at: t * 1000, temp: hr.temperature_2m[i], feel: hr.apparent_temperature?.[i] ?? hr.temperature_2m[i], code: hr.weather_code[i], day: hr.is_day[i] === 1, rain: hr.precipitation_probability?.[i], wind: hr.wind_speed_10m?.[i] })).filter(h => h.at >= from).slice(0, 48),
      days: d.daily.time.map((t, i) => ({ at: t * 1000, hi: d.daily.temperature_2m_max[i], lo: d.daily.temperature_2m_min[i], feel: d.daily.apparent_temperature_min?.[i] ?? d.daily.temperature_2m_min[i], code: d.daily.weather_code[i], rain: d.daily.precipitation_probability_max?.[i] ?? 0 })) };
    ctx.state.place = here.place?.city ?? here.place?.name ?? ""; ctx.state.err = ""; ctx.state.at = ctx.now;
  },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  leftOut: { small: ["refresh"] },
  timeline(ctx) { const next = Math.ceil((ctx.now + 1000) / 3600000) * 3600000; return Array.from({ length: 6 }, (_, i) => ({ at: next + i * 3600000, state: {} })); },
  render(ctx) {
    const f = ctx.family, w = ctx.state.w, xl = f === "extraLarge", LEFT = { maxWidth: "infinity", frameAlign: "leading" }, F = ctx.units.temperature === "fahrenheit";
    const deg = v => Math.round(F ? v * 9 / 5 + 32 : v) + (F ? "°F" : "°C"), num = v => Math.round(F ? v * 9 / 5 + 32 : v) + "°";
    const at = w ? w.hours.filter(h => h.at <= ctx.now).pop() ?? w.hours[0] : null, fresh = at && ctx.now - at.at < 3600000, code = w ? (fresh ? at.code : w.code) : 2, day = w ? ctx.now >= w.rise && ctx.now < w.set : true;
    const { t, second, hero, round, root: base } = system({ ground: LOOKS[kind(code, day)], well: TRACK, ink: INK, gray: SOFT, accent: SUN }), digits = { monospacedDigit: true };
    const again = round("arrow-clockwise", "Yenile", "refresh", {}, { frameAlign: "topTrailing" });
    if (!w) return VStack({ ...base, align: "leading", spacing: 4 }, Icon("t-shirt", { font: 28, style: "duotone", color: INK, fill: SUN }), Spacer(),
      t(ctx.loadError || ctx.state.err ? "Hava alınamadı" : "Konum bekleniyor", 17, "semibold", { lineLimit: 2 }), second("Ne giysem", 15));
    // Akşam 18'den sonra öneri yarın içindir (07–19 arası), önce önümüzdeki 12 saat.
    const hourOf = ms => +formatOf("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: w.zone ?? ctx.timeZone }).format(new Date(ms)), late = hourOf(ctx.now) >= 18 && w.days[1];
    const span = late ? w.hours.filter(h => h.at >= w.days[1].at + 7 * 3600000 && h.at <= w.days[1].at + 19 * 3600000) : w.hours.filter(h => h.at >= ctx.now - 3600000 && h.at <= ctx.now + 12 * 3600000);
    const use = span.length ? span : w.hours.slice(0, 12), coldest = Math.min(...use.map(h => h.feel)), [, long, short] = wear(coldest), take = extras(use, use.map(h => h.code));
    const pieces = [...DRESS[wear(coldest)[0]], ...(take.some(x => x[0] === "umbrella") ? ["umbrella"] : [])];
    // Kıyafetin resmi: en çok 3 (küçük, orta) ya da 5 parça, 28 pt.
    const kit = (max, o = {}) => HStack({ spacing: 4, ...o }, (pieces.length > max ? [...pieces.slice(0, max - 1), pieces[pieces.length - 1]] : pieces).map(n => Icon(n, { font: 28, style: "duotone", color: INK, fill: SUN, label: NAMES[n] })));
    const when = late ? "Yarın için" : "Bugün için", feel = fresh ? at.feel : w.feel, temp = fresh ? at.temp : w.temp;
    const now = hero(ctx.state.place || "Burada", deg(temp), f === "medium" ? 28 : 34), feltLine = "Hissedilen " + deg(feel);
    const chips = take.length ? HStack({ spacing: 12, ...LEFT }, take.map(([icon, label]) => HStack({ spacing: 6 }, Icon(icon, { font: 17, color: SUN, weight: "semibold" }), t(label, 15, "semibold", { fixedSize: true })))) : null;
    const outfit = (size, lines) => VStack({ align: "leading", spacing: 6, ...LEFT }, second(when, 15), t(long, size, "bold", { lineLimit: lines, accentable: true }));
    if (f === "small") return VStack({ ...base, align: "leading", spacing: 0 }, HStack({ align: "top", ...LEFT }, now, Spacer({ minLength: 0 }), skyOf(code, day, 20)), Spacer({ minLength: 0 }),
      kit(3), Spacer({ height: 4 }), t((late ? "Yarın: " : "") + short, 17, "bold", { lineLimit: 1, minScale: 0.8 }));
    const hour = ms => formatOf(ctx.locale, { hour: "numeric", hour12: ctx.units.hours === 12, timeZone: w.zone ?? ctx.timeZone }).format(new Date(ms)).replace(" ", "");
    const next = w.hours.filter(h => h.at > ctx.now).slice(0, 6), size = 13;
    const strip = HStack({ spacing: 0, maxWidth: "infinity" }, next.map((h, i) => [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: xl ? 6 : 2, width: 38 },
      second(hour(h.at), size, { fixedSize: true }), ZStack({ height: 21 }, skyOf(h.code, h.day)), t(num(h.temp), size, "semibold", { ...digits, fixedSize: true }))]));
    if (f === "medium") return VStack({ ...base, align: "leading", spacing: 8 },
      HStack({ align: "top", spacing: 12, ...LEFT }, VStack({ align: "leading", spacing: 2, ...LEFT }, second(ctx.state.place || "Burada", 15), t(deg(temp), 28, "bold", { contentTransition: "numericText", accentable: true })),
        kit(3, { padding: { top: 6 } }), again), Spacer({ minLength: 0 }),
      VStack({ align: "leading", spacing: 8, ...LEFT }, second(when + " · " + word(code).toLowerCase(), 15), t(long, 15, "bold", { lineLimit: 2 })));
    // Büyük: üstte sıcaklık ve öneri, sonra saatler, sonra her gün için ne giyileceği.
    const today = w.days.filter(d => d.at <= ctx.now).pop() ?? w.days[0], days = w.days.filter(d => d.at > today.at + (late ? 86400000 : 0)), n = Math.min(days.length, xl ? 5 : 3);
    const row = (d, i) => HStack({ spacing: 8, height: xl ? 44 : 32, maxWidth: "infinity" }, t(d.at - today.at < 1.5 * 86400000 ? "Yarın" : formatOf(TR, { weekday: "short", timeZone: w.zone ?? ctx.timeZone }).format(new Date(d.at + 43200000)), 15, "semibold", { width: 48, frameAlign: "leading" }),
      ZStack({ width: 26 }, skyOf(d.code, true)), second(num(d.lo) + " / " + num(d.hi), 15, { ...digits, width: 72, frameAlign: "leading" }), wear(d.feel)[2] === short ? second(late ? "Yarınki gibi" : "Bugünkü gibi", 15, { ...LEFT, frameAlign: "trailing", textAlign: "trailing" }) : t(wear(d.feel)[2], 15, "semibold", { ...LEFT, frameAlign: "trailing", textAlign: "trailing" }),
      Icon(white(d.code) ? "snowflake" : "umbrella", { font: 17, color: SUN, width: 20, hidden: !(d.rain >= 40 || wet(d.code) || white(d.code)), label: white(d.code) ? "Bot" : "Şemsiye" }));
    const rule = Rectangle({ fill: "#FFFFFF1A", height: 1, margin: { vertical: xl ? 12 : 8 } });
    return VStack({ ...base, align: "leading", spacing: 0 },
      HStack({ align: "top", ...LEFT }, now, Spacer({ minLength: 0 }), again), Spacer({ minLength: 0 }),
      HStack({ ...LEFT }, kit(5), Spacer({ minLength: 8 }), second(feltLine, 15)), Spacer({ minLength: 12 }), outfit(20, 2), chips ? Spacer({ height: 8 }) : null, chips, xl ? Spacer({ minLength: 16 }) : null, xl ? strip : null, rule,
      List({ id: "gunler", spacing: 0, margin: { bottom: -8 } }, days.slice(0, n).map(row)));
  },
};
const TR = "tr-TR";
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
