/* v3 소개 페이지: content.js 내용으로 분양 현황판과 안내 표를 채워요 */
(function () {
  const { S, won, num, eok, pct, calc, setLogo } = window.UI;
  const $ = (id) => document.getElementById(id);
  const P = S.plant, I = S.invest;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  setLogo();
  /* v3 폴더에서는 로고 그림이 한 칸 위 폴더에 있어요 */
  document.querySelectorAll("[data-logo] img").forEach((img) => (img.src = "../" + img.getAttribute("src")));
  document.title = S.name + " | " + S.slogan;

  /* ---------- 첫 화면 문구 ---------- */
  $("hero-title").innerHTML = S.hero.title;
  $("hero-desc").textContent = S.hero.desc;

  /* ---------- 배치표: 패널 1,000장 = 10블록 × 100장 ---------- */
  const BLOCKS = 10, PER_BLOCK = 100, PANELS = BLOCKS * PER_BLOCK;
  const perPanel = I.totalPieces / PANELS;                      // 패널 1장 = 조각 몇 개
  const panelWon = perPanel * I.piecePrice;                     // 패널 1장 금액
  const wattPerPiece = (P.capacityKW * 1000) / I.totalPieces;   // 1조각 = 패널 몇 W
  const soldCount = Math.round(P.fundedRate * PANELS);
  const letters = "ABCDEFGHIJ";

  /* 늘 같은 모양이 나오도록 정해진 순서로 섞어요 (앞 블록일수록 먼저 팔림) */
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const order = Array.from({ length: PANELS }, (_, i) => ({ i, k: rnd() + Math.floor(i / PER_BLOCK) * 0.09 }))
    .sort((a, b) => a.k - b.k).map((o) => o.i);
  const sold = new Set(order.slice(0, soldCount));

  const blocksEl = $("blocks");
  let html = "";
  for (let b = 0; b < BLOCKS; b++) {
    let n = 0, cells = "";
    for (let j = 0; j < PER_BLOCK; j++) {
      const i = b * PER_BLOCK + j, s = sold.has(i);
      if (s) n++;
      const d = calm ? 0 : 200 + b * 55 + j * 3;
      cells += `<i class="cell${s ? " sold" : ""}" data-i="${i}" style="--d:${d}ms"></i>`;
    }
    if (b === BLOCKS / 2) html += `<p class="aisle"><span>관리 통로</span></p>`;
    html += `<div class="block"><p class="block-name">${letters[b]}블록<span>${n}/${PER_BLOCK}</span></p><div class="cells">${cells}</div></div>`;
  }
  blocksEl.innerHTML = html;
  blocksEl.setAttribute("aria-label",
    `${P.name} 조각 배치표. 패널 ${num(PANELS)}장 중 ${num(soldCount)}장 분양 완료, ${num(PANELS - soldCount)}장 남음. 시연용 값이에요.`);

  $("board-name").textContent = P.name + " 조각 배치표";
  $("board-foot").textContent =
    `칸 하나가 패널 1장이에요. 패널 1장 = ${num(perPanel)}조각 = ${eok(panelWon / 1e8)}. 분양 현황은 시연용 값이에요.`;

  /* 조각 단위 설명 */
  $("unit").innerHTML = [
    ["1조각 가격", won(I.piecePrice)],
    ["1조각이 가진 패널", num(wattPerPiece) + "W (전체 " + num(P.capacityKW) + "kW ÷ " + num(I.totalPieces) + "조각)"],
    ["목표 배당률", "연 " + pct(I.targetYield) + " (확정 아님)"],
  ].map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("");

  /* 현황 숫자 */
  $("tally-pct").textContent = pct(P.fundedRate);
  $("tally-line").textContent = `분양 완료. 패널 ${num(PANELS)}장 중 ${num(soldCount)}장, ${num(PANELS - soldCount)}장 남음 (시연용 값)`;
  $("closing-left").textContent = `${P.name} 배치표에는 아직 패널 ${num(PANELS - soldCount)}장이 남아 있어요.`;

  /* 칸 위치 이름: C블록 4-7번 */
  const where = (i) => {
    const b = Math.floor(i / PER_BLOCK), j = i % PER_BLOCK;
    return `${letters[b]}블록 ${Math.floor(j / 10) + 1}-${(j % 10) + 1}번`;
  };

  /* 마우스를 올리면 그 패널 정보 */
  const board = $("board"), tip = $("tip");
  const mine = new Map();     // 패널 번호 → 내 조각 수
  const showTip = (cell) => {
    const i = +cell.dataset.i;
    const state = mine.has(i) ? `<b>내 자리</b> · ${num(mine.get(i))}조각`
      : sold.has(i) ? "분양 완료" : `분양 중 · ${num(perPanel)}조각 남음`;
    tip.innerHTML = `${where(i)} 패널<br>${state}`;
    const br = board.getBoundingClientRect(), cr = cell.getBoundingClientRect();
    tip.classList.add("on");
    const tw = tip.offsetWidth;
    let x = cr.left - br.left + cr.width / 2 - tw / 2;
    x = Math.max(8, Math.min(x, br.width - tw - 8));
    tip.style.left = x + "px";
    tip.style.top = cr.top - br.top - tip.offsetHeight - 10 + "px";
  };
  blocksEl.addEventListener("pointerover", (e) => e.target.classList.contains("cell") && showTip(e.target));
  blocksEl.addEventListener("pointerleave", () => tip.classList.remove("on"));

  /* ---------- 계산기: 금액 → 조각 → 내 자리 스티커 ---------- */
  const amount = $("amount"), out = $("calc-out");
  const free = order.slice(soldCount);          // 아직 안 팔린 패널, 다음에 팔릴 순서대로
  const MAX_MARK = 40;

  amount.addEventListener("input", () => {
    const digits = amount.value.replace(/[^0-9]/g, "").slice(0, 11);
    amount.value = digits ? Number(digits).toLocaleString("ko-KR") : "";
  });

  function place(animate) {
    const value = Number(amount.value.replace(/[^0-9]/g, ""));
    mine.forEach((_, i) => blocksEl.querySelector(`[data-i="${i}"]`).classList.remove("mine"));
    mine.clear();
    out.classList.remove("err");

    if (!value || value < I.piecePrice) {
      out.classList.add("err");
      out.textContent = `1조각은 ${won(I.piecePrice)}이에요. ${won(I.piecePrice)} 이상 넣어 주세요.`;
      return;
    }
    const left = (PANELS - soldCount) * perPanel;
    const pieces = Math.min(Math.floor(value / I.piecePrice), left);
    let rest = pieces;
    free.slice(0, Math.min(Math.ceil(pieces / perPanel), MAX_MARK)).forEach((i, k) => {
      const n = Math.min(rest, perPanel);
      rest -= n;
      mine.set(i, n);
      const cell = blocksEl.querySelector(`[data-i="${i}"]`);
      cell.style.setProperty("--d", animate && !calm ? k * 40 + "ms" : "0ms");
      cell.classList.remove("mine"); void cell.offsetWidth; cell.classList.add("mine");
    });

    const first = free[0];
    const panels = Math.ceil(pieces / perPanel);
    const spot = panels > 1 ? `${where(first)} 등 패널 ${num(panels)}장` : `${where(first)} 패널`;
    const capped = Math.floor(value / I.piecePrice) > left ? " (남은 조각까지만 계산했어요)" : "";
    out.innerHTML =
      `<b>${num(pieces)}조각</b>, 패널 <b>${num(pieces * wattPerPiece)}W</b>만큼이에요. ${spot}에 찍었어요.${capped}<br>` +
      `목표 배당률 연 ${pct(I.targetYield)} 기준 <b>연 ${won(pieces * calc.yearlyPerPiece)}</b> (확정 아님)`;
  }
  $("calc").addEventListener("submit", (e) => { e.preventDefault(); place(true); });
  setTimeout(() => place(true), calm ? 0 : 1100);

  /* ---------- 문제와 해법 ---------- */
  const solName = S.name + "는";
  $("pairs").innerHTML =
    `<thead><tr><th>지금은</th><th>${solName}</th></tr></thead><tbody>` +
    S.problems.map((p, i) => {
      const s = S.solutions[i] || { title: "", desc: "" };
      return `<tr><td><b>${p.title}</b>${p.desc}</td><td><b>${s.title}</b>${s.desc}</td></tr>`;
    }).join("") + "</tbody>";

  /* ---------- 작동 방식 (실제 순서) ---------- */
  $("steps").innerHTML = S.steps.map((s) => `<li><b>${s.title}</b><p>${s.desc}</p></li>`).join("");

  /* ---------- 공급 개요 ---------- */
  $("plant-title").textContent = P.name;
  $("plant-loc").textContent = P.location + ", 약 " + num(P.areaPyeong) + "평 유휴토지";
  $("plant-spec").innerHTML = "<tbody>" + [
    ["설비 용량", num(P.capacityKW) + "kW"],
    ["부지 면적", "약 " + num(P.areaPyeong) + "평"],
    ["연간 예상 발전량", num(P.annualMWh) + "MWh"],
    ["총 사업비", `${eok(P.landCost + P.buildCost)} (토지 ${eok(P.landCost)} + 건설 ${eok(P.buildCost)})`],
    ["발행 조각", `${num(I.totalPieces)}조각 × ${won(I.piecePrice)}`],
    ["모집 목표", eok(calc.fundGoal / 1e8)],
    ["목표 배당률", "연 " + pct(I.targetYield) + " (확정 아님)"],
  ].map(([t, d]) => `<tr><th scope="row">${t}</th><td>${d}</td></tr>`).join("") + "</tbody>";
  $("plant-adv").innerHTML = P.advantages.map((a) => `<li><b>${a.title}</b><p>${a.desc}</p></li>`).join("");

  /* ---------- 수익 구조 ---------- */
  const smpShare = P.smpRevenue / P.annualRevenue;
  $("split").innerHTML = `<figcaption class="split-cap">연간 예상 매출 <b>${eok(P.annualRevenue)}</b>, 금액별 내역은 아래 표에 있어요.</figcaption>` +
    `<div class="split-bar" role="img" aria-label="연간 예상 매출 ${eok(P.annualRevenue)} 중 전력 판매 ${pct(smpShare)}, REC 판매 ${pct(1 - smpShare)}">` +
    `<div class="split-seg smp" style="flex:${P.smpRevenue}" title="전력 판매 (SMP) ${eok(P.smpRevenue)}">전력 판매 ${pct(smpShare)}</div>` +
    `<div class="split-seg rec" style="flex:${P.recRevenue}" title="REC 판매 ${eok(P.recRevenue)}">REC ${pct(1 - smpShare)}</div></div>`;

  $("ledger").innerHTML = "<tbody>" + [
    ["전력 판매 (SMP)", "+" + eok(P.smpRevenue), ""],
    ["REC 판매", "+" + eok(P.recRevenue), ""],
    ["보험·유지보수", "−" + eok(P.opCost), "minus"],
    ["순수익", eok(calc.netRevenue), "total"],
    ["1조각 연 배당 (목표)", won(calc.yearlyPerPiece), "per"],
  ].map(([t, v, k]) => `<tr class="${k}"><th scope="row">${t}</th><td>${v}</td></tr>`).join("") + "</tbody>";
  $("revenue").innerHTML = S.revenue.map((r) => `<dt>${r.title}</dt><dd>${r.desc}</dd>`).join("");

  /* ---------- 왜 지금 + RPS 막대 ---------- */
  $("why-now").innerHTML = S.whyNow.map((w) => `<dt>${w.title}</dt><dd>${w.desc}</dd>`).join("");
  const thisYear = new Date().getFullYear();
  const maxR = Math.max(...S.rps.map((r) => r[1]));
  $("rps").innerHTML = [25, 50, 75].map((g) => `<b class="grid-line" style="bottom:${g}%"></b>`).join("") + S.rps.map(([yr, v]) => {
    const now = yr === thisYear;
    return `<div class="bar${now ? " now" : ""}" data-t="${yr}년 ${v}%" tabindex="0" aria-label="${yr}년 ${v}%">` +
      `<em>${v}%</em><i style="height:${(v / maxR) * 82}%"></i><span>${now ? "올해" : yr}</span></div>`;
  }).join("");
  const rpsBox = document.querySelector(".rps"), rpsTip = $("rps-tip");
  const barTip = (bar) => {
    rpsTip.textContent = bar.dataset.t;
    rpsTip.classList.add("on");
    const fr = rpsBox.getBoundingClientRect(), br = bar.querySelector("i").getBoundingClientRect();
    rpsTip.style.left = br.left - fr.left + br.width / 2 - rpsTip.offsetWidth / 2 + "px";
    rpsTip.style.top = br.top - fr.top - rpsTip.offsetHeight - 34 + "px";
  };
  $("rps").querySelectorAll(".bar").forEach((bar) => {
    bar.addEventListener("pointerenter", () => barTip(bar));
    bar.addEventListener("focus", () => barTip(bar));
    bar.addEventListener("pointerleave", () => rpsTip.classList.remove("on"));
    bar.addEventListener("blur", () => rpsTip.classList.remove("on"));
  });

  /* ---------- 비교 표 ---------- */
  /* 표 순서는 content.js 그대로, 우리 서비스 칸만 강조해요 */
  const hd = S.compare.headers.map((x) => (x === "SERVICE" ? S.name : x || "항목"));
  const us = S.compare.headers.indexOf("SERVICE");
  const cls = (i) => (i === us ? "us" : "them");
  $("compare-table").innerHTML =
    `<thead><tr>${hd.map((x, i) => `<th scope="col"${i ? ` class="${cls(i)}"` : ""}>${x}</th>`).join("")}</tr></thead><tbody>` +
    S.compare.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td class="${cls(i)}"><small>${hd[i]}</small>${c}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`).join("") + "</tbody>";

  /* ---------- 로드맵 ---------- */
  $("road").innerHTML = S.roadmap.map((r) =>
    `<li><h3>${r.round}<small>${r.period}</small></h3><ul>${r.items.map((x) => `<li>${x}</li>`).join("")}</ul></li>`).join("");

  /* ---------- 팀 ---------- */
  $("team-list").innerHTML = "<tbody>" + S.team.map((t) => `<tr><th scope="row">${t.role}</th><td>${t.desc}</td></tr>`).join("") + "</tbody>";
  $("partners").innerHTML = "<tbody>" + S.partners.map((p) => `<tr><th scope="row">${p.name}</th><td>${p.desc}</td></tr>`).join("") + "</tbody>";
  $("partner-note").textContent = S.partnerNote;

  /* ---------- FAQ ---------- */
  const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  $("faq-list").innerHTML = S.faq.map((f) => `<details><summary>${f.q}${plus}</summary><p>${f.a}</p></details>`).join("");
  $("footer-note").textContent = S.contestNote;
})();
