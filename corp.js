/* 기업 홈페이지: content.js 내용을 화면에 채워 넣어요 */
(function () {
  const { S, won, num, eok, pct, calc, setLogo } = window.UI;
  const $ = (id) => document.getElementById(id);
  const P = S.plant, I = S.invest, C = S.corp;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  setLogo();
  document.title = S.name + " | " + S.slogan;

  /* ---------- 첫 화면 ---------- */
  $("hero-title").innerHTML = C.title;
  $("hero-desc").textContent = C.desc;

  /* 패널 배치 계획: 패널 1,000장 (50열 × 20줄), 10열·5줄마다 통로 */
  const narrow = innerWidth < 640;
  const COLS = narrow ? 25 : 50, ROWS = narrow ? 40 : 20, PANELS = COLS * ROWS;
  const perPanel = I.totalPieces / PANELS;
  const W = 14, H = 7, GX = 2, GY = 2, AX = 10, AY = 8;
  const x = (c) => c * (W + GX) + Math.floor(c / 10) * AX;
  const y = (r) => r * (H + GY) + Math.floor(r / 5) * AY;
  const svgW = x(COLS - 1) + W, svgH = y(ROWS - 1) + H;
  let rects = "";
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      rects += `<rect x="${x(c)}" y="${y(r)}" width="${W}" height="${H}" data-i="${r * COLS + c}" data-c="${c}"${(r + c) % 7 === 0 ? ' class="alt"' : ""}/>`;
  const BAND = Math.round(svgW * 0.16);
  const svg = $("field-svg");
  svg.setAttribute("viewBox", `0 0 ${svgW} ${svgH}`);
  svg.innerHTML = `<defs><linearGradient id="sun-g" x1="0" x2="1"><stop offset="0" stop-color="#f7b500" stop-opacity="0"/><stop offset=".7" stop-color="#f7b500" stop-opacity=".9"/><stop offset="1" stop-color="#ffd659" stop-opacity="0"/></linearGradient></defs>` +
    rects + `<rect id="sunband" class="band" x="-${BAND}" y="-4" width="${BAND}" height="${svgH + 8}" fill="url(#sun-g)" opacity="0"/>`;

  const capText = `${P.name} 발전소 배치 계획 · 패널 ${num(PANELS)}장 · ${num(P.capacityKW)}kW`;
  const tipDefault = `패널 한 장 = 조각 ${num(perPanel)}개`;
  $("field-name").textContent = capText;
  const tip = $("field-tip");
  tip.textContent = tipDefault;

  const all = svg.querySelectorAll("rect[data-i]");

  let picked = null;
  svg.addEventListener("pointerover", (e) => {
    if (e.target.tagName !== "rect") return;
    if (picked) picked.classList.remove("pick");
    picked = e.target;
    picked.classList.add("pick");
    const i = +picked.dataset.i;
    tip.textContent = `${num(i + 1)}번 패널 · 조각 ${num(perPanel)}개 · ${eok(perPanel * I.piecePrice / 1e8)}`;
  });
  svg.addEventListener("pointerleave", () => { if (picked) picked.classList.remove("pick"); picked = null; tip.textContent = tipDefault; });

  /* ---------- 회사 소개 ---------- */
  $("statement").textContent = C.statement;
  $("mv").innerHTML = [["미션", C.mission], ["비전", C.vision]]
    .map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("");

  /* ---------- 문제와 해법 ---------- */
  $("sol-name").textContent = S.name + "는";
  $("pairs").innerHTML = S.problems.map((p, i) => {
    const s = S.solutions[i] || { title: "", desc: "" };
    return `<div class="pair"><div><h3>${p.title}</h3><p>${p.desc}</p></div><div><h3>${s.title}</h3><p>${s.desc}</p></div></div>`;
  }).join("");

  /* ---------- 사업 영역 ---------- */
  $("biz").innerHTML = C.business.map((b) => `<li><b>${b.name}</b><p>${b.desc}</p></li>`).join("");

  /* ---------- 첫 프로젝트 ---------- */
  $("plant-title").textContent = P.name + " 태양광 발전소";
  $("plant-loc").textContent = P.location + ", 약 " + num(P.areaPyeong) + "평 유휴토지";
  $("plant-spec").innerHTML = [
    ["설비 용량", num(P.capacityKW) + "kW"],
    ["연간 예상 발전량", num(P.annualMWh) + "MWh"],
    ["총 사업비", eok(P.landCost + P.buildCost)],
    ["조각 발행", num(I.totalPieces) + "조각"],
    ["1조각 가격", won(I.piecePrice)],
    ["목표 배당률", "연 " + pct(I.targetYield)],
  ].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("");
  $("plant-adv").innerHTML = P.advantages.map((a) => `<li><b>${a.title}</b><p>${a.desc}</p></li>`).join("");

  /* ---------- 사업 구조 ---------- */
  $("steps").innerHTML = S.steps.map((s) => `<li><h3>${s.title}</h3><p>${s.desc}</p></li>`).join("");
  const rows = [
    ["전력 판매 (SMP)", P.smpRevenue, ""],
    ["REC 판매", P.recRevenue, ""],
    ["보험·유지보수", P.opCost, "minus"],
    ["순수익", calc.netRevenue, "total"],
  ];
  const maxV = Math.max(...rows.map((r) => r[1]));
  $("ledger").innerHTML = rows.map(([t, v, k]) =>
    `<div class="lrow ${k}"><span>${t}</span><i data-w="${Math.max((v / maxV) * 100, 1.5)}"></i><b>${k === "minus" ? "−" : k ? "" : "+"}${eok(v)}</b></div>`).join("");
  $("revenue").innerHTML = S.revenue.map((r) => `<li><b>${r.title}</b><p>${r.desc}</p></li>`).join("");

  /* ---------- 시장과 제도 ---------- */
  $("why-now").innerHTML = S.whyNow.map((w) => `<li><small>${w.tag}</small><b>${w.title}</b><p>${w.desc}</p></li>`).join("");
  const thisYear = new Date().getFullYear();
  const maxR = Math.max(...S.rps.map((r) => r[1]));
  $("rps").innerHTML = S.rps.map(([yr, v]) =>
    `<div class="bar ${yr === thisYear ? "now" : ""}"><b>${v}%</b><i data-h="${(v / maxR) * 82}"></i><span>${yr === thisYear ? "올해" : yr}</span></div>`).join("");

  /* ---------- 성장 계획 ---------- */
  $("road").innerHTML = S.roadmap.map((r, i) =>
    `<li class="${i ? "" : "now"}"><small>${r.period}${i ? "" : " · 진행 중"}</small><h3>${r.round}</h3><ul>${r.items.map((t) => `<li>${t}</li>`).join("")}</ul></li>`).join("");

  /* ---------- 팀 ---------- */
  $("team-list").innerHTML = S.team.map((t) => `<li><b>${t.role}</b><span>${t.desc}</span></li>`).join("");
  $("partners").innerHTML = S.partners.map((p) => `<li><b>${p.name}</b><span>${p.desc}</span></li>`).join("");
  $("partner-note").textContent = S.partnerNote;
  $("footer-note").textContent = S.contestNote;

  /* ---------- 움직임 (GSAP + ScrollTrigger + Lenis) ---------- */
  const nav = $("nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 8), { passive: true });

  const grow = (root) => {
    root.querySelectorAll("[data-h]").forEach((b) => (b.style.height = b.dataset.h + "%"));
    root.querySelectorAll("[data-w]").forEach((b) => (b.style.width = b.dataset.w + "%"));
  };
  const finishField = () => all.forEach((el) => el.classList.add("on"));
  const g = window.gsap;
  if (calm || !g) { finishField(); grow(document); return; }

  g.registerPlugin(window.ScrollTrigger);

  /* 부드러운 스크롤 */
  if (window.Lenis) {
    const lenis = new Lenis({ duration: 1.1, anchors: { offset: -72 } });
    lenis.on("scroll", ScrollTrigger.update);
    g.ticker.add((t) => lenis.raf(t * 1000));
    g.ticker.lagSmoothing(0);
  }

  /* 첫 화면: 제목이 한 줄씩 올라오고, 햇살이 왼쪽에서 오른쪽으로 지나가며 패널이 켜져요 */
  const h1 = $("hero-title");
  h1.innerHTML = C.title.split("<br>").map((l) => `<span class="line"><span>${l}</span></span>`).join("");
  const jitter = Array.from(all, () => Math.random() * 0.08);
  const when = (i, el) => +el.dataset.c * 0.022 + jitter[i];
  const tl = g.timeline({ defaults: { ease: "expo.out" } });
  tl.from("#hero-title .line > span", { yPercent: 105, duration: 1.2, stagger: 0.1 })
    .from("#hero-desc", { opacity: 0, y: 14, duration: 1 }, 0.35)
    .fromTo("#sunband", { attr: { x: -BAND }, opacity: 1 }, { attr: { x: svgW + 40 }, duration: 1.25, ease: "none" }, 0.45)
    .to("#sunband", { opacity: 0, duration: 0.3 }, 1.55)
    .to(all, { fill: (i, el) => (el.classList.contains("alt") ? "#2b72bf" : "#1f64b0"), duration: 0.7, ease: "power2.out", stagger: when }, 0.62)
    .from(".field-cap", { opacity: 0, duration: 0.8 }, 1.4)
    .add(() => { finishField(); g.set(all, { clearProps: "fill" }); });

  /* 그래프는 화면에 들어올 때 값만큼 자라요 */
  ["#ledger", "#rps"].forEach((sel) =>
    ScrollTrigger.create({ trigger: sel, start: "top 80%", once: true, onEnter: () => grow(document.querySelector(sel)) }));
})();
