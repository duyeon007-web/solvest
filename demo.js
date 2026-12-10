/* 시연 화면: 내 투자 · 투자 상품 · 발전소 상세
   모든 숫자는 content.js 값으로 계산한 모의 데이터예요. */
(function () {
  const { S, ICONS, won, num, eok, pct, calc, setLogo } = window.UI;
  const P = S.plant, I = S.invest, A = S.assumptions;
  const $ = (id) => document.getElementById(id);

  setLogo();
  document.title = S.name + " | 시연 화면";

  /* ---------- 시연 상태 (새로고침해도 유지, '시연 처음부터'로 초기화) ---------- */
  const KEY = "demo-pieces";
  const BOUGHT = "demo-bought";
  let pieces = +sessionStorage.getItem(KEY) || S.demoUserPieces;
  let bought = +sessionStorage.getItem(BOUGHT) || 0;
  const save = () => { sessionStorage.setItem(KEY, pieces); sessionStorage.setItem(BOUGHT, bought); };

  /* ---------- 계절에 따른 발전량 차이 (1월~12월, 평균 1) ---------- */
  const RAW = [0.72, 0.85, 1.05, 1.15, 1.2, 1.05, 0.88, 0.98, 1.0, 1.02, 0.8, 0.7];
  const avg = RAW.reduce((a, b) => a + b) / 12;
  const SEASON = RAW.map((v) => v / avg);

  const now = () => new Date();
  const monthDividend = (m) => pieces * calc.yearlyPerPiece * SEASON[m] / 12;
  const monthKWh = (m) => pieces * calc.kwhPerPieceYear * SEASON[m] / 12;

  /* ---------- 하루 발전 곡선 (모의) ---------- */
  function dayModel(d) {
    const start = new Date(d.getFullYear(), 0, 0);
    const doy = (d - start) / 864e5;
    const s = (1 - Math.cos((2 * Math.PI * (doy + 10)) / 365)) / 2; // 동지 0 → 하지 1
    const sr = 7.6 - 2.5 * s, ss = 17.3 + 2.6 * s;
    const shape = (h) => (h <= sr || h >= ss ? 0 : Math.pow(Math.sin((Math.PI * (h - sr)) / (ss - sr)), 1.2));
    let area = 0;
    for (let h = 0; h < 24; h += 0.05) area += shape(h) * 0.05;
    const daily = (P.annualMWh * 1000 / 365) * SEASON[d.getMonth()];
    const peak = Math.min(daily / area, P.capacityKW * 0.85);
    const forecast = (h) => peak * shape(h);
    const actual = (h) => forecast(h) * (1 + 0.05 * Math.sin(h * 2.1) + 0.03 * Math.sin(h * 4.7 + 1));
    return { sr, ss, forecast, actual };
  }

  function liveBox() {
    const d = now();
    const h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
    const m = dayModel(d);
    let today = 0;
    for (let t = 0; t < h; t += 0.02) today += m.actual(t) * 0.02;
    const kw = m.actual(h) * (1 + (Math.random() - 0.5) * 0.02);
    const fc = m.forecast(h);

    const W = 320, H = 120, X0 = 5, X1 = 21;
    const x = (t) => ((t - X0) / (X1 - X0)) * W;
    const ymax = P.capacityKW * 0.9;
    const y = (v) => H - 8 - (v / ymax) * (H - 20);
    let fPath = "", aPath = "";
    for (let t = X0; t <= X1; t += 0.1) fPath += (fPath ? "L" : "M") + x(t).toFixed(1) + " " + y(m.forecast(t)).toFixed(1);
    const end = Math.min(h, X1);
    for (let t = X0; t <= end; t += 0.1) aPath += (aPath ? "L" : "M") + x(t).toFixed(1) + " " + y(m.actual(t)).toFixed(1);
    const fill = end > X0 ? aPath + `L${x(end).toFixed(1)} ${H - 8}L${x(X0)} ${H - 8}Z` : "";
    const night = kw < 1;

    return `
      <div class="box-title"><span>${night ? "발전 쉬는 중" : '<span class="live-dot"></span>지금 발전 중'}</span><small>모의 데이터</small></div>
      <div class="big">${night ? "0" : num(kw)}<span style="font-size:16px;color:var(--muted);font-weight:600"> kW</span></div>
      <div class="label">${night ? "해가 지면 발전을 쉬어요. 내일 아침에 다시 시작해요." : "AI 예측 " + num(fc) + "kW · 정확도 " + pct(1 - Math.abs(kw - fc) / Math.max(fc, 1), 1)}</div>
      <svg viewBox="0 0 ${W} ${H + 16}" style="width:100%;margin-top:14px">
        <defs><linearGradient id="lg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1f64b0" stop-opacity=".3"/><stop offset="1" stop-color="#1f64b0" stop-opacity="0"/></linearGradient></defs>
        <line x1="0" x2="${W}" y1="${H - 8}" y2="${H - 8}" stroke="#e5e8eb"/>
        <path d="${fPath}" fill="none" stroke="#9aa5b1" stroke-width="1.5" stroke-dasharray="4 4"/>
        ${fill ? `<path d="${fill}" fill="url(#lg)"/><path d="${aPath}" fill="none" stroke="#1f64b0" stroke-width="2.5"/>` : ""}
        ${h > X0 && h < X1 ? `<circle cx="${x(h)}" cy="${y(night ? 0 : kw)}" r="5" fill="#1f64b0" stroke="#fff" stroke-width="2"/>` : ""}
        ${[6, 9, 12, 15, 18].map((t) => `<text x="${x(t)}" y="${H + 12}" font-size="10" fill="#8b95a1" text-anchor="middle">${t}시</text>`).join("")}
      </svg>
      <div class="row" style="padding-bottom:0"><span class="label"><span style="color:#1f64b0">━</span> 실제 발전 &nbsp; <span style="color:#9aa5b1">┅</span> AI 예측</span><b>오늘 ${num(today)}kWh</b></div>`;
  }

  /* ---------- 공통 조각 ---------- */
  const plantArt = `<svg viewBox="0 0 360 130" preserveAspectRatio="xMidYMid slice"><circle cx="300" cy="38" r="20" fill="#f7b500"/><path d="M0 92 Q90 74 180 86 T360 80 V130 H0Z" fill="#b5e0c1"/><g fill="#1e4e9c"><g transform="translate(40 78) skewX(-18)"><rect width="60" height="26" rx="2"/></g><g transform="translate(120 82) skewX(-18)"><rect width="60" height="26" rx="2"/></g><g transform="translate(200 79) skewX(-18)"><rect width="60" height="26" rx="2"/></g></g></svg>`;
  const funded = () => Math.min(P.fundedRate + bought / I.totalPieces, 1);

  /* ---------- 화면 1: 내 투자 ---------- */
  function screenMy() {
    const d = now(), m = d.getMonth();
    const months = [];
    for (let i = 5; i >= 0; i--) months.push((m - i + 12) % 12);
    const vals = months.map(monthDividend);
    const vmax = Math.max(...vals);
    const paid = vals.slice(0, 5).reduce((a, b) => a + b, 0);
    const kwh = monthKWh(m);
    const homes = kwh / A.householdMonthlyKWh;

    return `
      <div class="app-top"><h2>내 투자</h2><span class="pill">투자자님</span></div>
      <div class="box">
        <div class="label">총 투자금</div>
        <div class="big">${won(pieces * I.piecePrice)}</div>
        <div class="split" style="margin-top:16px">
          <div class="cell"><span class="label">누적 배당</span><b class="up">+${won(paid)}</b></div>
          <div class="cell"><span class="label">${m + 1}월 배당 예정</span><b>${won(vals[5])}</b></div>
        </div>
      </div>

      <div class="box">
        <div class="box-title"><span>내 조각이 만든 전기</span><small>${m + 1}월 예상</small></div>
        <div class="big" style="color:var(--accent-dark)">${num(kwh)}<span style="font-size:16px;font-weight:600"> kWh</span></div>
        <div class="row"><span>한 가구가 쓸 수 있는 기간</span><b>약 ${num(homes * 30)}일</b></div>
        <div class="row" style="padding-bottom:0"><span>줄인 온실가스</span><b>${num(kwh * A.co2PerKWh)}kg CO₂</b></div>
      </div>

      <div class="box">
        <div class="box-title"><span>월별 배당</span><small>발전량에 따라 달라져요</small></div>
        <div class="vbars">${months.map((mm, i) => `<div class="${i === 5 ? "on" : ""}"><i style="height:${(vals[i] / vmax) * 80}%"></i>${mm + 1}월</div>`).join("")}</div>
      </div>

      <div class="box">
        <div class="box-title"><span>보유 발전소</span></div>
        <a href="#plant" class="row" style="padding:4px 0">
          <span style="display:flex;gap:12px;align-items:center">
            <span class="icon green" style="width:42px;height:42px;margin:0;border-radius:12px">${ICONS.sun}</span>
            <span><b style="display:block">${P.name}</b><span class="label">${pieces}조각 · 연 ${pct(I.targetYield)} 목표</span></span>
          </span>
          <span style="color:var(--muted)">›</span>
        </a>
      </div>

      <div class="box">
        <div class="box-title"><span>배당 내역</span></div>
        ${[4, 3, 2].map((i) => `<div class="row"><span><b style="display:block;font-weight:600">${months[i] + 1}월 배당</b><span class="label">${P.name}</span></span><b class="up">+${won(vals[i])}</b></div>`).join("")}
      </div>`;
  }

  /* ---------- 화면 2: 투자 상품 ---------- */
  function screenProducts() {
    const f = funded();
    return `
      <div class="app-top"><h2>투자 상품</h2></div>
      <a href="#plant" class="product">
        <div class="product-img">${plantArt}<span class="pill">모집 중</span></div>
        <div class="product-body">
          <h3>${P.name}</h3>
          <div class="label">${num(P.capacityKW)}kW · ${P.location.replace("전라남도 ", "전남 ")}</div>
          <div class="progress"><i style="width:${f * 100}%"></i></div>
          <div class="row" style="padding:0"><span class="label">모집률 <b style="color:var(--accent-dark)">${pct(f)}</b></span><span class="label">1조각 <b>${won(I.piecePrice)}</b></span></div>
          <div class="split" style="margin-top:12px">
            <div class="cell"><span class="label">목표 배당률</span><b>연 ${pct(I.targetYield)}</b></div>
            <div class="cell"><span class="label">남은 조각</span><b>${num(Math.round(I.totalPieces * (1 - f)))}</b></div>
          </div>
        </div>
      </a>
      ${S.upcomingPlants.map((u) => `
        <div class="product dim">
          <div class="product-body">
            <div class="row" style="padding:0 0 4px"><h3>${u.name}</h3><span class="pill ${u.status === "오픈 예정" ? "sun" : "gray"}">${u.status}</span></div>
            <div class="label">${num(u.capacityKW)}kW · 전라남도</div>
          </div>
        </div>`).join("")}
      <p class="notice"><b>투자 전에 꼭 확인하세요.</b> 배당은 발전량, 전력·REC 가격에 따라 달라지며 원금 손실이 생길 수 있어요.</p>`;
  }

  /* ---------- 화면 3: 발전소 상세 ---------- */
  function screenPlant() {
    const f = funded();
    return `
      <div class="app-top"><a href="#products" class="back" aria-label="뒤로">${ICONS.back}</a><h2 style="font-size:17px">${P.name}</h2><span style="width:30px"></span></div>
      <div class="product" style="margin-bottom:12px">
        <div class="product-img" style="height:150px">${plantArt}<span class="pill">모집 중</span></div>
        <div class="product-body">
          <div class="label">${P.location}</div>
          <div class="progress"><i style="width:${f * 100}%"></i></div>
          <div class="row" style="padding:0"><span class="label">${eok(calc.fundGoal / 1e8)} 중 <b style="color:var(--accent-dark)">${pct(f)}</b> 모집</span><span class="label">${num(I.totalPieces)}조각</span></div>
        </div>
      </div>

      <div class="box" id="live">${liveBox()}</div>

      <div class="box">
        <div class="box-title"><span>한눈에 보기</span></div>
        <div class="split">
          <div class="cell"><span class="label">1조각 가격</span><b>${won(I.piecePrice)}</b></div>
          <div class="cell"><span class="label">목표 배당률</span><b>연 ${pct(I.targetYield)}</b></div>
          <div class="cell"><span class="label">설비 용량</span><b>${num(P.capacityKW)}kW</b></div>
          <div class="cell"><span class="label">연 발전량</span><b>${num(P.annualMWh)}MWh</b></div>
        </div>
      </div>

      <div class="box">
        <div class="box-title"><span>예상 배당 계산기</span></div>
        <div class="row" style="padding:0"><span class="label">구매할 조각</span><b id="c-n"></b></div>
        <input type="range" id="c-range" min="1" max="400" value="40" aria-label="구매할 조각 수">
        <div class="calc-out">
          <div class="row"><span>투자금</span><b id="c-amt"></b></div>
          <div class="row"><span>1년 예상 배당</span><b id="c-yr"></b></div>
          <div class="row"><span>한 달 평균</span><b id="c-mo"></b></div>
          <div class="row"><span>내 조각이 1년에 만드는 전기</span><b id="c-kwh"></b></div>
        </div>
      </div>

      <div class="box">
        <div class="box-title"><span>왜 이 발전소인가요</span></div>
        ${P.advantages.map((a) => `<div class="row" style="align-items:flex-start;gap:10px"><span class="pill" style="flex:none">✓</span><span style="flex:1"><b>${a.title}</b><br><span class="label">${a.desc}</span></span></div>`).join("")}
      </div>

      <p class="notice"><b>투자 위험 안내</b><br>예상 배당은 사업계획 가정치로 계산한 값이에요. 날씨, 설비 상태, 전력(SMP)·REC 가격에 따라 달라지며 원금이 보장되지 않아요.</p>`;
  }

  function bindCalc() {
    const r = $("c-range");
    const upd = () => {
      const n = +r.value;
      $("c-n").textContent = n + "조각";
      $("c-amt").textContent = won(n * I.piecePrice);
      $("c-yr").textContent = "+" + won(n * calc.yearlyPerPiece);
      $("c-mo").textContent = "+" + won(n * calc.monthlyPerPiece);
      $("c-kwh").textContent = num(n * calc.kwhPerPieceYear) + "kWh";
    };
    r.addEventListener("input", upd);
    upd();
  }

  /* ---------- 구매 창 ---------- */
  let qty = 4;
  function openSheet() {
    qty = 4;
    const draw = () => {
      $("sheet").innerHTML = `
        <h3>${P.name} 조각 구매</h3>
        <p class="label" style="margin-top:4px">시연에서는 실제 결제가 이루어지지 않아요.</p>
        <div class="stepper"><button id="q-minus" aria-label="빼기">−</button><b>${qty}조각</b><button id="q-plus" aria-label="더하기">+</button></div>
        <div class="calc-out">
          <div class="row"><span>결제 금액</span><b>${won(qty * I.piecePrice)}</b></div>
          <div class="row"><span>1년 예상 배당</span><b>+${won(qty * calc.yearlyPerPiece)}</b></div>
        </div>
        <button class="btn btn-green" id="q-buy">시연으로 구매하기</button>`;
      $("q-minus").onclick = () => { qty = Math.max(1, qty - 1); draw(); };
      $("q-plus").onclick = () => { qty = Math.min(400, qty + 1); draw(); };
      $("q-buy").onclick = () => {
        pieces += qty; bought += qty; save();
        closeSheet();
        toast(`시연: ${qty}조각을 구매했어요. 실제 결제는 없어요.`);
        setTimeout(() => (location.hash = "#my"), 900);
      };
    };
    draw();
    $("sheet").classList.add("open");
    $("sheet-bg").classList.add("open");
  }
  function closeSheet() { $("sheet").classList.remove("open"); $("sheet-bg").classList.remove("open"); }
  $("sheet-bg").onclick = closeSheet;

  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ---------- 화면 전환 ---------- */
  const ROUTES = {
    my: { tab: "my", render: screenMy, title: "내 투자", desc: "투자자가 앱을 열면 가장 먼저 보는 화면이에요.",
      points: ["보유 조각과 배당을 한눈에", "내 조각이 만든 전기를 가구 사용량으로 환산", "계절에 따라 달라지는 월별 배당"] },
    products: { tab: "products", render: screenProducts, title: "투자 상품", desc: "발전소 하나가 하나의 투자 상품이에요.",
      points: ["모집률과 남은 조각을 실시간 표시", "목표 배당률과 1조각 가격", "다음 발전소 미리보기"] },
    plant: { tab: "products", render: screenPlant, title: "발전소 상세", desc: "투자 전에 발전소를 꼼꼼히 확인하는 화면이에요.",
      points: ["AI 발전량 예측과 실제 발전을 비교", "조각 수를 움직이면 예상 배당 계산", "투자 위험을 먼저 안내", "아래 버튼으로 구매 과정 시연"] },
  };

  let liveTimer;
  function go() {
    const key = location.hash.slice(1);
    const r = ROUTES[key] || ROUTES.my;
    const name = ROUTES[key] ? key : "my";
    clearInterval(liveTimer);
    closeSheet();

    const sc = $("screen");
    sc.innerHTML = r.render();
    sc.scrollTop = 0;
    sc.classList.remove("fade-in"); void sc.offsetWidth; sc.classList.add("fade-in");

    $("cta").innerHTML = name === "plant" ? `<div class="cta-fixed"><button class="btn btn-primary" id="buy">조각 구매하기</button></div>` : "";
    if (name === "plant") {
      $("buy").onclick = openSheet;
      bindCalc();
      liveTimer = setInterval(() => { const el = $("live"); if (el) el.innerHTML = liveBox(); }, 3000);
    }

    $("tabs").innerHTML = [
      ["my", "내 투자", ICONS.home, "#my"],
      ["products", "투자 상품", ICONS.grid, "#products"],
      ["about", "서비스 소개", ICONS.info, "index.html"],
    ].map(([k, l, ic, href]) => `<a href="${href}" class="${r.tab === k ? "on" : ""}">${ic}${l}</a>`).join("");

    $("side-title").textContent = r.title;
    $("side-desc").textContent = r.desc;
    $("side-points").innerHTML = r.points.map((p) => `<li>${p}</li>`).join("");
    $("side-nav").innerHTML = [["my", "내 투자"], ["products", "투자 상품"], ["plant", "발전소 상세"]]
      .map(([k, l]) => `<button class="${k === name ? "on" : ""}" data-go="${k}">${l}</button>`).join("");
    document.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => (location.hash = "#" + b.dataset.go)));
  }

  $("reset").onclick = () => { sessionStorage.clear(); pieces = S.demoUserPieces; bought = 0; location.hash = "#my"; go(); toast("시연을 처음 상태로 되돌렸어요."); };
  addEventListener("hashchange", go);
  go();
})();
