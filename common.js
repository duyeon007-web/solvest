/* 소개 페이지와 시연 화면이 함께 쓰는 도구 모음 */
(function () {
  const S = window.SITE;

  const ICONS = {
    logo: '<svg viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="9" fill="#0b1f3a"/><circle cx="16" cy="13" r="5" fill="#f7b500"/><path d="M8 23h16M10 19.5h12" stroke="#1f64b0" stroke-width="2.4" stroke-linecap="round"/></svg>',
    coin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8M12 16v1.5"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14.8c2 .7 3.2 2.5 3.5 5.2"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
    pieces: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor" opacity=".25"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    law: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 21h14M4 7h16M7 7l-3 7a3 3 0 006 0L7 7zM17 7l-3 7a3 3 0 006 0l-3-7z"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l7-7"/></svg>',
  };

  /* 숫자 모양 만들기 */
  const won = (n) => Math.round(n).toLocaleString("ko-KR") + "원";
  const num = (n, d = 0) => Number(n).toLocaleString("ko-KR", { maximumFractionDigits: d, minimumFractionDigits: d });
  const eok = (n) => {               // 억 원 단위 숫자 → "3억 4,560만 원"
    const man = Math.round(n * 10000);
    const e = Math.floor(man / 10000), m = man % 10000;
    return (e ? e + "억 " : "") + (m ? num(m) + "만 " : "") + "원";
  };
  const pct = (r, d = 0) => num(r * 100, d) + "%";

  /* 사업 숫자 계산 (모두 content.js 값에서 자동 계산) */
  const I = S.invest, P = S.plant;
  const calc = {
    fundGoal: I.piecePrice * I.totalPieces,                    // 모집 목표 (원)
    yearlyPerPiece: I.piecePrice * I.targetYield,              // 1조각 연 배당 (원)
    monthlyPerPiece: (I.piecePrice * I.targetYield) / 12,      // 1조각 월 배당 (원)
    kwhPerPieceYear: (P.annualMWh * 1000) / I.totalPieces,     // 1조각이 1년에 만드는 전기 (kWh)
    netRevenue: P.annualRevenue - P.opCost,                    // 순수익 (억 원)
  };

  function setLogo() {
    const base = document.body.dataset.base || "";   // app 폴더 안 페이지는 "../"
    document.querySelectorAll("[data-logo]").forEach((el) => {
      const file = el.dataset.logo === "full" ? S.logoFull : S.logoMark;
      el.innerHTML = `<img src="${base}${file}" alt="${S.name} ${S.slogan}">`;
    });
  }

  window.UI = { S, ICONS, won, num, eok, pct, calc, setLogo };
})();
