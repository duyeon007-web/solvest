/* 소개 페이지: content.js 내용을 화면에 채워 넣어요 */
(function () {
  const { S, won, num, eok, pct, calc, setLogo } = window.UI;
  const $ = (id) => document.getElementById(id);
  const P = S.plant, I = S.invest;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  setLogo();
  /* v2 폴더에서는 로고 그림이 한 칸 위 폴더에 있어요 */
  document.querySelectorAll("[data-logo] img").forEach((img) => (img.src = "../" + img.getAttribute("src")));
  document.title = S.name + " | " + S.slogan;

  /* ---------- 첫 화면 ---------- */
  $("hero-title").innerHTML = S.hero.title;
  $("hero-desc").textContent = S.hero.desc;

  /* 패널 배치도: 패널 1,000장, 한 장 = 조각 여러 개 */
  const COLS = 40, ROWS = 25, PANELS = COLS * ROWS;
  const perPanel = I.totalPieces / PANELS;
  const W = 10, H = 6, GX = 2, GY = 2, BLOCK = 5, BGAP = 6;   // 5줄마다 통로
  const y = (r) => r * (H + GY) + Math.floor(r / BLOCK) * BGAP;
  const svgW = COLS * (W + GX) - GX, svgH = y(ROWS - 1) + H;
  const funded = Math.round(P.fundedRate * PANELS);

  let rects = "";
  for (let c = 0; c < COLS; c++)
    for (let r = 0; r < ROWS; r++)
      rects += `<rect x="${c * (W + GX)}" y="${y(r)}" width="${W}" height="${H}" rx="1" data-i="${c * ROWS + r}" data-c="${c}"/>`;
  const svg = $("field-svg");
  svg.setAttribute("viewBox", `0 0 ${svgW} ${svgH}`);
  svg.innerHTML = rects;

  $("field-name").textContent = P.name + " 패널 배치도";
  $("field-funded").textContent = "모집 " + pct(P.fundedRate) + " (시연)";
  const tipDefault = `패널 한 장은 조각 ${num(perPanel)}개, ${eok(perPanel * I.piecePrice / 1e8)}어치예요. 칠해진 패널이 지금까지 모인 만큼이에요.`;
  const tip = $("field-tip");
  tip.textContent = tipDefault;

  const all = svg.querySelectorAll("rect");
  const fill = () => all.forEach((el) => +el.dataset.i < funded && el.classList.add("on"));
  if (calm) fill();
  else {
    /* 햇살이 왼쪽에서 오른쪽으로 번지듯 한 번만 채워져요 */
    all.forEach((el) => {
      if (+el.dataset.i >= funded) return;
      setTimeout(() => el.classList.add("on"), 300 + +el.dataset.c * 28);
    });
  }

  let picked = null;
  const pick = (el) => {
    if (picked) picked.classList.remove("pick");
    picked = el;
    el.classList.add("pick");
    const i = +el.dataset.i, from = i * perPanel + 1;
    tip.textContent = `${num(i + 1)}번 패널: ${num(from)}~${num(from + perPanel - 1)}번 조각, ${eok(perPanel * I.piecePrice / 1e8)}, ${i < funded ? "모집 완료" : "모집 중"}`;
  };
  svg.addEventListener("pointerover", (e) => e.target.tagName === "rect" && pick(e.target));
  svg.addEventListener("pointerleave", () => { if (picked) picked.classList.remove("pick"); picked = null; tip.textContent = tipDefault; });

  $("field-facts").innerHTML = [
    ["설비 용량", num(P.capacityKW) + "kW"],
    ["1조각", won(I.piecePrice)],
    ["목표 배당률", "연 " + pct(I.targetYield)],
  ].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("");

  /* ---------- 문제와 해법 ---------- */
  document.querySelector("[data-name-solution]").textContent = S.name + "는";
  $("pairs").innerHTML = S.problems.map((p, i) => {
    const s = S.solutions[i] || { title: "", desc: "" };
    return `<div class="pair"><div><h3>${p.title}</h3><p>${p.desc}</p></div><div><h3>${s.title}</h3><p>${s.desc}</p></div></div>`;
  }).join("");

  /* ---------- 작동 방식 ---------- */
  $("steps").innerHTML = S.steps.map((s) => `<li><h3>${s.title}</h3><p>${s.desc}</p></li>`).join("");

  /* ---------- 발전소 ---------- */
  $("plant-title").textContent = P.name;
  $("plant-loc").textContent = P.location + ", 약 " + num(P.areaPyeong) + "평 유휴토지";
  $("plant-spec").innerHTML = [
    ["설비 용량", num(P.capacityKW) + "kW"],
    ["연간 예상 발전량", num(P.annualMWh) + "MWh"],
    ["총 사업비", eok(P.landCost + P.buildCost)],
    ["모집 목표", eok(calc.fundGoal / 1e8)],
  ].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("");
  $("plant-adv").innerHTML = P.advantages.map((a) => `<li><b>${a.title}</b><p>${a.desc}</p></li>`).join("");

  /* ---------- 수익 구조: 길이가 금액에 비례하는 막대 ---------- */
  const rows = [
    ["전력 판매 (SMP)", P.smpRevenue, ""],
    ["REC 판매", P.recRevenue, ""],
    ["보험·유지보수", P.opCost, "minus"],
    ["순수익", calc.netRevenue, "total"],
  ];
  const maxV = Math.max(...rows.map((r) => r[1]));
  $("ledger").innerHTML = rows.map(([t, v, k]) =>
    `<div class="lrow ${k}"><span>${t}</span><i style="width:${Math.max((v / maxV) * 100, 1.5)}%"></i><b>${k === "minus" ? "−" : k ? "" : "+"}${eok(v)}</b></div>`).join("");
  $("revenue").innerHTML = S.revenue.map((r) => `<li><b>${r.title}</b><p>${r.desc}</p></li>`).join("");

  /* ---------- 왜 지금 ---------- */
  $("why-now").innerHTML = S.whyNow.map((w) => `<li><small>${w.tag}</small><b>${w.title}</b><p>${w.desc}</p></li>`).join("");
  const thisYear = new Date().getFullYear();
  const maxR = Math.max(...S.rps.map((r) => r[1]));
  $("rps").innerHTML = S.rps.map(([yr, v]) =>
    `<div class="bar ${yr === thisYear ? "now" : ""}"><b>${v}%</b><i data-h="${(v / maxR) * 82}" style="height:${calm ? (v / maxR) * 82 : 0}%"></i><span>${yr === thisYear ? "올해" : yr}</span></div>`).join("");

  /* ---------- 비교 표 ---------- */
  const h = S.compare.headers.map((x) => (x === "SERVICE" ? S.name : x));
  $("compare-table").innerHTML =
    `<thead><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>` +
    S.compare.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") + "</tbody>";

  /* ---------- 로드맵 ---------- */
  $("road").innerHTML = S.roadmap.map((r, i) =>
    `<li class="${i ? "" : "now"}"><small>${r.period}${i ? "" : ", 지금 여기"}</small><h3>${r.round}</h3><ul>${r.items.map((x) => `<li>${x}</li>`).join("")}</ul></li>`).join("");

  /* ---------- 팀 ---------- */
  $("team-list").innerHTML = S.team.map((t) => `<li><b>${t.role}</b><span>${t.desc}</span></li>`).join("");
  $("partners").innerHTML = S.partners.map((p) => `<li><b>${p.name}</b><span>${p.desc}</span></li>`).join("");
  $("partner-note").textContent = S.partnerNote;

  /* ---------- FAQ ---------- */
  $("faq-list").innerHTML = S.faq.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join("");
  $("footer-note").textContent = S.contestNote;

  /* ---------- 스크롤 ---------- */
  const nav = $("nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 8), { passive: true });

  if (!calm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll("[data-h]").forEach((b) => (b.style.height = b.dataset.h + "%"));
      io.unobserve(e.target);
    }), { threshold: 0.3 });
    io.observe($("rps"));
  }
})();
