const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const lu = require("react-icons/lu");
const path = require("path");
const { applyTheme } = require(process.env.SKILL + "/scripts/apply_theme.js");

const OUT = process.argv[2] || "deck.pptx";
const IMG = path.join(__dirname, "img");

const THEME = {
  name: "Health Tracker",
  headFontFace: "Arial",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "0E1211", lt1: "FFFFFF", dk2: "1C2321", lt2: "E8EEE9",
    accent1: "B9F06B", accent2: "7FD1C7", accent3: "F2B45A",
    accent4: "9AA59F", accent5: "2C3532", accent6: "E5675B",
    hlink: "B9F06B", folHlink: "7FD1C7",
  },
};
const H = THEME.colors;
const BG = H.dk1;

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625
pres.title = "Personal Health Tracker: pitch deck";
pres.author = "Gaurav";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
// C.text1 = bg dark, C.background1 = white, C.text2 = card, C.background2 = light grey
const LIME = C.accent1, TEAL = C.accent2, AMBER = C.accent3, MUTED = C.accent4, CARD = C.text2, LINE = C.accent5, RED = C.accent6;
const WHITE = C.background1, LIGHT = C.background2, DARK = C.text1;

async function icon(name, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(lu[name], { color: "#" + color, size: String(size) })
  );
  const buf = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: BG },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: 0.6, y: 1.0, w: 5.8, h: 0.4, fontSize: 13, bold: true, color: LIME, charSpacing: 3, margin: 0, align: "left" }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.45, w: 5.6, h: 1.8, fontSize: 34, bold: true, color: WHITE, valign: "top", align: "left", margin: 0, fontFace: THEME.headFontFace }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.4, w: 5.4, h: 1.0, fontSize: 16, align: "left", color: LIGHT, valign: "top", margin: 0 }, text: "" } },
  ],
});

pres.defineSlideMaster({
  title: "CONTENT_DARK",
  background: { color: BG },
  margin: [0.5, 0.5, 0.6, 0.5],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.32, w: 9.0, h: 0.75, fontSize: 28, bold: true, color: WHITE, valign: "middle", align: "left", margin: 0, fontFace: THEME.headFontFace }, text: "" } },
    { text: { text: "Personal Health Tracker", options: { x: 0.5, y: 5.2, w: 4, h: 0.3, fontSize: 10, color: MUTED, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.3, fontSize: 10, color: MUTED, align: "right" },
});

const T = (o) => ({ isTextBox: true, margin: 0, fontFace: undefined, ...o });

function card(slide, x, y, w, h, name, fill = CARD) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: LINE, width: 0.75 }, objectName: name });
}
async function iconDot(slide, x, y, d, iconName, name, fill = LIME, fg = H.dk1) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" }, objectName: name + " circle" });
  const pad = d * 0.24;
  slide.addImage({ data: await icon(iconName, fg), x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad, altText: name, objectName: name + " icon" });
}
function pill(slide, x, y, w, text, fill, color = H.dk1, name = "pill") {
  slide.addText(text, T({ shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.12, x, y, w, h: 0.28, fill: { color: fill }, color, fontSize: 10, bold: true, align: "center", valign: "middle", objectName: name }));
}

(async () => {
  // ================= 1. Title =================
  pres.addSection({ title: "Intro" });
  let s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "Intro" });
  s.addText("PERSONAL HEALTH TRACKER", { placeholder: "kicker" });
  s.addText("Your training knowledge, at hand in any gym", { placeholder: "title" });
  s.addText("One offline app for lifting, mobility, home HIIT and home-cooked food, built around what you already know.", { placeholder: "body" });
  s.addText("Pitch deck · December 2026 · v0.1.0 live on GitHub Pages", T({ x: 0.6, y: 4.75, w: 5.6, h: 0.3, fontSize: 11, color: MUTED, objectName: "Date line" }));
  s.addImage({ path: path.join(IMG, "today.png"), x: 6.55, y: 0.75, h: 4.1, w: 4.1 * 1179 / 1450, altText: "The app's Today screen: Start workout, Home HIIT, Save a link, Bookmarks and today's calories", objectName: "Today screenshot" });
  s.addNotes("Personal Health Tracker is an offline-first phone app that keeps a lifter's training, exercise know-how and food in one place, and adapts the workout to the gym as it is right now. It runs as a free web app installed to the iPhone Home Screen, and every record stays on the device. Today it serves one user; this deck is about turning it into an MVP for many.");

  // ================= 2. Problem =================
  pres.addSection({ title: "Problem and idea" });
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Problem and idea" });
  s.addText("Too many apps, with the basics behind paywalls", { placeholder: "title" });
  const probs = [
    ["LuLayers", "Too many apps", "Sets in one, calories in another, then a HIIT timer, a mobility app and the watch's own app. The data never meets."],
    ["LuLock", "Paid basics", "Custom exercises, alternatives, nutrient detail and sync often need a paid tier, or several."],
    ["LuSearchX", "Generic content", "Stock exercise lists and videos. The cues that work for you live in screenshots, reels and notes elsewhere."],
    ["LuDumbbell", "Lost mid-set", "Nobody scrolls back through a camera roll between sets to find that one form tip."],
  ];
  {
    const w = 2.025, gap = 0.3, y = 1.3, h = 3.3;
    for (let i = 0; i < probs.length; i++) {
      const x = 0.5 + i * (w + gap);
      card(s, x, y, w, h, "Problem card " + (i + 1));
      await iconDot(s, x + 0.25, y + 0.25, 0.55, probs[i][0], probs[i][1]);
      s.addText(probs[i][1], T({ x: x + 0.25, y: y + 0.95, w: w - 0.45, h: 0.4, fontSize: 16, bold: true, color: WHITE, objectName: "Problem title " + (i + 1) }));
      s.addText(probs[i][2], T({ x: x + 0.25, y: y + 1.4, w: w - 0.45, h: 1.75, fontSize: 14, color: LIGHT, valign: "top", objectName: "Problem text " + (i + 1) }));
    }
  }
  s.addText("Paywall and competitor points are our own read of the market and have not been researched yet.", T({ x: 0.5, y: 4.75, w: 9, h: 0.3, fontSize: 11, italic: true, color: MUTED, objectName: "Caveat" }));
  s.addNotes("Fitness today is split across too many apps, each with a different set of features, and most of the useful ones sit behind a paywall. None of them is built around what the user already knows. Caveat: the paywall and competitor points are unresearched; validate them before using this deck externally.");

  // ================= 3. The idea =================
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Problem and idea" });
  s.addText("Your own knowledge base on every exercise", { placeholder: "title" });
  {
    // centre form card
    const cx = 3.75, cy = 1.55, cw = 2.5, ch = 2.75;
    const sats = [
      ["LuImage", "Your screenshots", "Kept as they are, with a heading, notes, drawing and crop", 0.5, 1.3],
      ["LuYoutube", "Your videos", "YouTube and Instagram links labelled “Proper form”", 0.5, 3.05],
      ["LuNotebookPen", "Your notes and cues", "Short cues you read between sets", 6.75, 1.3],
      ["LuBookmark", "Your lists", "Mapped to the body map, bookmarked into lists like “Morning mobility”", 6.75, 3.05],
    ];
    for (const [ic, t, d, x, y] of sats) {
      const lx = x < cx ? x + 2.75 : x;
      const ly = y + 0.75;
      s.addShape(pres.shapes.LINE, { x: x < cx ? lx : cx + cw, y: ly, w: x < cx ? cx - lx : x - (cx + cw), h: 0, line: { color: LINE, width: 1.5 }, objectName: t + " connector" });
    }
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: cy, w: cw, h: ch, rectRadius: 0.15, fill: { color: LIME }, line: { type: "none" }, objectName: "Form card" });
    s.addImage({ data: await icon("LuPersonStanding", H.dk1), x: cx + 0.3, y: cy + 0.3, w: 0.6, h: 0.6, altText: "Exercise", objectName: "Form card icon" });
    s.addText("FORM CARD", T({ x: cx + 0.3, y: cy + 1.05, w: cw - 0.6, h: 0.3, fontSize: 11, bold: true, color: DARK, charSpacing: 2, objectName: "Form card kicker" }));
    s.addText("Romanian deadlift", T({ x: cx + 0.3, y: cy + 1.35, w: cw - 0.6, h: 0.75, fontSize: 20, bold: true, color: DARK, valign: "top", objectName: "Form card name" }));
    s.addText("Opens from the session screen, offline", T({ x: cx + 0.3, y: cy + 2.05, w: cw - 0.6, h: 0.55, fontSize: 13, color: DARK, valign: "top", objectName: "Form card note" }));
    for (const [ic, t, d, x, y] of sats) {
      card(s, x, y, 2.75, 1.5, t + " card");
      await iconDot(s, x + 0.2, y + 0.2, 0.45, ic, t);
      s.addText(t, T({ x: x + 0.8, y: y + 0.22, w: 1.8, h: 0.4, fontSize: 15, bold: true, color: WHITE, valign: "middle", objectName: t + " title" }));
      s.addText(d, T({ x: x + 0.2, y: y + 0.75, w: 2.4, h: 0.65, fontSize: 12, color: LIGHT, valign: "top", objectName: t + " text" }));
    }
  }
  s.addText("Swaps, plans and the coach all draw on this library, so every suggestion arrives with your own cues.", T({ x: 0.5, y: 4.72, w: 9, h: 0.35, fontSize: 14, italic: true, color: LIME, align: "center", objectName: "Takeaway" }));
  s.addNotes("This is the core idea. Each exercise has a form card that holds the user's own screenshots, with a heading, notes, drawings and crop on each, plus short cues. Video links from YouTube and Instagram are saved against the exercise under labels such as Proper form or What to focus on. Exercises map to muscles on the body map and can be bookmarked into the user's own lists. Starter entries are defaults the user can edit or delete. The same idea applies to food: users add their own branded foods and home-cooked dishes.");

  // ================= 4. Wedge: swaps =================
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Problem and idea" });
  s.addText("Bench taken? Here’s your swap, with your cues", { placeholder: "title" });
  {
    const steps = [
      ["Mark the station busy", "Bench, cable or rack: tap it during the session."],
      ["Get ranked alternatives", "From your own library, with pinned favourites first."],
      ["Keep going with your cues", "The swap opens its form card, even with no signal."],
    ];
    for (let i = 0; i < steps.length; i++) {
      const y = 1.35 + i * 1.15;
      s.addShape(pres.shapes.OVAL, { x: 0.5, y, w: 0.55, h: 0.55, fill: { color: LIME }, line: { type: "none" }, objectName: "Step " + (i + 1) + " circle" });
      s.addText(String(i + 1), T({ x: 0.5, y, w: 0.55, h: 0.55, fontSize: 18, bold: true, color: DARK, align: "center", valign: "middle", objectName: "Step " + (i + 1) + " number" }));
      s.addText(steps[i][0], T({ x: 1.3, y: y - 0.02, w: 3.6, h: 0.35, fontSize: 17, bold: true, color: WHITE, objectName: "Step " + (i + 1) + " title" }));
      s.addText(steps[i][1], T({ x: 1.3, y: y + 0.36, w: 3.6, h: 0.5, fontSize: 14, color: LIGHT, valign: "top", objectName: "Step " + (i + 1) + " text" }));
    }
    card(s, 5.3, 1.3, 4.2, 3.4, "Chart card");
    s.addChart(pres.charts.BAR, [{ name: "Weight in swap score", labels: ["Muscles worked", "Movement pattern", "Loading type", "Recent history"], values: [55, 25, 10, 10] }], {
      x: 5.45, y: 1.4, w: 3.9, h: 2.75, barDir: "bar",
      showTitle: true, title: "How a swap is scored (%)", titleColor: H.lt1, titleFontSize: 14, titleFontFace: "+mn-lt",
      chartColors: [H.accent1], showValue: true, dataLabelPosition: "outEnd", dataLabelColor: H.lt2, dataLabelFontSize: 12, dataLabelFontFace: "+mn-lt",
      catAxisLabelColor: H.lt2, catAxisLabelFontSize: 12, catAxisLabelFontFace: "+mn-lt", catAxisOrientation: "maxMin", catAxisLineShow: false,
      valAxisHidden: true, valAxisMaxVal: 65, valAxisMinVal: 0, valGridLine: { style: "none" }, catGridLine: { style: "none" },
      showLegend: false, barGapWidthPct: 60, objectName: "Swap score chart",
    });
    s.addText("Rule-based and on the device, so it works without a network or an account.", T({ x: 5.55, y: 4.15, w: 3.75, h: 0.45, fontSize: 12, color: MUTED, valign: "top", objectName: "Chart note" }));
  }
  s.addNotes("The wedge: in a crowded gym, a busy station breaks the plan. The app ranks alternatives scored on muscles worked (55%), movement pattern (25%), loading type (10%) and recent history (10%), with pinned favourites first. It's a 10-second demo, and short gym videos sell it. The claim that most workout loggers don't offer this is unresearched.");

  // ================= 5. Today =================
  pres.addSection({ title: "Product" });
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Product" });
  s.addText("Working today, free and offline", { placeholder: "title" });
  {
    const feats = [
      ["Body-map start", 1], ["Set logging, Last time", 1],
      ["Busy-gym swaps", 1], ["Form cards, 80 exercises", 1],
      ["Home HIIT player", 1], ["Own foods, by the piece", 1],
      ["Nutrients vs limits", 1], ["Rest timer", 0],
      ["Home-cooked dishes", 0], ["Garmin steps and sleep", 0],
    ];
    const w = 2.55, h = 0.55, gx = 0.2, gy = 0.15, x0 = 0.5, y0 = 1.3;
    feats.forEach(([t, live], i) => {
      const x = x0 + (i % 2) * (w + gx), y = y0 + Math.floor(i / 2) * (h + gy);
      card(s, x, y, w, h, "Feature " + t);
      s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + h / 2 - 0.07, w: 0.14, h: 0.14, fill: { color: live ? LIME : AMBER }, line: { type: "none" }, objectName: "Status " + t });
      s.addText(t, T({ x: x + 0.45, y, w: w - 0.55, h, fontSize: 14, color: WHITE, valign: "middle", objectName: "Feature label " + t }));
    });
    const ly = y0 + 5 * (h + gy) + 0.02;
    s.addShape(pres.shapes.OVAL, { x: 0.5, y: ly + 0.08, w: 0.14, h: 0.14, fill: { color: LIME }, line: { type: "none" }, objectName: "Legend live dot" });
    s.addText("Live on main (v0.1.0)", T({ x: 0.72, y: ly, w: 2.2, h: 0.3, fontSize: 12, color: LIGHT, objectName: "Legend live" }));
    s.addShape(pres.shapes.OVAL, { x: 3.25, y: ly + 0.08, w: 0.14, h: 0.14, fill: { color: AMBER }, line: { type: "none" }, objectName: "Legend built dot" });
    s.addText("Built, waiting to merge", T({ x: 3.47, y: ly, w: 2.2, h: 0.3, fontSize: 12, color: LIGHT, objectName: "Legend built" }));
    s.addImage({ path: path.join(IMG, "front.png"), x: 6.0, y: 1.3, w: 2.0, h: 2.0 * 962 / 716, altText: "Coloured front anatomy map used to start a workout", objectName: "Body map" });
    s.addText("Tap a muscle to start", T({ x: 6.0, y: 1.3 + 2.0 * 962 / 716 + 0.1, w: 2.0, h: 0.3, fontSize: 11, color: MUTED, align: "center", objectName: "Body map caption" }));
    s.addImage({ path: path.join(IMG, "nutrients.png"), x: 8.15, y: 1.3, h: 3.4, w: 3.4 * 780 / 1560, altText: "Health tab: calories eaten against goal and nutrients against daily limits", objectName: "Nutrients screenshot" });
  }
  s.addNotes("Version 0.1.0 is live on GitHub Pages. Start a workout from a coloured front and back anatomy map; log typed weights and reps with a Last time card; get busy-equipment swaps; browse about 80 editable starter exercises with form cards; run home HIIT with a full-screen player; log starter and own branded foods by grams or by the piece; and see sodium, sugar, fibre, fats, cholesterol, protein and carbs against WHO-based limits. Built but not yet merged: a rest timer that survives the phone locking, home-cooked dishes from typed ingredients, and Garmin steps, calories burnt and sleep score. Optional sync and backup through the user's own Supabase project.");

  // ================= 6. Who it's for =================
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Product" });
  s.addText("Made for self-coached lifters", { placeholder: "title" });
  {
    const fitColor = { Strong: H.accent1, Good: H.accent2, Basic: H.accent3, Early: H.accent3, "Not built": H.accent4 };
    const rows = [
      ["Self-coached lifters in crowded gyms", "Fast logging, swaps when a station is busy, last-time numbers", "Strong"],
      ["People who keep their own form library", "Annotated screenshots, saved video links, mobility drills", "Strong"],
      ["Home-cooked eaters, especially Indian households", "Dishes from typed ingredients, counting by roti, egg or piece", "Good"],
      ["Time-poor people training at home", "Interval timer for HIIT, no equipment", "Basic"],
      ["Garmin wearers", "Steps, calories burnt and sleep next to training and food", "Early"],
      ["Coaches and trainers (later)", "Clients' logs and plans in one view", "Not built"],
    ];
    const head = { fill: { color: H.dk2 }, color: H.accent4, bold: true, fontSize: 12 };
    const tbl = [[
      { text: "Segment", options: head }, { text: "What they need most", options: head }, { text: "Fit today", options: head },
    ]];
    rows.forEach((r) => tbl.push([
      { text: r[0], options: { color: H.lt1, bold: true, fontSize: 14 } },
      { text: r[1], options: { color: H.lt2, fontSize: 14 } },
      { text: r[2], options: { color: fitColor[r[2]], bold: true, fontSize: 14 } },
    ]));
    s.addTable(tbl, { x: 0.5, y: 1.25, w: 9.0, colW: [3.4, 4.3, 1.3], rowH: 0.5, valign: "middle", margin: [0, 0.1, 0, 0.1], fill: { color: H.dk1 }, border: { type: "solid", pt: 0.75, color: H.accent5 }, objectName: "Segments table" });
  }
  s.addNotes("The core user trains by feel in a commercial gym, keeps their own notes on form, and cooks at home. Self-coached lifters and people with their own form library fit strongly today. Home-cooked eaters fit well once the dishes branch merges. HIIT at home is basic, Garmin is early, and coach mode is a later segment.");

  // ================= 7. The agent =================
  pres.addSection({ title: "The agent" });
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "The agent" });
  s.addText("Next: a coach that works from your own data", { placeholder: "title" });
  {
    const steps = [
      ["LuCpu", "Checks on the phone find issues", "Plain code, offline and free: untrained muscles, missed mobility, protein or sodium off target, poor sleep before heavy days."],
      ["LuMessageSquare", "The coach explains", "Claude reads the findings and a short summary built on the device, then talks it through in your words."],
      ["LuCircleCheck", "You save with one tap", "Plans, workouts, foods and recipes arrive as drafts to Save, Edit or Dismiss. Nothing is written silently."],
    ];
    const w = 2.7, gap = 0.45, y = 1.3, h = 3.0;
    for (let i = 0; i < 3; i++) {
      const x = 0.5 + i * (w + gap);
      card(s, x, y, w, h, "Agent step " + (i + 1));
      await iconDot(s, x + 0.25, y + 0.25, 0.6, steps[i][0], steps[i][1]);
      s.addText(steps[i][1], T({ x: x + 0.25, y: y + 1.0, w: w - 0.5, h: 0.65, fontSize: 16, bold: true, color: WHITE, valign: "top", objectName: "Agent step title " + (i + 1) }));
      s.addText(steps[i][2], T({ x: x + 0.25, y: y + 1.65, w: w - 0.5, h: 1.25, fontSize: 14, color: LIGHT, valign: "top", objectName: "Agent step text " + (i + 1) }));
      if (i < 2) s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: x + w + 0.11, y: y + h / 2 - 0.1, w: 0.24, h: 0.2, rotate: 90, fill: { color: LIME }, line: { type: "none" }, objectName: "Arrow " + (i + 1) });
    }
  }
  s.addText("Estimate from the flows review: about $0.09 per weekly check-in on Claude Opus, under a cent on Claude Haiku.", T({ x: 0.5, y: 4.55, w: 9, h: 0.45, fontSize: 12, italic: true, color: MUTED, valign: "top", objectName: "Cost note" }));
  s.addNotes("Split the work in two. Plain code finds the issues: checks run offline, cost nothing, are easy to test and give the same answer every time. The agent adds what code can't: talking it through, weighing trade-offs, and drafting a plan in the user's own words. Every write is a proposal card; saving goes through the app's existing store, so sync and backups work unchanged. Cost estimates come from the agentic flows review and should be rechecked against current API pricing.");

  // ================= 8. MVP flows =================
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "The agent" });
  s.addText("Five flows make the agentic MVP", { placeholder: "title" });
  {
    const flows = [
      ["LuActivity", "“What’s off?” check-in", "The top 3 issues across training, food and recovery, with the numbers behind each.", "P0", LIME],
      ["LuListChecks", "Plan from my knowledge", "A session, mobility list or split built from your own exercises, cues, videos and lists.", "P0", LIME],
      ["LuPlus", "Add exercises and foods fast", "“Add Bulgarian split squat” or a photo of a pack label returns a filled draft.", "P0", LIME],
      ["LuCamera", "Progress photos", "Front, side and back on a set day; compare any two dates, then ask the coach.", "P1", TEAL],
      ["LuTimer", "Live updates", "Next-set weight mid-session, re-plan when time runs short, insights as you log food.", "P1", TEAL],
    ];
    for (let i = 0; i < flows.length; i++) {
      const [ic, name, desc, p, pc] = flows[i];
      const y = 1.25 + i * 0.75;
      card(s, 0.5, y, 9.0, 0.65, "Flow row " + (i + 1));
      await iconDot(s, 0.65, y + 0.1, 0.45, ic, name);
      s.addText(name, T({ x: 1.3, y, w: 2.55, h: 0.65, fontSize: 15, bold: true, color: WHITE, valign: "middle", objectName: "Flow name " + (i + 1) }));
      s.addText(desc, T({ x: 3.95, y, w: 4.65, h: 0.65, fontSize: 13, color: LIGHT, valign: "middle", objectName: "Flow text " + (i + 1) }));
      pill(s, 8.75, y + 0.185, 0.55, p, pc, DARK, "Priority " + (i + 1));
    }
  }
  s.addNotes("F1 What's off? lists the top three issues with the numbers behind each. F2 with F10 builds a session, a 10-minute mobility list or a weekly split from the user's own library, cues, notes, saved videos and lists; each planned exercise links to its form card, and anything suggested from outside the library is marked as such. F3 and F4 turn a typed name or a pack-label photo into a filled draft. Right after the MVP: F11 progress photos, which stay on the device unless the user taps Compare with coach, and F12 live updates in a session and through the day. About three weeks of evenings gets to a working MVP.");

  // ================= 9. Architecture =================
  pres.addSection({ title: "Scaling" });
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Scaling" });
  s.addText("Costs nothing to run: data lives on the phone", { placeholder: "title" });
  {
    const stats = [["$0", "running cost today"], ["100%", "of logging works offline"], ["1", "self-contained HTML file"], ["~2,300", "lines of source, one developer"]];
    stats.forEach(([n, l], i) => {
      const x = 0.5 + (i % 2) * 2.2, y = 1.3 + Math.floor(i / 2) * 1.7;
      card(s, x, y, 2.0, 1.5, "Stat " + l);
      s.addText(n, T({ x: x + 0.2, y: y + 0.18, w: 1.6, h: 0.7, fontSize: 34, bold: true, color: LIME, objectName: "Stat number " + (i + 1) }));
      s.addText(l, T({ x: x + 0.2, y: y + 0.88, w: 1.65, h: 0.5, fontSize: 13, color: LIGHT, valign: "top", objectName: "Stat label " + (i + 1) }));
    });
    // stack
    const bx = 5.0, bw = 4.5;
    const box = (y, h, title, sub, fill, tc, name) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y, w: bw, h, rectRadius: 0.1, fill: { color: fill }, line: { color: LINE, width: 0.75 }, objectName: name });
      s.addText([{ text: title, options: { bold: true, fontSize: 15, color: tc, breakLine: true } }, { text: sub, options: { fontSize: 12, color: tc } }], T({ x: bx + 0.25, y, w: bw - 0.5, h, valign: "middle", objectName: name + " text" }));
    };
    box(1.3, 1.05, "Phone: the source of truth", "React PWA · IndexedDB for records and photos · service worker", LIME, DARK, "Phone box");
    s.addText("optional two-way sync", T({ x: bx, y: 2.4, w: bw, h: 0.35, fontSize: 11, color: MUTED, align: "center", valign: "middle", objectName: "Sync label" }));
    box(2.8, 0.85, "The user's own free Supabase project", "One records table and a photos bucket", CARD, WHITE, "Supabase box");
    box(3.8, 0.85, "GitHub Pages hosting", "CI typechecks, builds and smoke-tests every push", CARD, WHITE, "Hosting box");
  }
  s.addText("To scale: one shared backend with per-user row-level security; the phone stays the source of truth.", T({ x: 0.5, y: 4.8, w: 9, h: 0.3, fontSize: 12, italic: true, color: MUTED, objectName: "Scale note" }));
  s.addNotes("The app costs nothing to run because it has no server of its own. React 18 and TypeScript, built by Vite into one self-contained HTML file. A service worker caches the page and all records and photos live in IndexedDB. Hosting is GitHub Pages with a GitHub Actions workflow. Sync is optional, to the user's own free Supabase project. This shape is ideal for one user; each user bringing their own Supabase project does not scale past enthusiasts, so the move is one multi-tenant Supabase project with row-level security. sync.ts already speaks Supabase, so this is a contained change.");

  // ================= 10. Scale path =================
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Scaling" });
  s.addText("Three steps to scale, offline-first as the moat", { placeholder: "title" });
  {
    const steps = [
      ["Finish the personal app", "Merge the rest timer, home-cooked dishes and Garmin work; release 0.2.0; use it in the gym for a few weeks."],
      ["Open the MVP", "Accounts, onboarding by goal and equipment, your own foods and workouts on a shared starter library, and the coach."],
      ["Grow", "Barcode and label scanning, per-gym equipment profiles, coach mode and more wearables."],
    ];
    const w = 2.8, gap = 0.3, y = 1.3;
    s.addShape(pres.shapes.LINE, { x: 0.5 + 0.3, y: y + 0.3, w: 2 * (w + gap), h: 0, line: { color: LINE, width: 2 }, objectName: "Timeline line" });
    steps.forEach(([t, d], i) => {
      const x = 0.5 + i * (w + gap);
      s.addShape(pres.shapes.OVAL, { x, y, w: 0.6, h: 0.6, fill: { color: LIME }, line: { type: "none" }, objectName: "Phase " + (i + 1) + " circle" });
      s.addText(String(i + 1), T({ x, y, w: 0.6, h: 0.6, fontSize: 20, bold: true, color: DARK, align: "center", valign: "middle", objectName: "Phase " + (i + 1) + " number" }));
      s.addText(t, T({ x, y: y + 0.8, w, h: 0.4, fontSize: 17, bold: true, color: WHITE, objectName: "Phase " + (i + 1) + " title" }));
      s.addText(d, T({ x, y: y + 1.22, w: w - 0.1, h: 1.1, fontSize: 14, color: LIGHT, valign: "top", objectName: "Phase " + (i + 1) + " text" }));
    });
    const chans = ["“Bench taken?” gym clips", "Home-cooking wedge", "Shared workout image with install link", "QR codes at crowded gyms"];
    s.addText("HOW USERS FIND IT", T({ x: 0.5, y: 3.8, w: 4, h: 0.3, fontSize: 11, bold: true, color: MUTED, charSpacing: 2, objectName: "Channels label" }));
    const cw = (9 - 3 * 0.2) / 4;
    chans.forEach((c, i) => {
      s.addText(c, T({ shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.1, x: 0.5 + i * (cw + 0.2), y: 4.15, w: cw, h: 0.6, fill: { color: CARD }, line: { color: LINE, width: 0.75 }, fontSize: 13, color: WHITE, align: "center", valign: "middle", objectName: "Channel " + (i + 1) }));
    });
  }
  s.addNotes("Scale in three steps, keeping offline-first as the moat and giving up the zero-cost rule only when paying users cover it. Channels: short gym videos of the swap, the home-cooking wedge for Indian households, adding an install link and referral to the workout image that already goes to WhatsApp, and QR codes at crowded gyms with that gym's equipment preloaded. Measure weekly active loggers, sessions per user per week and day-30 retention.");

  // ================= 11. Money =================
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Scaling" });
  s.addText("How it could pay for itself", { placeholder: "title" });
  pill(s, 7.3, 0.55, 2.2, "SUGGESTION, NOT RESEARCHED", AMBER, DARK, "Unresearched tag");
  {
    const col = (x, title, sub, items, fill, tc, name) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.3, w: 3.0, h: 3.3, rectRadius: 0.12, fill: { color: fill }, line: { color: LINE, width: 0.75 }, objectName: name });
      s.addText(title, T({ x: x + 0.25, y: 1.5, w: 2.5, h: 0.45, fontSize: 22, bold: true, color: tc, objectName: name + " title" }));
      s.addText(sub, T({ x: x + 0.25, y: 1.95, w: 2.5, h: 0.3, fontSize: 12, color: tc, objectName: name + " sub" }));
      s.addText(items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })), T({ x: x + 0.25, y: 2.4, w: 2.55, h: 2.05, fontSize: 14, color: tc, valign: "top", paraSpaceAfter: 6, objectName: name + " list" }));
    };
    col(0.5, "Free", "The whole personal app", ["Logging and swaps", "Exercise and form library", "Food and nutrients", "Home HIIT"], CARD, WHITE, "Free tier");
    col(3.75, "Pro", "Pays for the coach and backend", ["Coach check-ins and plans", "Garmin and Apple Health sync", "Unlimited photo sync"], LIME, DARK, "Pro tier");
    const adds = [["Coach seats", "Each trainer brings 10 to 50 users"], ["Gym partnerships", "Gyms offer it with their equipment preloaded"], ["Affiliate links", "Gear and recipe ingredients"]];
    s.addText("ADD-ONS", T({ x: 7.05, y: 1.3, w: 2.45, h: 0.3, fontSize: 11, bold: true, color: MUTED, charSpacing: 2, objectName: "Add-ons label" }));
    adds.forEach(([t, d], i) => {
      const y = 1.7 + i * 0.98;
      s.addText(t, T({ x: 7.05, y, w: 2.45, h: 0.32, fontSize: 15, bold: true, color: WHITE, objectName: "Add-on " + (i + 1) }));
      s.addText(d, T({ x: 7.05, y: y + 0.33, w: 2.45, h: 0.55, fontSize: 13, color: LIGHT, valign: "top", objectName: "Add-on text " + (i + 1) }));
    });
  }
  s.addText("No ads: they break offline use and erode trust around health data. Prices to be tested in INR and USD.", T({ x: 0.5, y: 4.75, w: 9, h: 0.3, fontSize: 12, italic: true, color: MUTED, objectName: "Money note" }));
  s.addNotes("A freemium subscription is the main line; the rest add to it. These are suggestions from the product plan and have not been researched: no price points or competitor pricing have been checked. Test monthly and yearly prices in INR and USD before committing.");

  // ================= 12. Risks =================
  pres.addSection({ title: "Risks and next steps" });
  s = pres.addSlide({ masterName: "CONTENT_DARK", sectionTitle: "Risks and next steps" });
  s.addText("Main risk is cost, so Pro arrives with the coach", { placeholder: "title" });
  {
    const risks = [
      ["Coach and backend costs grow with users", "Coach only in Pro, rate limits per plan, summaries built on the phone"],
      ["Health advice liability", "“Not medical advice” framing; the coach flags issues, it doesn't prescribe"],
      ["Garmin access needs approval", "Keep the export import as a fallback until approved"],
      ["Food data quality for home dishes", "Users own their dishes; estimates and their sources are marked"],
      ["A crowded fitness-app market", "Stay narrow: busy-gym swaps, own form library and home cooking"],
    ];
    s.addText("RISK", T({ x: 0.7, y: 1.2, w: 3, h: 0.25, fontSize: 11, bold: true, color: MUTED, charSpacing: 2, objectName: "Risk header" }));
    s.addText("MITIGATION", T({ x: 4.9, y: 1.2, w: 3, h: 0.25, fontSize: 11, bold: true, color: MUTED, charSpacing: 2, objectName: "Mitigation header" }));
    for (let i = 0; i < risks.length; i++) {
      const y = 1.5 + i * 0.68;
      card(s, 0.5, y, 9.0, 0.58, "Risk row " + (i + 1));
      s.addText(risks[i][0], T({ x: 0.7, y, w: 3.8, h: 0.58, fontSize: 14, bold: true, color: WHITE, valign: "middle", objectName: "Risk " + (i + 1) }));
      s.addImage({ data: await icon("LuShieldCheck", H.accent1), x: 4.5, y: y + 0.15, w: 0.28, h: 0.28, altText: "Mitigation", objectName: "Mitigation icon " + (i + 1) });
      s.addText(risks[i][1], T({ x: 4.9, y, w: 4.45, h: 0.58, fontSize: 13, color: LIGHT, valign: "middle", objectName: "Mitigation " + (i + 1) }));
    }
  }
  s.addNotes("The biggest risk is cost: a coach and a shared backend end the zero-cost rule, so the paid tier has to arrive with them. Health data also falls under India's DPDP Act and GDPR, so full export and account deletion ship from day one.");

  // ================= 13. Next steps =================
  s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "Risks and next steps" });
  s.addText("NEXT STEPS", { placeholder: "kicker" });
  s.addText("Put the MVP in front of 10 gym friends", { placeholder: "title" });
  s.addText("Success looks like weekly active loggers who are still logging at day 30.", { placeholder: "body" });
  {
    const items = [
      "Merge the open work and release 0.2.0",
      "Decide when to drop the zero-cost rule and what Pro includes",
      "Move sync to one shared backend with Apple and Google sign-in",
      "Settle the coach flows and size their cost per user",
      "Track day-30 retention with the first 10 users",
    ];
    card(s, 6.2, 0.85, 3.3, 4.0, "Next steps card");
    for (let i = 0; i < items.length; i++) {
      const y = 1.05 + i * 0.74;
      s.addImage({ data: await icon("LuCircleCheck", H.accent1), x: 6.4, y: y + 0.02, w: 0.3, h: 0.3, altText: "Step", objectName: "Next step icon " + (i + 1) });
      s.addText(items[i], T({ x: 6.85, y, w: 2.5, h: 0.66, fontSize: 13, color: WHITE, valign: "top", objectName: "Next step " + (i + 1) }));
    }
  }
  s.addNotes("Next steps from the product plan. The ask: try the MVP with ten gym friends and judge it on day-30 retention.");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
