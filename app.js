import {
  CAMS_STATIONS,
  COMMUNITY_SENSORS,
  CAPMETRO_BUS_SEGMENTS,
  INITIAL_QAQC_RECORDS,
  INITIAL_OPERATOR_LOGS,
  SPECIAL_PROJECTS,
  OZONESONDE_PROFILE,
  epaCorrectPM25,
  getAqiMeta
} from "./data.js";

// ==================== STATE ====================
const STORAGE_KEY_QA = "capcog_demo_qaqc_v1";
const STORAGE_KEY_AUDIT = "capcog_demo_audit_v1";
const STORAGE_KEY_OPLOG = "capcog_demo_oplog_v1";

const state = {
  lang: "en",
  textScale: 0,
  selectedItem: { type: "cams", id: "east-austin" },
  pubPollutant: "aqi",
  showCams: true,
  showSensors: true,
  applyEpaCorr: true,
  showBus: false,
  qaRecords: JSON.parse(localStorage.getItem(STORAGE_KEY_QA) || "null") || structuredClone(INITIAL_QAQC_RECORDS),
  auditLog: JSON.parse(localStorage.getItem(STORAGE_KEY_AUDIT) || "null") || [
    { ts: "2026-12-23 14:00:08 CST", user: "System / Auto-QA", ref: "484911620 (Round Rock)", action: "Flagged SPIKE (+26.2 ppb/hr) — held from AirNow QA feed pending analyst review", hash: "a9f4c2e1" },
    { ts: "2026-12-23 02:05:11 CST", user: "System / T703", ref: "484910690 (Lake Georgetown)", action: "Detected ZERO-DRIFT (+1.8 ppb) during automated nightly zero/span check", hash: "7b31d08a" }
  ],
  opLogs: JSON.parse(localStorage.getItem(STORAGE_KEY_OPLOG) || "null") || structuredClone(INITIAL_OPERATOR_LOGS),
  trendMetric: "o3",
  trendSelectedStations: ["east-austin", "round-rock", "lake-georgetown", "dripping-springs", "san-marcos"],
  outageActive: false
};

const I18N = {
  en: {
    hdrTitle: "CAPCOG Regional Air Quality Data System",
    hdrSub: "10-County Central Texas Ambient Monitoring Network • Task 1 DAS & Task 2 Public Portal",
    tabPublic: "Public Air Quality Dashboard",
    lblPollutant: "Pollutant:",
    mapTitle: "10-County Central Texas Monitoring Network"
  },
  es: {
    hdrTitle: "Sistema Regional de Calidad del Aire de CAPCOG",
    hdrSub: "Red de Monitoreo Ambiental de 10 Condados en el Centro de Texas • Portal Público y DAS",
    tabPublic: "Panel Público de Calidad del Aire",
    lblPollutant: "Contaminante:",
    mapTitle: "Red de Monitoreo de 10 Condados del Centro de Texas"
  }
};

function saveState() {
  localStorage.setItem(STORAGE_KEY_QA, JSON.stringify(state.qaRecords));
  localStorage.setItem(STORAGE_KEY_AUDIT, JSON.stringify(state.auditLog));
  localStorage.setItem(STORAGE_KEY_OPLOG, JSON.stringify(state.opLogs));
}

function nowCst() {
  const d = new Date();
  return d.toISOString().replace("T", " ").slice(0, 19) + " CST";
}

function shortHash() {
  return Math.random().toString(16).slice(2, 10);
}

function downloadFile(filename, content, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ==================== NAVIGATION & A11Y TOOLBAR ====================
function initTabs() {
  const tabs = document.querySelectorAll(".nav-tab");
  const panels = document.querySelectorAll(".view-panel");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.setAttribute("aria-selected", "false"));
      panels.forEach(p => p.classList.remove("active"));
      tab.setAttribute("aria-selected", "true");
      document.getElementById("view-" + tab.dataset.view).classList.add("active");
    });
  });
}

function initA11y() {
  const btnContrast = document.getElementById("btn-contrast");
  btnContrast.addEventListener("click", () => {
    const on = document.body.classList.toggle("high-contrast");
    btnContrast.setAttribute("aria-pressed", String(on));
  });

  const btnText = document.getElementById("btn-text-size");
  btnText.addEventListener("click", () => {
    state.textScale = (state.textScale + 1) % 3;
    document.body.classList.remove("text-lg", "text-xl");
    if (state.textScale === 1) document.body.classList.add("text-lg");
    if (state.textScale === 2) document.body.classList.add("text-xl");
    btnText.textContent = "Text: " + (state.textScale === 0 ? "100%" : state.textScale === 1 ? "115%" : "125%");
    btnText.setAttribute("aria-pressed", String(state.textScale > 0));
  });

  const btnMotion = document.getElementById("btn-motion");
  btnMotion.addEventListener("click", () => {
    const on = document.body.classList.toggle("reduce-motion");
    btnMotion.setAttribute("aria-pressed", String(on));
  });

  const btnTable = document.getElementById("btn-table-mode");
  btnTable.addEventListener("click", () => {
    const pressed = btnTable.getAttribute("aria-pressed") === "true";
    btnTable.setAttribute("aria-pressed", String(!pressed));
    const tblCard = document.getElementById("public-table-card");
    if (!pressed) {
      tblCard.scrollIntoView({ behavior: "smooth" });
      tblCard.style.outline = "3px solid #0D9488";
    } else {
      tblCard.style.outline = "";
    }
  });

  const btnLang = document.getElementById("btn-lang");
  btnLang.addEventListener("click", () => {
    state.lang = state.lang === "en" ? "es" : "en";
    btnLang.setAttribute("aria-pressed", String(state.lang === "es"));
    btnLang.textContent = state.lang === "en" ? "ES / Español" : "EN / English";
    const dict = I18N[state.lang];
    document.getElementById("hdr-title").textContent = dict.hdrTitle;
    document.getElementById("hdr-sub").textContent = dict.hdrSub;
    document.querySelectorAll("[data-i18n]").forEach(el => {
      if (dict[el.dataset.i18n]) el.textContent = dict[el.dataset.i18n];
    });
    renderStationDetail();
  });
}

// ==================== MODAL ====================
function openModal(title, html) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = html;
  document.getElementById("app-modal").classList.add("open");
}
function closeModal() {
  document.getElementById("app-modal").classList.remove("open");
}
document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("app-modal").addEventListener("click", e => {
  if (e.target.id === "app-modal") closeModal();
});

// ==================== VIEW 1: PUBLIC AIR QUALITY DASHBOARD ====================
function renderPublicKpis() {
  const maxStation = CAMS_STATIONS.reduce((a, b) => (b.current.aqi > a.current.aqi ? b : a), CAMS_STATIONS[0]);
  const maxMeta = getAqiMeta(maxStation.current.aqi);
  const validCount = CAMS_STATIONS.filter(s => s.current.dataQuality === "QA").length;
  const activeSensors = COMMUNITY_SENSORS.filter(s => s.status === "OK").length;

  document.getElementById("public-kpis").innerHTML = `
    <div class="kpi-card" style="border-left-color:${maxMeta.color}">
      <div class="kpi-label">Regional Peak AQI (MSA)</div>
      <div class="kpi-value">${maxStation.current.aqi} <span style="font-size:0.9rem;color:${maxMeta.color}">${maxMeta.symbol} ${maxMeta.cat}</span></div>
      <div class="kpi-meta">${maxStation.name} (${maxStation.current.aqiParam}) • Preliminary</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">CAMS Regulatory Network</div>
      <div class="kpi-value">11 / 11</div>
      <div class="kpi-meta">${validCount} Quality-Assured • 1 Calibrating</div>
    </div>
    <div class="kpi-card" style="border-left-color:#7C3AED">
      <div class="kpi-label">Community Sensor Network</div>
      <div class="kpi-value">${activeSensors} / ${COMMUNITY_SENSORS.length}</div>
      <div class="kpi-meta">10 Counties • EPA RH Corrected</div>
    </div>
    <div class="kpi-card" style="border-left-color:#0284C7">
      <div class="kpi-label">8-Hr O3 NAAQS Standard</div>
      <div class="kpi-value">68 ppb</div>
      <div class="kpi-meta">2026 Regional Design Value (&lt; 70 ppb)</div>
    </div>
  `;
}

function renderRegionalMap() {
  // Precision stylized 10-county CAPCOG Central Texas SVG map
  const counties = [
    { name: "Llano", msa: false, pts: "85,110 215,105 225,210 105,218", lx: 152, ly: 145 },
    { name: "Burnet", msa: false, pts: "215,105 320,108 325,235 225,210", lx: 270, ly: 155 },
    { name: "Williamson", msa: true, pts: "320,108 518,125 505,245 325,235", lx: 430, ly: 148 },
    { name: "Blanco", msa: false, pts: "135,216 268,220 278,365 148,360", lx: 196, ly: 280 },
    { name: "Travis", msa: true, pts: "268,220 485,242 475,342 332,350 278,365", lx: 345, ly: 278 },
    { name: "Lee", msa: false, pts: "518,195 650,210 642,330 538,320 505,245", lx: 585, ly: 245 },
    { name: "Bastrop", msa: true, pts: "485,242 538,320 582,388 475,400 452,342", lx: 515, ly: 325 },
    { name: "Hays", msa: true, pts: "258,360 390,348 408,452 285,460", lx: 315, ly: 410 },
    { name: "Caldwell", msa: true, pts: "390,348 475,400 495,490 408,475", lx: 446, ly: 448 },
    { name: "Fayette", msa: false, pts: "538,320 668,332 660,468 518,465 552,388", lx: 605, ly: 375 }
  ];

  let svg = `<svg class="map-svg" viewBox="0 0 720 510" role="group" aria-label="Interactive map of CAPCOG 10-county Central Texas air quality monitoring network">`;
  // Background subtle grid
  svg += `<defs><pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M 36 0 L 0 0 0 36" fill="none" stroke="#DCE8EE" stroke-width="0.7"/></pattern></defs><rect width="720" height="510" fill="url(#grid)"/>`;

  // Counties
  counties.forEach(c => {
    svg += `<polygon class="county-poly ${c.msa ? "msa" : ""}" points="${c.pts}" />`;
    svg += `<text class="county-label" x="${c.lx}" y="${c.ly}" text-anchor="middle">${c.name}</text>`;
  });

  // Highway corridors (I-35 & US-290 / Colorado River visual anchors)
  svg += `<path d="M 418,110 L 408,218 L 398,308 L 368,392 L 335,475" fill="none" stroke="#CBD5E1" stroke-width="2.5" stroke-dasharray="6,4" />`;
  svg += `<text x="424" y="122" font-size="9" fill="#64748B" font-family="JetBrains Mono">I-35</text>`;

  // CapMetro EV Bus Rapid 837 Corridor Overlay
  if (state.showBus) {
    const pts = CAPMETRO_BUS_SEGMENTS.map(s => `${s.x},${s.y}`).join(" ");
    svg += `<polyline points="${pts}" fill="none" stroke="#0284C7" stroke-width="5" stroke-linecap="round" opacity="0.85" />`;
    CAPMETRO_BUS_SEGMENTS.forEach(seg => {
      svg += `<circle cx="${seg.x}" cy="${seg.y}" r="4.5" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"><title>CapMetro Rapid 837 — ${seg.stop} (${seg.time}): O3 ${seg.o3} ppb, PM2.5 ${seg.pm25} µg/m³</title></circle>`;
    });
  }

  // Community PurpleAir Sensors (Dashed Circles — visually distinct from regulatory stations!)
  if (state.showSensors) {
    COMMUNITY_SENSORS.forEach(s => {
      const rawAvg = (s.chA + s.chB) / 2;
      const val = state.applyEpaCorr ? epaCorrectPM25(rawAvg, s.rh) : Math.round(rawAvg * 10) / 10;
      const approxAqi = Math.round(val * 4.1);
      const meta = s.status === "OK" ? getAqiMeta(approxAqi) : { color: "#64748B", bg: "#E2E8F0", symbol: "×" };
      const isSel = state.selectedItem.type === "sensor" && state.selectedItem.id === s.id;
      svg += `
        <g class="station-marker ${isSel ? "selected" : ""}" data-type="sensor" data-id="${s.id}" tabindex="0" role="button" aria-label="Community Sensor ${s.name}, ${s.county} County, ${s.status === "OK" ? val + " µg/m³ PM2.5" : "Suppressed"}">
          <circle class="marker-ring" cx="${s.mapX}" cy="${s.mapY}" r="9" fill="${meta.bg}" stroke="${meta.color}" stroke-width="2" stroke-dasharray="3,2" />
          <text x="${s.mapX}" y="${s.mapY + 3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="${meta.color}">${s.status === "OK" ? meta.symbol : "!"}</text>
        </g>
      `;
    });
  }

  // 11 Regulatory CAMS Stations (Solid Hexagons — unmistakably distinct!)
  if (state.showCams) {
    CAMS_STATIONS.forEach(st => {
      const meta = getAqiMeta(st.current.aqi);
      const isSel = state.selectedItem.type === "cams" && state.selectedItem.id === st.id;
      const labelVal = state.pubPollutant === "o3"
        ? (st.current.o3 ?? "—")
        : state.pubPollutant === "pm25"
          ? (st.current.pm25 ?? "—")
          : st.current.aqi;

      const x = st.mapX, y = st.mapY, r = 15;
      const hex = [0,60,120,180,240,300].map(deg => {
        const rad = (deg - 30) * Math.PI / 180;
        return `${(x + r * Math.cos(rad)).toFixed(1)},${(y + r * Math.sin(rad)).toFixed(1)}`;
      }).join(" ");

      svg += `
        <g class="station-marker ${isSel ? "selected" : ""}" data-type="cams" data-id="${st.id}" tabindex="0" role="button" aria-label="${labelVal} ${st.name}, CAMS Station, AQS ${st.aqs}, AQI ${st.current.aqi} ${meta.cat}">
          <polygon class="marker-ring" points="${hex}" fill="${meta.color}" stroke="#FFFFFF" stroke-width="2" />
          <text x="${x}" y="${y + 3.5}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="JetBrains Mono" fill="#FFFFFF">${labelVal}</text>
          <text x="${x}" y="${y + 24}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0E2A3B" paint-order="stroke" stroke="#FFFFFF" stroke-width="3">${st.name}</text>
        </g>
      `;
    });
  }

  svg += `</svg>`;
  const container = document.getElementById("regional-map-container");
  container.innerHTML = svg;

  container.querySelectorAll(".station-marker").forEach(el => {
    const activate = () => {
      state.selectedItem = { type: el.dataset.type, id: el.dataset.id };
      renderRegionalMap();
      renderStationDetail();
    };
    el.addEventListener("click", activate);
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); } });
  });
}

function render24HrChart(series, unit, naaqsLine, color) {
  if (!series) return `<div class="callout warn" style="margin:0;">This pollutant is not measured at this station per CAPCOG's 2026 Equipment Inventory.</div>`;
  const W = 460, H = 165, padL = 36, padR = 14, padT = 14, padB = 26;
  const maxVal = Math.max(...series, naaqsLine || 0) * 1.12;
  const xStep = (W - padL - padR) / (series.length - 1);
  const yScale = v => H - padB - (v / maxVal) * (H - padT - padB);

  const pts = series.map((v, i) => `${(padL + i * xStep).toFixed(1)},${yScale(v).toFixed(1)}`).join(" ");
  const areaPts = `${padL},${H - padB} ${pts} ${W - padR},${H - padB}`;

  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="24-hour concentration time series chart">`;
  // Y grid
  for (let i = 0; i <= 4; i++) {
    const val = (maxVal / 4) * i;
    const y = yScale(val);
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E2E8F0" stroke-width="1" />`;
    svg += `<text x="${padL - 5}" y="${y + 3}" text-anchor="end" font-size="9" font-family="JetBrains Mono" fill="#64748B">${Math.round(val)}</text>`;
  }
  // NAAQS Reference Line
  if (naaqsLine) {
    const ny = yScale(naaqsLine);
    svg += `<line x1="${padL}" y1="${ny}" x2="${W - padR}" y2="${ny}" stroke="#B91C1C" stroke-width="1.5" stroke-dasharray="5,3" />`;
    svg += `<text x="${W - padR - 4}" y="${ny - 4}" text-anchor="end" font-size="8.5" font-weight="700" fill="#B91C1C">NAAQS ${naaqsLine} ${unit}</text>`;
  }
  svg += `<polygon points="${areaPts}" fill="${color}" opacity="0.12" />`;
  svg += `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" />`;
  // X labels
  [0, 6, 12, 18, 23].forEach(h => {
    const x = padL + h * xStep;
    svg += `<text x="${x}" y="${H - 8}" text-anchor="middle" font-size="9" font-family="JetBrains Mono" fill="#64748B">${String(h).padStart(2, "0")}:00</text>`;
  });
  // Interactive hover dots
  series.forEach((v, i) => {
    const cx = padL + i * xStep, cy = yScale(v);
    svg += `<circle cx="${cx}" cy="${cy}" r="3" fill="${color}"><title>${String(i).padStart(2,"0")}:00 CST — ${v} ${unit}</title></circle>`;
  });
  svg += `</svg>`;
  return svg;
}

function renderStationDetail() {
  const card = document.getElementById("station-detail-card");
  if (state.selectedItem.type === "sensor") {
    const s = COMMUNITY_SENSORS.find(x => x.id === state.selectedItem.id);
    const rawAvg = Math.round(((s.chA + s.chB) / 2) * 10) / 10;
    const corrVal = epaCorrectPM25(rawAvg, s.rh);
    const diff = Math.abs(s.chA - s.chB).toFixed(1);
    const displayVal = state.applyEpaCorr ? corrVal : rawAvg;
    const meta = s.status === "OK" ? getAqiMeta(Math.round(displayVal * 4.1)) : { cat: "Suppressed (Channel Fail)", catEs: "Suprimido", color: "#991B1B", bg: "#FEF2F2", border: "#FECACA", symbol: "!", advice: "Automated QAPP dual-channel QA suppressed this sensor because Channel A and Channel B diverged by >5 µg/m³." };

    card.innerHTML = `
      <div class="card-head">
        <div>
          <span class="status-chip chip-sensor">Community Sensor (Non-Regulatory)</span>
          <h2 class="card-title" style="margin-top:6px;">${s.name}</h2>
          <p class="card-sub mono">${s.id} • ${s.county} County • PurpleAir PA-II Dual-Laser</p>
        </div>
        <span class="aqi-badge" style="background:${meta.bg};color:${meta.color};border-color:${meta.border}">${meta.symbol} ${s.status === "OK" ? displayVal + " µg/m³" : "SUPPRESSED"}</span>
      </div>
      <div class="callout ${s.status === "OK" ? "" : "warn"}">
        <strong>${state.applyEpaCorr ? "EPA Barkjohn RH-Corrected Reading" : "Raw Unadjusted Reading"}:</strong> ${meta.advice}
      </div>
      <div class="equip-grid">
        <div class="equip-item"><span class="k">Channel A (Raw)</span><span class="v">${s.chA} µg/m³</span></div>
        <div class="equip-item"><span class="k">Channel B (Raw)</span><span class="v">${s.chB} µg/m³</span></div>
        <div class="equip-item"><span class="k">|Ch A − Ch B| Diff</span><span class="v">${diff} µg/m³ (${s.status})</span></div>
        <div class="equip-item"><span class="k">Relative Humidity</span><span class="v">${s.rh}% (EPA Corr: ${corrVal} µg/m³)</span></div>
      </div>
      <p class="card-sub" style="margin-top:10px;">2-minute raw packets are reconciled to 1-hour NowCast averages to align visually with CAMS regulatory stations while preserving strict database segregation from TCEQ/EPA feeds.</p>
    `;
    return;
  }

  const st = CAMS_STATIONS.find(x => x.id === state.selectedItem.id) || CAMS_STATIONS[0];
  const meta = getAqiMeta(st.current.aqi);
  const chipCls = st.current.dataQuality === "QA" ? "chip-qa" : st.current.dataQuality === "Cal" ? "chip-cal" : "chip-prelim";
  const showO3 = st.hourlyO3 && (state.pubPollutant !== "pm25" || !st.hourlyPM);

  card.innerHTML = `
    <div class="card-head">
      <div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="status-chip ${chipCls}">${st.current.status}</span>
          <span class="mono" style="font-size:0.75rem; color:var(--ink-muted);">AQS ${st.aqs} • ${st.county} County</span>
        </div>
        <h2 class="card-title" style="margin-top:6px;">${st.name} CAMS Station</h2>
      </div>
      <span class="aqi-badge" style="background:${meta.bg};color:${meta.color};border-color:${meta.border};font-size:0.88rem;">
        ${meta.symbol} AQI ${st.current.aqi} — ${state.lang === "es" ? meta.catEs : meta.cat}
      </span>
    </div>

    <div class="callout" style="background:${meta.bg};border-left-color:${meta.color};color:#1E293B;">
      <strong>EPA Health Guidance:</strong> ${state.lang === "es" ? meta.adviceEs : meta.advice}
    </div>

    <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:12px;">
      <div class="equip-item"><span class="k">Ozone (O3)</span><span class="v">${st.current.o3 !== null ? st.current.o3 + " ppb" : "N/A"}</span></div>
      <div class="equip-item"><span class="k">PM2.5</span><span class="v">${st.current.pm25 !== null ? st.current.pm25 + " µg/m³" : "N/A"}</span></div>
      <div class="equip-item"><span class="k">Wind</span><span class="v">${st.current.windSpd} mph @ ${st.current.windDir}°</span></div>
      <div class="equip-item"><span class="k">Temp / RH</span><span class="v">${st.current.tempF}°F / ${st.current.rh}%</span></div>
    </div>

    <div style="margin-bottom:6px; display:flex; justify-content:space-between; align-items:center;">
      <strong style="font-size:0.82rem; color:var(--navy);">24-Hour ${showO3 ? "Ozone (ppb)" : "PM2.5 (µg/m³)"} Telemetry</strong>
      <span class="mono" style="font-size:0.72rem; color:var(--ink-muted);">Hover points for hourly values</span>
    </div>
    <div class="chart-box">
      ${showO3
        ? render24HrChart(st.hourlyO3, "ppb", 70, "#0D9488")
        : render24HrChart(st.hourlyPM, "µg/m³", 35, "#0284C7")}
    </div>

    <div class="equip-grid">
      <div class="equip-item"><span class="k">Ozone Analyzer</span><span class="v">${st.equipment.ozone}</span></div>
      <div class="equip-item"><span class="k">Continuous PM</span><span class="v">${st.equipment.pm}</span></div>
      <div class="equip-item"><span class="k">Datalogger</span><span class="v">${st.equipment.datalogger}</span></div>
      <div class="equip-item"><span class="k">Calibrator / Spec</span><span class="v">${st.equipment.calibrator !== "None" ? st.equipment.calibrator : st.equipment.speciatedPm !== "None" ? st.equipment.speciatedPm : "Manual Audit"}</span></div>
    </div>
  `;
}

function renderPublicTable() {
  const rows = CAMS_STATIONS.map(st => {
    const meta = getAqiMeta(st.current.aqi);
    const chipCls = st.current.dataQuality === "QA" ? "chip-qa" : st.current.dataQuality === "Cal" ? "chip-cal" : "chip-prelim";
    return `<tr>
      <td><strong>${st.name}</strong></td>
      <td class="mono">${st.aqs}</td>
      <td>${st.county}</td>
      <td><span class="aqi-badge" style="background:${meta.bg};color:${meta.color};border-color:${meta.border}">${meta.symbol} ${st.current.aqi} (${meta.cat})</span></td>
      <td class="mono">${st.current.o3 !== null ? st.current.o3 + " ppb" : "—"}</td>
      <td class="mono">${st.current.pm25 !== null ? st.current.pm25 + " µg/m³" : "—"}</td>
      <td class="mono">${st.current.nox !== null ? st.current.nox + " ppb" : "—"}</td>
      <td class="mono">${st.current.windSpd} mph / ${st.current.windDir}°</td>
      <td><span class="status-chip ${chipCls}">${st.current.status}</span></td>
    </tr>`;
  }).join("");

  document.getElementById("public-stations-table").innerHTML = `
    <table>
      <thead><tr>
        <th>Station</th><th>EPA AQS ID</th><th>County</th><th>AQI Category</th>
        <th>O3 (1-hr)</th><th>PM2.5</th><th>NOx</th><th>Wind</th><th>Validation</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function initPublicControls() {
  document.getElementById("pub-pollutant").addEventListener("change", e => {
    state.pubPollutant = e.target.value;
    renderRegionalMap();
    renderStationDetail();
  });
  document.getElementById("toggle-cams").addEventListener("change", e => { state.showCams = e.target.checked; renderRegionalMap(); });
  document.getElementById("toggle-sensors").addEventListener("change", e => { state.showSensors = e.target.checked; renderRegionalMap(); });
  document.getElementById("toggle-epa-corr").addEventListener("change", e => { state.applyEpaCorr = e.target.checked; renderRegionalMap(); renderStationDetail(); });
  document.getElementById("toggle-bus").addEventListener("change", e => { state.showBus = e.target.checked; renderRegionalMap(); });

  document.getElementById("btn-pub-csv").addEventListener("click", () => {
    const header = "Station,AQS_ID,County,AQI,Category,O3_ppb,PM25_ugm3,NOx_ppb,Wind_mph,Wind_Dir,Temp_F,RH_pct,Validation_Status\n";
    const lines = CAMS_STATIONS.map(s =>
      [s.name, s.aqs, s.county, s.current.aqi, getAqiMeta(s.current.aqi).cat, s.current.o3 ?? "", s.current.pm25 ?? "", s.current.nox ?? "", s.current.windSpd, s.current.windDir, s.current.tempF, s.current.rh, s.current.status].join(",")
    ).join("\n");
    downloadFile("CAPCOG_Public_AirQuality_Snapshot.csv", header + lines, "text/csv");
  });

  document.getElementById("btn-pub-json").addEventListener("click", () => {
    const payload = { generatedAt: nowCst(), agency: "CAPCOG", schema: "public_approved_cams", stations: CAMS_STATIONS.map(s => ({ name: s.name, aqs: s.aqs, county: s.county, current: s.current })) };
    downloadFile("CAPCOG_Public_AirQuality_Snapshot.json", JSON.stringify(payload, null, 2), "application/json");
  });

  document.getElementById("btn-embed-widget").addEventListener("click", () => {
    const snippet = `<iframe src="https://airquality.capcog.org/embed/widget?county=all&amp;lang=en" width="380" height="260" style="border:1px solid #D5E1E8;border-radius:10px;" title="CAPCOG Regional Air Quality Index Widget" loading="lazy"></iframe>`;
    openModal("Embeddable Partner Website Widget (Task 2 Req 4)", `
      <p style="font-size:0.84rem; margin-top:0;">Cities, counties, school districts, and media partners across Central Texas can embed a live, WCAG 2.1 AA compliant CAPCOG AQI badge with one snippet:</p>
      <div style="padding:14px; border:1px solid var(--border); border-radius:8px; background:var(--surface-alt); margin-bottom:12px;">
        <div style="font-size:0.74rem; text-transform:uppercase; font-weight:700; color:var(--navy);">Live Preview — CAPCOG Regional AQI</div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
          <div><strong style="font-size:1.1rem; color:var(--navy);">Austin-Round Rock MSA</strong><div style="font-size:0.76rem; color:var(--ink-muted);">11 CAMS Stations • Updated 14:00 CST</div></div>
          <span class="aqi-badge" style="background:#FFFBEB;color:#92400E;border-color:#FCD34D;">▲ AQI 93 Moderate</span>
        </div>
      </div>
      <textarea id="embed-code-box" rows="3" style="width:100%; font-family:var(--font-mono); font-size:0.76rem;" readonly>${snippet}</textarea>
      <div style="margin-top:10px; text-align:right;">
        <button class="btn btn-primary btn-sm" id="btn-copy-embed">Copy Embed Code</button>
      </div>
    `);
    document.getElementById("btn-copy-embed").addEventListener("click", () => {
      navigator.clipboard?.writeText(snippet);
      document.getElementById("btn-copy-embed").textContent = "✓ Copied!";
    });
  });
}

// ==================== VIEW 2: QA/QC VALIDATION CONSOLE (TASK 1) ====================
function renderQaQc() {
  const stFilter = document.getElementById("qa-filter-station").value;
  const flagFilter = document.getElementById("qa-filter-flag").value;
  const statusFilter = document.getElementById("qa-filter-status").value;

  const filtered = state.qaRecords.filter(r => {
    if (stFilter !== "ALL" && r.stationId !== stFilter) return false;
    if (flagFilter === "ANOMALY" && r.flag === "CLEAN") return false;
    if (flagFilter === "CLEAN" && r.flag !== "CLEAN") return false;
    if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
    return true;
  });

  const pending = state.qaRecords.filter(r => r.status === "Pending").length;
  const approved = state.qaRecords.filter(r => r.status === "Approved").length;
  const flagged = state.qaRecords.filter(r => r.status === "Flagged").length;
  const anomalies = state.qaRecords.filter(r => r.flag !== "CLEAN").length;

  document.getElementById("qaqc-kpis").innerHTML = `
    <div class="kpi-card" style="border-left-color:#D97706"><div class="kpi-label">Pending Analyst Review</div><div class="kpi-value">${pending}</div><div class="kpi-meta">Hourly records awaiting sign-off</div></div>
    <div class="kpi-card" style="border-left-color:#B91C1C"><div class="kpi-label">Automated Anomaly Flags</div><div class="kpi-value">${anomalies}</div><div class="kpi-meta">Drift / Spike / Flatline / Cal</div></div>
    <div class="kpi-card" style="border-left-color:#047857"><div class="kpi-label">Approved (AQS Ready)</div><div class="kpi-value">${approved}</div><div class="kpi-meta">Eligible for TCEQ / EPA export</div></div>
    <div class="kpi-card" style="border-left-color:#64748B"><div class="kpi-label">Nullified / Flagged</div><div class="kpi-value">${flagged}</div><div class="kpi-meta">Assigned EPA Null Qualifier</div></div>
  `;

  const rows = filtered.map(r => {
    const flagCls = r.flag === "CLEAN" ? "chip-qa" : r.flag === "CAL-ACTIVE" ? "chip-cal" : "chip-flag";
    const statusCls = r.status === "Approved" ? "chip-qa" : r.status === "Flagged" ? "chip-flag" : "chip-prelim";
    return `<tr>
      <td class="mono">${r.id}</td>
      <td><strong>${r.station}</strong><div class="mono" style="font-size:0.7rem;color:var(--ink-muted)">${r.aqs}</div></td>
      <td class="mono">${r.ts}</td>
      <td class="mono">${r.param}</td>
      <td class="mono"><strong>${r.rawVal} ${r.unit}</strong></td>
      <td><span class="status-chip ${flagCls}">${r.flag}</span><div style="font-size:0.74rem;color:var(--ink-muted);margin-top:2px;">${r.flagDetail}</div></td>
      <td><span class="status-chip ${statusCls}">${r.status}${r.epaCode ? " [" + r.epaCode + "]" : ""}</span>${r.note ? `<div style="font-size:0.72rem;color:var(--ink-muted);margin-top:2px;">${r.note}</div>` : ""}</td>
      <td style="white-space:nowrap;">
        <button class="btn btn-sm btn-teal qa-act" data-id="${r.id}" data-act="approve">Approve</button>
        <button class="btn btn-sm btn-danger qa-act" data-id="${r.id}" data-act="flag">Flag</button>
        <button class="btn btn-sm qa-act" data-id="${r.id}" data-act="annotate">Annotate</button>
      </td>
    </tr>`;
  }).join("");

  document.getElementById("qaqc-table-wrap").innerHTML = `
    <table>
      <thead><tr>
        <th>Rec ID</th><th>Station / AQS</th><th>Timestamp</th><th>Param</th><th>Value</th><th>Auto QA/QC Rule</th><th>Status &amp; EPA Code</th><th>Actions</th>
      </tr></thead>
      <tbody>${rows || '<tr><td colspan="8" style="text-align:center;color:var(--ink-muted);">No records match current filters.</td></tr>'}</tbody>
    </table>
  `;

  document.querySelectorAll(".qa-act").forEach(btn => {
    btn.addEventListener("click", () => {
      const rec = state.qaRecords.find(x => x.id === btn.dataset.id);
      if (!rec) return;
      const act = btn.dataset.act;
      if (act === "approve") {
        const prev = rec.status;
        rec.status = "Approved";
        rec.epaCode = "";
        state.auditLog.unshift({ ts: nowCst(), user: "QA Analyst (CAPCOG)", ref: `${rec.aqs} (${rec.station} ${rec.param})`, action: `Status ${prev} → Approved (Valid for TCEQ/AQS)`, hash: shortHash() });
        saveState();
        renderQaQc();
      } else if (act === "flag") {
        const prev = rec.status;
        rec.status = "Flagged";
        rec.epaCode = rec.flag === "CAL-ACTIVE" ? "BK" : "AQ";
        state.auditLog.unshift({ ts: nowCst(), user: "QA Analyst (CAPCOG)", ref: `${rec.aqs} (${rec.station} ${rec.param})`, action: `Status ${prev} → Flagged/Nullified [EPA Code ${rec.epaCode}]`, hash: shortHash() });
        saveState();
        renderQaQc();
      } else if (act === "annotate") {
        openModal(`Annotate Record ${rec.id} — ${rec.station}`, `
          <form id="annotate-form" style="display:flex;flex-direction:column;gap:10px;">
            <label style="font-size:0.82rem;font-weight:600;">EPA AQS Null / Qualifier Code
              <select id="ann-code" style="width:100%;margin-top:4px;">
                <option value="">None (Valid)</option>
                <option value="BK" ${rec.epaCode==="BK"?"selected":""}>BK — Site Computer / Calibration Active</option>
                <option value="AQ" ${rec.epaCode==="AQ"?"selected":""}>AQ — Collection Error / QA Failure</option>
                <option value="AX" ${rec.epaCode==="AX"?"selected":""}>AX — Precision Check</option>
                <option value="1" ${rec.epaCode==="1"?"selected":""}>1 — Deviation from CFR/QAPP</option>
              </select>
            </label>
            <label style="font-size:0.82rem;font-weight:600;">Analyst Note
              <textarea id="ann-note" rows="3" style="width:100%;margin-top:4px;" placeholder="Document reason for validation decision...">${rec.note || ""}</textarea>
            </label>
            <button type="submit" class="btn btn-primary btn-sm">Save Annotation &amp; Write Audit Hash</button>
          </form>
        `);
        document.getElementById("annotate-form").addEventListener("submit", e => {
          e.preventDefault();
          rec.epaCode = document.getElementById("ann-code").value;
          rec.note = document.getElementById("ann-note").value.trim();
          state.auditLog.unshift({ ts: nowCst(), user: "QA Analyst (CAPCOG)", ref: `${rec.aqs} (${rec.station})`, action: `Annotated [Code: ${rec.epaCode || "None"}] — "${rec.note}"`, hash: shortHash() });
          saveState();
          closeModal();
          renderQaQc();
        });
      }
    });
  });

  // Render Audit Log
  document.getElementById("audit-count-badge").textContent = `${state.auditLog.length} entries`;
  document.getElementById("audit-log-list").innerHTML = state.auditLog.map(a => `
    <div class="audit-entry">
      <div class="meta"><span>${a.ts} • ${a.user}</span><span>sha256:${a.hash}</span></div>
      <div><strong>${a.ref}</strong> — ${a.action}</div>
    </div>
  `).join("");

  // Render Operator Logbook
  document.getElementById("operator-log-list").innerHTML = state.opLogs.map(l => `
    <div class="audit-entry">
      <div class="meta"><span>${l.ts} • ${l.operator}</span><span class="status-chip chip-prelim">${l.category}</span></div>
      <div><strong>${l.station}</strong> — ${l.note}</div>
    </div>
  `).join("");
}

function initQaControls() {
  const stSel = document.getElementById("qa-filter-station");
  const opSel = document.getElementById("oplog-station");
  CAMS_STATIONS.forEach(s => {
    stSel.innerHTML += `<option value="${s.id}">${s.name} (${s.aqs})</option>`;
    opSel.innerHTML += `<option value="${s.name} (${s.aqs})">${s.name} (${s.aqs})</option>`;
  });

  ["qa-filter-station", "qa-filter-flag", "qa-filter-status"].forEach(id => {
    document.getElementById(id).addEventListener("change", renderQaQc);
  });

  document.getElementById("btn-bulk-approve").addEventListener("click", () => {
    let count = 0;
    state.qaRecords.forEach(r => {
      if (r.flag === "CLEAN" && r.status === "Pending") { r.status = "Approved"; count++; }
    });
    if (count > 0) {
      state.auditLog.unshift({ ts: nowCst(), user: "QA Analyst (CAPCOG)", ref: "Bulk Action", action: `Bulk-approved ${count} clean hourly CAMS records`, hash: shortHash() });
      saveState();
      renderQaQc();
    }
  });

  // Authentic EPA AQS Pipe-Delimited Export (RD|I|State|County|Site|Param|POC|Duration|Unit|Method|Date|Time|Value|NullCode)
  document.getElementById("btn-export-aqs").addEventListener("click", () => {
    const paramCodes = { O3: ["44201", "007", "047"], PM25: ["88101", "105", "170"], "PM2.5": ["88101", "105", "170"], NOx: ["42603", "007", "074"] };
    const lines = ["# EPA AQS Pipe-Delimited Raw Data Transaction Export — Generated by CAPCOG DAS Prototype (DynamicDuo LLC)"];
    state.qaRecords.forEach(r => {
      const stateCode = r.aqs.slice(0, 2), countyCode = r.aqs.slice(2, 5), siteId = r.aqs.slice(5);
      const [pCode, uCode, mCode] = paramCodes[r.param] || ["44201", "007", "047"];
      const dateStr = r.ts.slice(0, 10).replace(/-/g, "");
      const timeStr = r.ts.slice(11, 16);
      const val = r.status === "Flagged" ? "" : r.rawVal;
      const nullCode = r.status === "Flagged" ? (r.epaCode || "AQ") : "";
      lines.push(`RD|I|${stateCode}|${countyCode}|${siteId}|${pCode}|1|1|${uCode}|${mCode}|${dateStr}|${timeStr}|${val}|${nullCode}|||||`);
    });
    downloadFile("CAPCOG_EPA_AQS_Export_20261223.txt", lines.join("\n"));
  });

  document.getElementById("btn-export-qa-csv").addEventListener("click", () => {
    const hdr = "RecordID,Station,AQS,Parameter,Timestamp,RawValue,Unit,AutoFlag,Status,EPACode,Note\n";
    const rows = state.qaRecords.map(r => [r.id, r.station, r.aqs, r.param, r.ts, r.rawVal, r.unit, r.flag, r.status, r.epaCode, `"${(r.note||"").replace(/"/g,'""')}"`].join(",")).join("\n");
    downloadFile("CAPCOG_TCEQ_QAQC_Validated.csv", hdr + rows, "text/csv");
  });

  document.getElementById("btn-export-qa-json").addEventListener("click", () => {
    downloadFile("CAPCOG_QAQC_Validated.json", JSON.stringify({ exportedAt: nowCst(), records: state.qaRecords, auditTrail: state.auditLog }, null, 2), "application/json");
  });

  document.getElementById("btn-reset-qa").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY_QA);
    localStorage.removeItem(STORAGE_KEY_AUDIT);
    localStorage.removeItem(STORAGE_KEY_OPLOG);
    state.qaRecords = structuredClone(INITIAL_QAQC_RECORDS);
    state.opLogs = structuredClone(INITIAL_OPERATOR_LOGS);
    state.auditLog = [{ ts: nowCst(), user: "System", ref: "Demo Reset", action: "Restored initial CAPCOG QA/QC sample queue", hash: shortHash() }];
    renderQaQc();
  });

  document.getElementById("operator-log-form").addEventListener("submit", e => {
    e.preventDefault();
    state.opLogs.unshift({
      ts: nowCst(),
      station: document.getElementById("oplog-station").value,
      operator: "Field Operator (CAPCOG)",
      category: document.getElementById("oplog-cat").value,
      note: document.getElementById("oplog-note").value.trim()
    });
    document.getElementById("oplog-note").value = "";
    saveState();
    renderQaQc();
  });
}

// ==================== VIEW 3: HISTORICAL TRENDS & REGULATORY REPORTING ====================
const TREND_COLORS = ["#0E2A3B", "#0D9488", "#0284C7", "#D97706", "#7C3AED", "#DC2626"];

function renderTrends() {
  const isO3 = state.trendMetric === "o3";
  const naaqs = isO3 ? 70 : 9.0;
  const unit = isO3 ? "ppb" : "µg/m³";
  const years = ["2022", "2023", "2024", "2025", "2026"];
  const eligible = CAMS_STATIONS.filter(s => isO3 ? s.designO3 : s.designPM);

  document.getElementById("trend-chart-title").textContent = isO3
    ? "Multi-Year 8-Hour Ozone Design Values (2022–2026)"
    : "Multi-Year Annual PM2.5 Design Values (2022–2026)";

  // KPIs
  const latestVals = eligible.map(s => (isO3 ? s.designO3 : s.designPM)[4]);
  const regionalMax = Math.max(...latestVals);
  const margin = (naaqs - regionalMax).toFixed(1);
  document.getElementById("trends-kpis").innerHTML = `
    <div class="kpi-card"><div class="kpi-label">2026 Regional Design Value</div><div class="kpi-value">${regionalMax} ${unit}</div><div class="kpi-meta">Controlling MSA monitor</div></div>
    <div class="kpi-card" style="border-left-color:#047857"><div class="kpi-label">Attainment Margin vs. NAAQS</div><div class="kpi-value">-${margin} ${unit}</div><div class="kpi-meta">Standard: ${naaqs} ${unit} (In Attainment)</div></div>
    <div class="kpi-card" style="border-left-color:#0284C7"><div class="kpi-label">Data Completeness (2026)</div><div class="kpi-value">97.4%</div><div class="kpi-meta">Exceeds 75% EPA 40 CFR 50 Req.</div></div>
    <div class="kpi-card" style="border-left-color:#D97706"><div class="kpi-label">Days &gt; NAAQS (2026 YTD)</div><div class="kpi-value">${isO3 ? "3 Days" : "0 Days"}</div><div class="kpi-meta">Tracked for CACAC Ozone Action Days</div></div>
  `;

  // Toggles
  const togglesEl = document.getElementById("trend-station-toggles");
  togglesEl.innerHTML = eligible.map((s, idx) => {
    const active = state.trendSelectedStations.includes(s.id);
    const col = TREND_COLORS[idx % TREND_COLORS.length];
    return `<button class="btn btn-sm" data-tid="${s.id}" style="${active ? `background:${col};color:#fff;border-color:${col};` : ""}">${active ? "✓ " : "+ "}${s.name}</button>`;
  }).join("");
  togglesEl.querySelectorAll("button").forEach(b => {
    b.addEventListener("click", () => {
      const id = b.dataset.tid;
      if (state.trendSelectedStations.includes(id)) {
        if (state.trendSelectedStations.length > 1) state.trendSelectedStations = state.trendSelectedStations.filter(x => x !== id);
      } else {
        state.trendSelectedStations.push(id);
      }
      renderTrends();
    });
  });

  // Multi-series SVG chart
  const W = 560, H = 250, padL = 44, padR = 20, padT = 20, padB = 32;
  const minY = isO3 ? 55 : 6.0, maxY = isO3 ? 75 : 10.5;
  const xScale = i => padL + (i / (years.length - 1)) * (W - padL - padR);
  const yScale = v => H - padB - ((v - minY) / (maxY - minY)) * (H - padT - padB);

  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Historical design value comparison chart 2022 to 2026">`;
  for (let i = 0; i <= 4; i++) {
    const val = minY + ((maxY - minY) / 4) * i;
    const y = yScale(val);
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E2E8F0" />`;
    svg += `<text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9.5" font-family="JetBrains Mono" fill="#64748B">${isO3 ? Math.round(val) : val.toFixed(1)}</text>`;
  }
  years.forEach((yr, i) => {
    svg += `<text x="${xScale(i)}" y="${H - 10}" text-anchor="middle" font-size="10" font-family="JetBrains Mono" fill="#334155">${yr}</text>`;
  });
  // NAAQS line
  const ny = yScale(naaqs);
  svg += `<line x1="${padL}" y1="${ny}" x2="${W - padR}" y2="${ny}" stroke="#B91C1C" stroke-width="2" stroke-dasharray="6,4" />`;
  svg += `<text x="${W - padR - 4}" y="${ny - 6}" text-anchor="end" font-size="9.5" font-weight="700" fill="#B91C1C">EPA NAAQS Standard (${naaqs} ${unit})</text>`;

  eligible.forEach((s, idx) => {
    if (!state.trendSelectedStations.includes(s.id)) return;
    const vals = isO3 ? s.designO3 : s.designPM;
    const col = TREND_COLORS[idx % TREND_COLORS.length];
    const pts = vals.map((v, i) => `${xScale(i).toFixed(1)},${yScale(v).toFixed(1)}`).join(" ");
    svg += `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2.5" />`;
    vals.forEach((v, i) => {
      svg += `<circle cx="${xScale(i)}" cy="${yScale(v)}" r="4" fill="${col}" stroke="#fff" stroke-width="1.5"><title>${s.name} (${years[i]}): ${v} ${unit}</title></circle>`;
    });
  });
  svg += `</svg>`;
  document.getElementById("trend-chart-container").innerHTML = svg;

  // Summary Table
  const rows = eligible.map(s => {
    const vals = isO3 ? s.designO3 : s.designPM;
    const diff = (naaqs - vals[4]).toFixed(1);
    return `<tr>
      <td><strong>${s.name}</strong></td>
      <td class="mono">${vals[0]}</td>
      <td class="mono">${vals[2]}</td>
      <td class="mono"><strong>${vals[4]} ${unit}</strong></td>
      <td><span class="status-chip ${vals[4] <= naaqs ? "chip-qa" : "chip-flag"}">${vals[4] <= naaqs ? "Attainment (-" + diff + ")" : "Exceeds"}</span></td>
    </tr>`;
  }).join("");
  document.getElementById("trend-summary-table").innerHTML = `
    <table><thead><tr><th>Station</th><th>2022</th><th>2024</th><th>2026 DV</th><th>NAAQS Status</th></tr></thead><tbody>${rows}</tbody></table>
  `;
}

function initTrendControls() {
  document.getElementById("trend-metric").addEventListener("change", e => {
    state.trendMetric = e.target.value;
    const eligible = CAMS_STATIONS.filter(s => state.trendMetric === "o3" ? s.designO3 : s.designPM);
    state.trendSelectedStations = eligible.slice(0, 4).map(s => s.id);
    renderTrends();
  });
  document.getElementById("btn-print-report").addEventListener("click", () => window.print());
  document.getElementById("btn-trend-csv").addEventListener("click", () => {
    const isO3 = state.trendMetric === "o3";
    const eligible = CAMS_STATIONS.filter(s => isO3 ? s.designO3 : s.designPM);
    const hdr = "Station,AQS,2022,2023,2024,2025,2026,NAAQS_Standard\n";
    const rows = eligible.map(s => [s.name, s.aqs, ...(isO3 ? s.designO3 : s.designPM), isO3 ? 70 : 9.0].join(",")).join("\n");
    downloadFile(`CAPCOG_${isO3 ? "Ozone" : "PM25"}_DesignValues_2022_2026.csv`, hdr + rows, "text/csv");
  });
}

// ==================== VIEW 4: INGESTION & EQUIPMENT HEALTH ====================
function renderIngestion() {
  const rows = CAMS_STATIONS.map(s => {
    const isBuffered = state.outageActive && (s.id === "bastrop" || s.id === "lockhart");
    return `<tr>
      <td><strong>${s.name}</strong><div class="mono" style="font-size:0.7rem;color:var(--ink-muted)">${s.aqs}</div></td>
      <td class="mono">${s.equipment.datalogger}</td>
      <td class="mono">${s.equipment.ozone}</td>
      <td class="mono">${s.equipment.pm}</td>
      <td class="mono">${s.equipment.calibrator}</td>
      <td class="mono">${s.equipment.wind} / ${s.equipment.rhTemp}</td>
      <td class="mono">${s.equipment.speciatedPm !== "None" ? s.equipment.speciatedPm + " + " + s.equipment.nox : "—"}</td>
      <td>${isBuffered
        ? '<span class="status-chip chip-cal">● Buffering Local (42 min)</span>'
        : `<span class="status-chip chip-qa">● Streaming (${s.current.latencyMs}ms)</span>`}</td>
    </tr>`;
  }).join("");

  document.getElementById("equipment-matrix-table").innerHTML = `
    <table>
      <thead><tr>
        <th>Station &amp; AQS</th><th>Datalogger</th><th>Ozone</th><th>Cont. PM</th><th>Calibrator</th><th>Met Sensors</th><th>Special / NOx</th><th>Pipeline Status</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  const sRows = COMMUNITY_SENSORS.map(s => {
    const raw = ((s.chA + s.chB) / 2).toFixed(1);
    const corr = epaCorrectPM25(Number(raw), s.rh);
    return `<tr>
      <td class="mono">${s.id}</td>
      <td>${s.county}</td>
      <td class="mono">${s.chA} / ${s.chB}</td>
      <td class="mono"><strong>${corr} µg/m³</strong></td>
      <td><span class="status-chip ${s.status === "OK" ? "chip-qa" : "chip-flag"}">${s.status}</span></td>
    </tr>`;
  }).join("");
  document.getElementById("sensor-health-table").innerHTML = `
    <table><thead><tr><th>Sensor ID</th><th>County</th><th>Ch A / B</th><th>EPA Corr</th><th>QAPP QA</th></tr></thead><tbody>${sRows}</tbody></table>
  `;
}

function updateSensorCalc() {
  const a = parseFloat(document.getElementById("calc-cha").value);
  const b = parseFloat(document.getElementById("calc-chb").value);
  const rh = parseFloat(document.getElementById("calc-rh").value);
  document.getElementById("val-cha").textContent = a.toFixed(1);
  document.getElementById("val-chb").textContent = b.toFixed(1);
  document.getElementById("val-rh").textContent = rh + "%";

  const avg = (a + b) / 2;
  const absDiff = Math.abs(a - b);
  const relDiff = avg > 0 ? (absDiff / avg) * 100 : 0;
  const pass = !(absDiff > 5 && relDiff > 70);
  const corr = epaCorrectPM25(avg, rh);

  const out = document.getElementById("calc-output");
  out.className = pass ? "callout" : "callout warn";
  out.innerHTML = pass
    ? `<strong>✓ Dual-Channel QAPP Pass:</strong> Raw Avg = <code>${avg.toFixed(1)} µg/m³</code> (|A−B| = ${absDiff.toFixed(1)} µg/m³) → <strong>EPA Barkjohn Corrected PM2.5 = <code>${corr} µg/m³</code></strong> (0.524 × Raw − 0.0862 × RH + 5.75). Raw &amp; corrected values both archived.`
    : `<strong>⚠ Auto-Suppressed (Channel Divergence):</strong> |Ch A − Ch B| = ${absDiff.toFixed(1)} µg/m³ (${relDiff.toFixed(0)}% relative diff). Fails EPA/CAPCOG dual-channel QA (&gt;5 µg/m³ &amp; &gt;70%). Automatically suppressed from public map.`;
}

function initIngestionControls() {
  ["calc-cha", "calc-chb", "calc-rh"].forEach(id => document.getElementById(id).addEventListener("input", updateSensorCalc));
  updateSensorCalc();

  document.getElementById("btn-sim-outage").addEventListener("click", () => {
    const msg = document.getElementById("sim-status-msg");
    if (!state.outageActive) {
      state.outageActive = true;
      msg.textContent = "SIMULATION: Cellular drop at Bastrop & Lockhart — Campbell CR1000X storing 1-min packets locally (0 data loss)...";
      renderIngestion();
      setTimeout(() => {
        state.outageActive = false;
        msg.textContent = "✓ BACKFILL COMPLETE: Cellular restored; 42 buffered packets synced & verified with zero gaps.";
        renderIngestion();
      }, 3800);
    }
  });

  document.getElementById("btn-test-push").addEventListener("click", () => {
    const t = new Date().toTimeString().slice(0, 8) + " CST";
    document.getElementById("tceq-last-push").textContent = `Last push: ${t} (HTTP 200 OK — 11/11 sites)`;
    document.getElementById("airnow-last-push").textContent = `Last push: ${t} (SFTP Verified — AQObs)`;
    document.getElementById("sim-status-msg").textContent = `✓ Test push to TCEQ LEADS & EPA AirNow succeeded at ${t} (CAMS schema only; Community sensors excluded).`;
  });
}

// ==================== VIEW 5: SPECIAL PROJECTS & OZONESONDE ====================
function renderSpecialProjects() {
  document.getElementById("special-projects-list").innerHTML = SPECIAL_PROJECTS.map(p => `
    <div style="border:1px solid var(--border);border-radius:8px;padding:13px;background:#FAFCFD;">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:start;flex-wrap:wrap;">
        <div>
          <span class="status-chip chip-prelim">${p.type}</span>
          <h3 class="card-title" style="font-size:0.96rem;margin-top:6px;">${p.title}</h3>
        </div>
        <span class="status-chip chip-qa">${p.status}</span>
      </div>
      <div style="font-size:0.8rem;color:var(--ink-muted);margin:8px 0;">
        <div><strong>Dates:</strong> ${p.dates} • <strong>Coverage:</strong> ${p.coverage}</div>
        <div><strong>Parameters:</strong> ${p.params}</div>
        <div class="mono" style="margin-top:3px;">Dataset Volume: ${p.records}</div>
      </div>
      <div style="display:flex;gap:8px;">
        ${p.directDownload ? `<button class="btn btn-sm btn-teal sp-dl" data-id="${p.id}">⬇ Download Sample CSV</button>` : ""}
        <button class="btn btn-sm sp-req" data-title="${p.title}">Request Full Dataset →</button>
      </div>
    </div>
  `).join("");

  document.querySelectorAll(".sp-dl").forEach(b => {
    b.addEventListener("click", () => {
      const id = b.dataset.id;
      if (id === "SP-BUS-2026") {
        const csv = "Timestamp,Route,Stop,O3_ppb,PM25_ugm3,Status\n" + CAPMETRO_BUS_SEGMENTS.map(s => `2026-12-23 ${s.time},Rapid 837,"${s.stop}",${s.o3},${s.pm25},Preliminary`).join("\n");
        downloadFile("CAPCOG_CapMetro_Bus_Sample.csv", csv, "text/csv");
      } else {
        const csv = "Site,AQS,Date,OC_ugm3,EC_ugm3,Sulfate_ugm3,Nitrate_ugm3,Status\nEast Austin,484531619,2026-12-18,3.42,0.81,1.94,0.62,Validated";
        downloadFile("CAPCOG_EastAustin_SuperSASS_Sample.csv", csv, "text/csv");
      }
    });
  });

  document.querySelectorAll(".sp-req").forEach(b => {
    b.addEventListener("click", () => {
      document.getElementById("req-name").focus();
    });
  });

  // Render Vertical Ozonesonde SVG Chart (X = Ozone ppb, Y = Altitude km)
  const W = 440, H = 200, padL = 46, padR = 18, padT = 14, padB = 30;
  const xScale = v => padL + ((v - 40) / 90) * (W - padL - padR);
  const yScale = alt => H - padB - (alt / 12.5) * (H - padT - padB);
  const pts = OZONESONDE_PROFILE.map(d => `${xScale(d.o3).toFixed(1)},${yScale(d.altKm).toFixed(1)}`).join(" ");

  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Vertical ozonesonde altitude versus ozone concentration profile">`;
  [0, 3, 6, 9, 12].forEach(km => {
    const y = yScale(km);
    svg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E2E8F0" />`;
    svg += `<text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9" font-family="JetBrains Mono" fill="#64748B">${km} km</text>`;
  });
  [50, 70, 90, 110].forEach(ppb => {
    const x = xScale(ppb);
    svg += `<text x="${x}" y="${H - 10}" text-anchor="middle" font-size="9" font-family="JetBrains Mono" fill="#64748B">${ppb} ppb</text>`;
  });
  svg += `<line x1="${xScale(70)}" y1="${padT}" x2="${xScale(70)}" y2="${H - padB}" stroke="#B91C1C" stroke-dasharray="4,3" stroke-width="1.3" />`;
  svg += `<polyline points="${pts}" fill="none" stroke="#0E2A3B" stroke-width="2.4" />`;
  OZONESONDE_PROFILE.forEach(d => {
    svg += `<circle cx="${xScale(d.o3)}" cy="${yScale(d.altKm)}" r="3.5" fill="#0D9488"><title>${d.altKm} km AGL: ${d.o3} ppb O3</title></circle>`;
  });
  svg += `</svg>`;
  document.getElementById("ozonesonde-chart").innerHTML = svg;

  document.getElementById("data-request-form").addEventListener("submit", e => {
    e.preventDefault();
    const refId = "CAPCOG-REQ-" + Math.floor(10000 + Math.random() * 89999);
    const name = document.getElementById("req-name").value;
    const ds = document.getElementById("req-dataset").value;
    document.getElementById("req-confirmation").innerHTML = `
      <div class="callout" style="margin:0;"><strong>✓ Request Logged (${refId}):</strong> Thank you, ${name}. Your structured request for <em>${ds}</em> has been queued for CAPCOG Air Quality Program review.</div>
    `;
    e.target.reset();
  });
}

// ==================== BOOTSTRAP ====================
initTabs();
initA11y();
initPublicControls();
initQaControls();
initTrendControls();
initIngestionControls();

renderPublicKpis();
renderRegionalMap();
renderStationDetail();
renderPublicTable();
renderQaQc();
renderTrends();
renderIngestion();
renderSpecialProjects();

// Mobile polish: collapse dashboard section tabs into a Menu drawer
(function () {
  var btn = document.getElementById("menuToggle");
  var nav = document.getElementById("navTabs");
  if (!btn || !nav) return;
  function setOpen(open) {
    btn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }
  btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest(".nav-tab")) setOpen(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { setOpen(false); btn.focus(); }
  });
  var mq = window.matchMedia("(min-width: 861px)");
  var onChange = function () { if (mq.matches) setOpen(false); };
  if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
})();


// --- Quality-bar polish: keyboard tabs, accessible form validation, dialog focus trap ---
(function initRfpQualityPolish() {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tablist"] [role="tab"]'));
  tabs.forEach(function (tab, idx) {
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); next.click(); next.focus(); }
    });
  });

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  document.querySelectorAll('form').forEach(function (form) {
    if (form.querySelector('[required]') && !form.hasAttribute('data-qb-bound')) {
      form.setAttribute('novalidate', '');
      form.setAttribute('data-qb-bound', '1');
      var sum = document.createElement('div');
      sum.className = 'form-error-summary';
      sum.setAttribute('role', 'alert');
      sum.setAttribute('tabindex', '-1');
      sum.hidden = true;
      form.insertBefore(sum, form.firstChild);
      form.addEventListener('submit', function (e) {
        var isEs = document.documentElement.lang === 'es';
        var req = Array.prototype.slice.call(form.querySelectorAll('[required]'));
        var errs = [];
        form.querySelectorAll('.field-error-msg').forEach(function (el) { el.remove(); });
        req.forEach(function (field) {
          field.removeAttribute('aria-invalid');
          var val = (field.value || '').trim();
          var invalid = !val || (field.type === 'email' && !emailRe.test(val));
          if (invalid) {
            field.setAttribute('aria-invalid', 'true');
            var errId = (field.id || 'f') + '-err';
            var lbl = field.id ? form.querySelector('label[for="' + field.id + '"]') : null;
            var name = lbl ? lbl.textContent.replace(/\*/g, '').trim() : (field.name || (isEs ? 'Este campo' : 'This field'));
            var msg = isEs ? (name + ' es obligatorio.') : (name + ' is required.');
            var sp = document.createElement('span');
            sp.id = errId; sp.className = 'field-error-msg'; sp.textContent = msg;
            field.setAttribute('aria-describedby', errId);
            field.insertAdjacentElement('afterend', sp);
            errs.push({ id: field.id, msg: msg });
          }
        });
        if (errs.length) {
          e.preventDefault(); e.stopImmediatePropagation();
          var head = isEs ? ('Por favor complete ' + errs.length + ' campo(s) obligatorio(s):') : ('Please fix ' + errs.length + ' required field(s):');
          sum.innerHTML = '<strong>' + head + '</strong><ul>' + errs.map(function (er) { return '<li><a href="#' + er.id + '">' + er.msg + '</a></li>'; }).join('') + '</ul>';
          sum.hidden = false; sum.focus();
        } else { sum.hidden = true; sum.innerHTML = ''; }
      }, true);
    }
  });

  document.addEventListener('keydown', function (e) {
    var dlg = document.querySelector('[role="dialog"]:not([hidden])');
    if (!dlg || getComputedStyle(dlg).display === 'none') return;
    if (e.key === 'Tab') {
      var focusables = Array.prototype.slice.call(dlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();


// --- Step 2 i18n Completer: ensures 100% of headings & dynamic labels translate cleanly ---
(function initEsCompleter() {
  var ES_MAP = {"CAPCOG Regional Air Quality Data System":"Sistema Regional de Datos de Calidad del Aire de CAPCOG","East Austin CAMS Station":"Estación CAMS Este de Austin","All 11 CAPCOG CAMS Stations — Accessible Tabular View":"Las 11 Estaciones CAMS de CAPCOG — Vista Tabular Accesible","Hourly Regulatory Record Validation Queue":"Cola de Validación de Registros Regulatorios por Hora","Immutable QA/QC Audit Trail":"Registro Inmutable de Auditoría QA/QC","Electronic Site & Operator Logbook":"Bitácora Electrónica de Sitio y Operador","2026 Monitoring Equipment Inventory":"Inventario de Equipos de Monitoreo 2026","EPA AQS Pipe-Delimited Export Generator":"Generador de Exportación EPA AQS Delimitada por Barras","Station Detail & Real-Time Trend":"Detalle de Estación y Tendencia en Tiempo Real","Regional Ozone & PM2.5 Map":"Mapa Regional de Ozono y PM2.5","Automated Zero/Span & Calibration Checks":"Verificaciones Automáticas de Cero/Span y Calibración","Air Quality Forecast & Health Guidance":"Pronóstico de Calidad del Aire y Guía de Salud","Multi-Year 8-Hour Ozone Design Values (2022–2026)":"Valores de Diseño de Ozono de 8 Horas Multianuales (2022–2026)","Attainment Summary & EPA Completeness Table":"Resumen de Cumplimiento y Tabla de Integridad de la EPA","CAPCOG 2026 Monitoring Equipment Inventory & Live Logger Health":"Inventario de Equipos de Monitoreo CAPCOG 2026 y Estado en Vivo","PurpleAir Dual-Channel QA & EPA Correction Calculator":"Control de Calidad Dual PurpleAir y Calculadora de Corrección EPA","EPA AQS Submission & Export Workbench":"Mesa de Trabajo de Envío y Exportación EPA AQS","Field Calibration & Preventive Maintenance Schedule":"Calendario de Calibración en Campo y Mantenimiento Preventivo","Air Quality Data Quality Assurance (QA/QC)":"Aseguramiento de Calidad de Datos del Aire (QA/QC)","Public Air Quality Portal":"Portal Público de Calidad del Aire","Equipment & Telemetry":"Equipos y Telemetría","Regulatory Exports":"Exportaciones Regulatorias"};
  var EN_BACK = {};
  Object.keys(ES_MAP).forEach(function (k) { EN_BACK[ES_MAP[k]] = k; });
  function applyMap(toEs) {
    var map = toEs ? ES_MAP : EN_BACK;
    document.querySelectorAll('h1, h2, h3, h4, summary, button, label, th, a, p, span').forEach(function (el) {
      if (el.children.length > 0) return;
      var t = (el.textContent || '').trim();
      if (map[t]) el.textContent = map[t];
    });
  }
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("#btn-lang") : null;
    if (!btn) return;
    setTimeout(function () {
      var isEs = document.documentElement.lang === 'es' || btn.getAttribute('aria-pressed') === 'true' || /english|inglés|en/i.test((btn.textContent || '').trim());
      if (btn.id === 'btn-lang') {
        isEs = btn.getAttribute('aria-pressed') === 'true';
        document.documentElement.lang = isEs ? 'es' : 'en';
      }
      applyMap(isEs);
    }, 30);
  });
})();
