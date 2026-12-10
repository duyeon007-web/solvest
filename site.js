/* 소개 페이지: content.js 내용을 화면에 채워 넣어요 */
(function () {
  const { S, ICONS, won, num, eok, pct, calc, setLogo } = window.UI;
  const $ = (id) => document.getElementById(id);
  const P = S.plant, I = S.invest;

  setLogo();
  document.title = S.name + " | " + S.slogan;

  /* 첫 화면 */
  $("hero-eyebrow").textContent = S.hero.eyebrow;
  $("hero-title").innerHTML = S.hero.title.replace(/발전소의 주인/, "<em>발전소의 주인</em>");
  $("hero-desc").textContent = S.hero.desc;
  $("hero-stats").innerHTML = [
    [num(P.capacityKW) + "kW", "첫 발전소 용량"],
    [won(I.piecePrice), "1조각 가격"],
    ["연 " + pct(I.targetYield), "목표 배당률"],
  ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");

  const pieces = S.demoUserPieces;
  $("hero-phone").innerHTML = `
    <div class="phone-notch"></div>
    <div class="mini-label">내 투자</div>
    <div class="mini-card">
      <div class="mini-label">총 투자금</div>
      <div class="mini-big">${won(pieces * I.piecePrice)}</div>
      <div class="up" style="font-size:13px">이번 달 배당 +${won(pieces * calc.monthlyPerPiece)}</div>
    </div>
    <div class="mini-card">
      <div class="mini-label" style="margin-bottom:6px">${P.name}</div>
      <div class="mini-row"><span>보유 조각</span><b>${pieces}조각</b></div>
      <div class="mini-row"><span>목표 배당률</span><b>연 ${pct(I.targetYield)}</b></div>
      <div class="mini-row"><span>내 조각이 만든 전기</span><b>${num(pieces * calc.kwhPerPieceYear / 12)}kWh/월</b></div>
    </div>
    <div class="mini-card">
      <div class="mini-label">오늘 발전량</div>
      <svg viewBox="0 0 240 70" style="width:100%;height:70px;margin-top:6px">
        <defs><linearGradient id="hg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1f64b0" stop-opacity=".35"/><stop offset="1" stop-color="#1f64b0" stop-opacity="0"/></linearGradient></defs>
        <path d="M0 68 C40 68 60 10 120 8 S200 68 240 68 Z" fill="url(#hg)"/>
        <path d="M0 68 C40 68 60 10 120 8 S200 68 240 68" fill="none" stroke="#1f64b0" stroke-width="2.5"/>
      </svg>
    </div>`;

  /* 카드 목록 */
  const card = (icon, color, t, d, extra = "") =>
    `<div class="card reveal">${icon ? `<div class="icon ${color}">${ICONS[icon]}</div>` : ""}${extra}<h3>${t}</h3><p>${d}</p></div>`;

  document.querySelector("[data-solution-label]").textContent = S.name + "의 해법";
  $("problems").innerHTML = S.problems.map((p, i) => card(["coin", "users", "sun"][i], "red", p.title, p.desc)).join("");
  $("solutions").innerHTML = S.solutions.map((p, i) => card(["pieces", "chart", "bolt"][i], "green", p.title, p.desc)).join("");
  $("steps").innerHTML = S.steps.map((s, i) => `<div class="card step reveal"><div class="num">${i + 1}</div><h3>${s.title}</h3><p>${s.desc}</p></div>`).join("");
  $("why-now").innerHTML = S.whyNow.map((w) => card("", "", w.title, w.desc, `<span class="tag">${w.tag}</span>`)).join("");

  /* RPS 막대 */
  const maxR = Math.max(...S.rps.map((r) => r[1]));
  $("rps").innerHTML = S.rps.map(([y, v], i) =>
    `<div class="bar ${i === S.rps.length - 1 ? "hl" : ""}"><b>${v}%</b><i data-h="${(v / maxR) * 72}" style="height:0"></i><span>${y}</span></div>`).join("");

  /* 발전소 */
  $("plant-title").textContent = P.name + ", " + num(P.capacityKW) + "kW";
  $("plant-loc").textContent = P.location + " · 약 " + num(P.areaPyeong) + "평 유휴토지";
  $("plant-badge").innerHTML = "☀️ 연간 약 " + num(P.annualMWh) + "MWh 발전 예상";
  $("plant-adv").innerHTML = P.advantages.map((a) =>
    `<div class="adv"><div class="check">✓</div><div><b>${a.title}</b><p>${a.desc}</p></div></div>`).join("");
  $("plant-spec").innerHTML = [
    ["총 사업비", eok(P.landCost + P.buildCost)],
    ["모집 목표", eok(calc.fundGoal / 1e8)],
  ].map(([s, b]) => `<div><span>${s}</span><b>${b}</b></div>`).join("");

  /* 수익 구조 */
  $("flow").innerHTML = `
    <div class="flow-row"><span>전력 판매 (SMP)</span><span class="v">+${eok(P.smpRevenue)}</span></div>
    <div class="flow-row"><span>REC 판매</span><span class="v">+${eok(P.recRevenue)}</span></div>
    <div class="flow-row"><span>보험·유지보수</span><span class="v minus">−${eok(P.opCost)}</span></div>
    <div class="flow-row total"><span><b>순수익</b></span><span class="v">${eok(calc.netRevenue)}</span></div>`;
  $("revenue").innerHTML = S.revenue.map((r, i) => card(["bolt", "leaf", "pieces", "sun"][i], ["navy", "green", "navy", "sun"][i], r.title, r.desc)).join("");

  /* 비교 표 */
  const h = S.compare.headers.map((x) => (x === "SERVICE" ? S.name : x));
  $("compare-table").innerHTML =
    `<thead><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>` +
    S.compare.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") + "</tbody>";

  /* 로드맵 */
  $("road").innerHTML = S.roadmap.map((r, i) =>
    `<div class="card reveal"><span class="tag ${i ? "gray" : ""}">${r.period}${i ? "" : " · 지금"}</span><h3>${r.round}</h3><ul>${r.items.map((x) => `<li>${x}</li>`).join("")}</ul></div>`).join("");

  /* 팀 */
  $("team-list").innerHTML = S.team.map((t) =>
    `<div class="card person reveal"><div class="avatar">${ICONS.person}</div><h3>${t.role}</h3><p>${t.desc}</p></div>`).join("");
  $("partners").innerHTML = S.partners.map((p) => `<div class="partner reveal"><b>${p.name}</b><span>${p.desc}</span></div>`).join("");
  $("partner-note").textContent = "※ " + S.partnerNote;

  /* FAQ */
  $("faq-list").innerHTML = S.faq.map((f) => `<details class="reveal"><summary>${f.q}</summary><p>${f.a}</p></details>`).join("");

  $("footer-note").textContent = S.contestNote;

  /* 스크롤 효과 */
  const nav = $("nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 8), { passive: true });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("show");
      e.target.querySelectorAll("[data-h]").forEach((b) => (b.style.height = b.dataset.h + "%"));
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  io.observe($("rps"));
})();
