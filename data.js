// CAPCOG Air Quality Monitoring Data System — Authentic Inventory & Telemetry Dataset
// Anchored directly to CAPCOG 2026 Air Quality Monitoring Equipment Inventory & RFP QAPPs

export const CAMS_STATIONS = [
  {
    id: "dripping-springs",
    name: "Dripping Springs",
    aqs: "482090614",
    county: "Hays",
    msa: true,
    lat: 30.2146,
    lon: -98.0833,
    mapX: 300,
    mapY: 325,
    equipment: {
      pm: "MET ONE BAM 1022",
      ozone: "Thermo 49i",
      calibrator: "Teledyne T703",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: 54, pm25: 9.4, nox: null, aqi: 49, aqiParam: "O3", windSpd: 7.2, windDir: 165, tempF: 78.4, rh: 48, status: "Validated", dataQuality: "QA", latencyMs: 142, bufferHrs: 0, lastCal: "02:00 CST (Pass, +0.4 ppb)" },
    hourlyO3: [26,24,22,21,20,22,27,33,40,47,53,58,61,62,60,57,54,49,43,38,34,31,29,27],
    hourlyPM: [7.1,6.8,6.5,6.4,6.6,7.0,7.8,8.5,9.1,9.6,10.2,10.5,10.1,9.8,9.4,9.0,8.7,8.4,8.1,7.9,7.6,7.4,7.2,7.0],
    designO3: [65, 67, 68, 66, 65], // 2022..2026 3-yr 8-hr O3 design value (ppb)
    designPM: [7.4, 7.6, 7.9, 7.5, 7.3]
  },
  {
    id: "lake-georgetown",
    name: "Lake Georgetown",
    aqs: "484910690",
    county: "Williamson",
    msa: true,
    lat: 30.6664,
    lon: -97.7347,
    mapX: 382,
    mapY: 165,
    equipment: {
      pm: "MET ONE BAM 1022",
      ozone: "Thermo 49iQ",
      calibrator: "Teledyne T703",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: 64, pm25: 11.2, nox: null, aqi: 80, aqiParam: "O3", windSpd: 6.4, windDir: 178, tempF: 80.1, rh: 44, status: "Preliminary", dataQuality: "Prelim", latencyMs: 168, bufferHrs: 0, lastCal: "02:00 CST (Pass, -0.3 ppb)" },
    hourlyO3: [30,28,26,25,24,26,31,39,48,55,61,66,69,71,68,66,64,58,51,44,39,35,33,31],
    hourlyPM: [8.4,8.1,7.9,7.8,8.0,8.6,9.5,10.4,11.1,11.8,12.2,12.5,12.0,11.6,11.2,10.8,10.4,10.0,9.6,9.2,8.9,8.7,8.5,8.3],
    designO3: [68, 70, 69, 68, 67],
    designPM: [7.8, 8.1, 8.3, 8.0, 7.8]
  },
  {
    id: "lockhart",
    name: "Lockhart",
    aqs: "480551604",
    county: "Caldwell",
    msa: true,
    lat: 29.8849,
    lon: -97.6700,
    mapX: 432,
    mapY: 422,
    equipment: {
      pm: "MET ONE BAM 1022",
      ozone: "Thermo 49i",
      calibrator: "None",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: 48, pm25: 10.6, nox: null, aqi: 44, aqiParam: "O3", windSpd: 8.5, windDir: 152, tempF: 81.2, rh: 52, status: "Validated", dataQuality: "QA", latencyMs: 185, bufferHrs: 0, lastCal: "Biweekly Manual Audit (Pass)" },
    hourlyO3: [22,20,19,18,18,20,25,31,37,43,48,52,54,55,53,51,48,44,39,34,30,27,25,23],
    hourlyPM: [8.0,7.7,7.5,7.4,7.6,8.2,9.0,9.8,10.5,11.0,11.4,11.6,11.3,10.9,10.6,10.2,9.8,9.4,9.1,8.8,8.5,8.3,8.1,7.9],
    designO3: [61, 63, 64, 62, 61],
    designPM: [7.9, 8.0, 8.2, 7.9, 7.7]
  },
  {
    id: "bastrop",
    name: "Bastrop",
    aqs: "480211612",
    county: "Bastrop",
    msa: true,
    lat: 30.1105,
    lon: -97.3153,
    mapX: 522,
    mapY: 348,
    equipment: {
      pm: "MET ONE BAM 1022",
      ozone: "Thermo 49iQ",
      calibrator: "None",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: 51, pm25: 13.8, nox: null, aqi: 59, aqiParam: "PM2.5", windSpd: 6.1, windDir: 145, tempF: 81.8, rh: 54, status: "Validated", dataQuality: "QA", latencyMs: 156, bufferHrs: 0, lastCal: "Biweekly Manual Audit (Pass)" },
    hourlyO3: [24,22,20,19,19,21,26,33,39,45,50,54,56,57,55,53,51,46,41,36,32,29,26,24],
    hourlyPM: [10.2,9.8,9.5,9.4,9.8,10.6,11.8,12.9,13.6,14.2,14.8,15.1,14.6,14.2,13.8,13.3,12.8,12.4,11.9,11.5,11.1,10.8,10.5,10.2],
    designO3: [62, 64, 65, 63, 62],
    designPM: [8.4, 8.7, 8.8, 8.5, 8.3]
  },
  {
    id: "elgin",
    name: "Elgin",
    aqs: "480211613",
    county: "Bastrop",
    msa: true,
    lat: 30.3497,
    lon: -97.3703,
    mapX: 508,
    mapY: 274,
    equipment: {
      pm: "None",
      ozone: "Thermo 49i",
      calibrator: "None",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: 56, pm25: null, nox: null, aqi: 54, aqiParam: "O3", windSpd: 7.9, windDir: 160, tempF: 80.5, rh: 49, status: "Validated", dataQuality: "QA", latencyMs: 174, bufferHrs: 0, lastCal: "Biweekly Manual Audit (Pass)" },
    hourlyO3: [25,23,21,20,20,23,28,35,42,49,54,58,61,62,60,58,56,51,45,39,35,31,28,26],
    hourlyPM: null,
    designO3: [63, 65, 66, 64, 63],
    designPM: null
  },
  {
    id: "east-austin",
    name: "East Austin",
    aqs: "484531619",
    county: "Travis",
    msa: true,
    lat: 30.2672,
    lon: -97.7031,
    mapX: 416,
    mapY: 304,
    equipment: {
      pm: "None (Speciated Only)",
      ozone: "Thermo 49i",
      calibrator: "None",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "MET ONE Super SASS",
      nox: "Thermo 42i"
    },
    current: { o3: 68, pm25: null, nox: 24.6, aqi: 93, aqiParam: "O3", windSpd: 5.3, windDir: 172, tempF: 82.4, rh: 46, status: "Preliminary", dataQuality: "Prelim", latencyMs: 128, bufferHrs: 0, lastCal: "02:30 CST (NOx/O3 Check Pass)" },
    hourlyO3: [29,27,25,24,23,26,33,42,52,60,66,71,74,76,73,70,68,61,53,46,40,36,33,30],
    hourlyPM: null,
    hourlyNOx: [18.2,16.4,15.1,14.8,16.9,22.5,31.4,38.2,34.6,28.1,24.4,22.0,21.5,22.8,24.6,27.3,32.1,35.8,31.0,26.5,23.2,21.0,19.5,18.4],
    designO3: [67, 69, 71, 69, 68],
    designPM: null
  },
  {
    id: "round-rock",
    name: "Round Rock",
    aqs: "484911620",
    county: "Williamson",
    msa: true,
    lat: 30.5083,
    lon: -97.6789,
    mapX: 410,
    mapY: 218,
    equipment: {
      pm: "None",
      ozone: "Thermo 49iQ",
      calibrator: "Teledyne T703",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: 72, pm25: null, nox: null, aqi: 105, aqiParam: "O3", windSpd: 5.8, windDir: 175, tempF: 81.9, rh: 43, status: "Preliminary", dataQuality: "Prelim", latencyMs: 139, bufferHrs: 0, lastCal: "02:00 CST (Pass, +0.2 ppb)" },
    hourlyO3: [31,29,27,26,25,28,34,43,53,62,69,74,77,78,75,73,72,65,57,49,43,38,35,32],
    hourlyPM: null,
    designO3: [69, 71, 70, 69, 68],
    designPM: null
  },
  {
    id: "kyle",
    name: "Kyle",
    aqs: "484911629",
    county: "Hays",
    msa: true,
    lat: 29.9891,
    lon: -97.8772,
    mapX: 368,
    mapY: 392,
    equipment: {
      pm: "None",
      ozone: "Thermo 49iQ",
      calibrator: "Teledyne T703",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: 58, pm25: null, nox: null, aqi: 61, aqiParam: "O3", windSpd: 7.4, windDir: 162, tempF: 80.7, rh: 49, status: "Calibrating", dataQuality: "Cal", latencyMs: 151, bufferHrs: 0, lastCal: "In Progress — T703 Span Check" },
    hourlyO3: [26,24,22,21,21,24,30,37,45,51,57,61,63,64,62,60,58,53,47,41,36,32,29,27],
    hourlyPM: null,
    designO3: [64, 66, 67, 65, 64],
    designPM: null
  },
  {
    id: "taylor",
    name: "Taylor",
    aqs: "482091630",
    county: "Williamson",
    msa: true,
    lat: 30.5708,
    lon: -97.4094,
    mapX: 492,
    mapY: 196,
    equipment: {
      pm: "MET ONE BAM 1022",
      ozone: "Thermo 49iQ",
      calibrator: "Teledyne T703",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: 59, pm25: 12.4, nox: null, aqi: 64, aqiParam: "O3", windSpd: 8.1, windDir: 168, tempF: 80.9, rh: 47, status: "Validated", dataQuality: "QA", latencyMs: 163, bufferHrs: 0, lastCal: "02:00 CST (Pass, +0.1 ppb)" },
    hourlyO3: [27,25,23,22,22,25,31,38,46,53,58,62,65,66,64,61,59,54,48,42,37,33,30,28],
    hourlyPM: [9.2,8.9,8.7,8.5,8.8,9.5,10.6,11.5,12.2,12.8,13.4,13.6,13.1,12.7,12.4,12.0,11.6,11.2,10.8,10.4,10.0,9.7,9.5,9.3],
    designO3: [65, 67, 68, 66, 65],
    designPM: [8.1, 8.3, 8.5, 8.2, 8.0]
  },
  {
    id: "pflugerville",
    name: "Pflugerville",
    aqs: "484531633",
    county: "Travis",
    msa: true,
    lat: 30.4394,
    lon: -97.6200,
    mapX: 436,
    mapY: 248,
    equipment: {
      pm: "MET ONE BAM 1022",
      ozone: "None",
      calibrator: "None",
      datalogger: "Campbell CR350",
      wind: "R.M. Young 05305V",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: null, pm25: 14.6, nox: null, aqi: 61, aqiParam: "PM2.5", windSpd: 6.7, windDir: 170, tempF: 81.5, rh: 46, status: "Validated", dataQuality: "QA", latencyMs: 194, bufferHrs: 0, lastCal: "BAM Flow Audit Pass (16.7 L/m)" },
    hourlyO3: null,
    hourlyPM: [11.0,10.6,10.3,10.1,10.5,11.4,12.7,13.8,14.6,15.2,15.8,16.1,15.6,15.1,14.6,14.1,13.6,13.1,12.6,12.1,11.8,11.5,11.2,11.0],
    designO3: null,
    designPM: [8.6, 8.8, 9.1, 8.7, 8.5]
  },
  {
    id: "san-marcos",
    name: "San Marcos",
    aqs: "482091675",
    county: "Hays",
    msa: true,
    lat: 29.8833,
    lon: -97.9414,
    mapX: 342,
    mapY: 438,
    equipment: {
      pm: "MET ONE BAM 1022",
      ozone: "Thermo 49i",
      calibrator: "Teledyne T703",
      datalogger: "Campbell CR1000X",
      wind: "R.M. Young 05305",
      rhTemp: "R.M. Young 41382VF",
      speciatedPm: "None",
      nox: "None"
    },
    current: { o3: 52, pm25: 10.8, nox: null, aqi: 48, aqiParam: "O3", windSpd: 7.8, windDir: 158, tempF: 81.0, rh: 51, status: "Validated", dataQuality: "QA", latencyMs: 147, bufferHrs: 0, lastCal: "02:00 CST (Pass, -0.2 ppb)" },
    hourlyO3: [24,22,20,19,19,22,27,34,41,47,52,56,58,59,57,55,52,47,42,36,32,29,26,24],
    hourlyPM: [8.2,7.9,7.7,7.5,7.8,8.4,9.2,10.0,10.7,11.2,11.6,11.9,11.5,11.1,10.8,10.4,10.0,9.6,9.3,9.0,8.7,8.5,8.3,8.1],
    designO3: [62, 64, 65, 63, 62],
    designPM: [7.7, 7.9, 8.1, 7.8, 7.6]
  }
];

// Community Sensor Network (PurpleAir PA-II / Flex — strictly segregated from CAMS regulatory schema)
export const COMMUNITY_SENSORS = [
  { id: "PA-LLANO-01", name: "Llano Public Library", county: "Llano", mapX: 175, mapY: 162, chA: 9.8, chB: 10.1, rh: 42, status: "OK" },
  { id: "PA-BURNET-02", name: "Marble Falls Civic Ctr", county: "Burnet", mapX: 254, mapY: 202, chA: 11.4, chB: 11.1, rh: 44, status: "OK" },
  { id: "PA-BLANCO-03", name: "Johnson City Annex", county: "Blanco", mapX: 218, mapY: 318, chA: 10.2, chB: 10.5, rh: 47, status: "OK" },
  { id: "PA-LEE-04", name: "Giddings ISD Campus", county: "Lee", mapX: 598, mapY: 282, chA: 13.6, chB: 13.2, rh: 52, status: "OK" },
  { id: "PA-FAYETTE-05", name: "La Grange Courthouse", county: "Fayette", mapX: 606, mapY: 405, chA: 14.1, chB: 14.5, rh: 55, status: "OK" },
  { id: "PA-TRAV-06", name: "Dove Springs Rec Ctr", county: "Travis", mapX: 406, mapY: 342, chA: 18.8, chB: 18.2, rh: 48, status: "OK" },
  { id: "PA-TRAV-07", name: "Montopolis Neighborhood", county: "Travis", mapX: 432, mapY: 325, chA: 21.4, chB: 20.9, rh: 49, status: "OK" },
  { id: "PA-TRAV-08", name: "St. John's Community Hub", county: "Travis", mapX: 422, mapY: 278, chA: 34.2, chB: 14.6, rh: 46, status: "CH-DIFF-SUPPRESSED" },
  { id: "PA-WILL-09", name: "Cedar Park Library", county: "Williamson", mapX: 356, mapY: 238, chA: 13.9, chB: 14.2, rh: 44, status: "OK" },
  { id: "PA-HAYS-10", name: "Wimberley Valley", county: "Hays", mapX: 298, mapY: 388, chA: 9.6, chB: 9.4, rh: 50, status: "OK" },
  { id: "PA-BAST-11", name: "Smithville City Hall", county: "Bastrop", mapX: 558, mapY: 378, chA: 12.8, chB: 13.1, rh: 53, status: "OK" },
  { id: "PA-CALD-12", name: "Luling Community Park", county: "Caldwell", mapX: 452, mapY: 468, chA: 12.2, chB: 11.9, rh: 54, status: "OK" }
];

// EPA Barkjohn et al. (2021) US-wide PurpleAir PM2.5 RH Correction Equation
export function epaCorrectPM25(rawAvg, rh) {
  const corr = 0.524 * rawAvg - 0.0862 * rh + 5.75;
  return Math.max(0, Math.round(corr * 10) / 10);
}

// CapMetro Mobile Bus Monitoring (Rapid 837 Expo Center EV Corridor — Optional Task 2)
export const CAPMETRO_BUS_SEGMENTS = [
  { stop: "Expo Center Terminal", x: 462, y: 278, o3: 61, pm25: 13.2, time: "14:05 CST" },
  { stop: "Loyola & Decker Ln", x: 448, y: 286, o3: 64, pm25: 14.8, time: "14:16 CST" },
  { stop: "MLK Jr. & Springdale", x: 432, y: 296, o3: 69, pm25: 16.4, time: "14:29 CST" },
  { stop: "UT / East 12th Corridor", x: 416, y: 304, o3: 71, pm25: 17.1, time: "14:41 CST" },
  { stop: "Downtown Republic Sq", x: 398, y: 312, o3: 67, pm25: 15.9, time: "14:54 CST" }
];

// Initial QA/QC Staff Validation Queue (Task 1)
export const INITIAL_QAQC_RECORDS = [
  { id: "QA-1041", stationId: "round-rock", station: "Round Rock", aqs: "484911620", param: "O3", unit: "ppb", ts: "2026-12-23 14:00 CST", rawVal: 78.4, corrVal: 78.4, flag: "SPIKE", flagDetail: "Rate-of-change +26.2 ppb/hr exceeds 25 ppb threshold", status: "Pending", epaCode: "", note: "" },
  { id: "QA-1042", stationId: "kyle", station: "Kyle", aqs: "484911629", param: "O3", unit: "ppb", ts: "2026-12-23 14:00 CST", rawVal: 1.2, corrVal: null, flag: "CAL-ACTIVE", flagDetail: "Teledyne T703 automated zero/span sequence active", status: "Pending", epaCode: "BK", note: "Scheduled precision check" },
  { id: "QA-1043", stationId: "lake-georgetown", station: "Lake Georgetown", aqs: "484910690", param: "O3", unit: "ppb", ts: "2026-12-23 13:00 CST", rawVal: 71.1, corrVal: 71.1, flag: "ZERO-DRIFT", flagDetail: "Overnight zero check drifted +1.8 ppb (limit ±1.5 ppb)", status: "Pending", epaCode: "", note: "" },
  { id: "QA-1044", stationId: "pflugerville", station: "Pflugerville", aqs: "484531633", param: "PM2.5", unit: "µg/m³", ts: "2026-12-23 13:00 CST", rawVal: 14.6, corrVal: 14.6, flag: "FLATLINE", flagDetail: "Identical 14.6 µg/m³ reading for 3 consecutive hours (CR350)", status: "Pending", epaCode: "", note: "" },
  { id: "QA-1045", stationId: "east-austin", station: "East Austin", aqs: "484531619", param: "NOx", unit: "ppb", ts: "2026-12-23 14:00 CST", rawVal: 24.6, corrVal: 24.6, flag: "CLEAN", flagDetail: "Within all range, ROC, and Thermo 42i diagnostic bounds", status: "Pending", epaCode: "", note: "" },
  { id: "QA-1046", stationId: "dripping-springs", station: "Dripping Springs", aqs: "482090614", param: "O3", unit: "ppb", ts: "2026-12-23 14:00 CST", rawVal: 54.0, corrVal: 54.0, flag: "CLEAN", flagDetail: "All T703 & CR1000X checks nominal", status: "Approved", epaCode: "", note: "Auto-verified nominal" },
  { id: "QA-1047", stationId: "bastrop", station: "Bastrop", aqs: "480211612", param: "PM2.5", unit: "µg/m³", ts: "2026-12-23 14:00 CST", rawVal: 13.8, corrVal: 13.8, flag: "CLEAN", flagDetail: "BAM 1022 flow 16.68 L/min, tape nominal", status: "Approved", epaCode: "", note: "Auto-verified nominal" },
  { id: "QA-1048", stationId: "san-marcos", station: "San Marcos", aqs: "482091675", param: "O3", unit: "ppb", ts: "2026-12-23 14:00 CST", rawVal: 52.1, corrVal: 52.1, flag: "CLEAN", flagDetail: "All T703 & CR1000X checks nominal", status: "Pending", epaCode: "", note: "" },
  { id: "QA-1049", stationId: "taylor", station: "Taylor", aqs: "482091630", param: "PM2.5", unit: "µg/m³", ts: "2026-12-23 14:00 CST", rawVal: 12.4, corrVal: 12.4, flag: "CLEAN", flagDetail: "BAM 1022 heater RH 31%, flow nominal", status: "Pending", epaCode: "", note: "" },
  { id: "QA-1050", stationId: "lockhart", station: "Lockhart", aqs: "480551604", param: "O3", unit: "ppb", ts: "2026-12-23 14:00 CST", rawVal: 48.2, corrVal: 48.2, flag: "CLEAN", flagDetail: "Thermo 49i bench temp 31.2°C nominal", status: "Pending", epaCode: "", note: "" }
];

export const INITIAL_OPERATOR_LOGS = [
  { ts: "2026-12-23 08:15 CST", station: "Pflugerville (484531633)", operator: "M. Ramirez", category: "Maintenance", note: "Replaced BAM 1022 filter tape reel; verified 16.7 L/min nozzle flow and leak check (<0.4 L/min)." },
  { ts: "2026-12-23 02:05 CST", station: "Lake Georgetown (484910690)", operator: "Auto-DAS / T703", category: "Calibration", note: "Nightly zero/span sequence flagged +1.8 ppb zero drift on Thermo 49iQ; queued for QA analyst review." },
  { ts: "2026-12-22 15:40 CST", station: "East Austin (484531619)", operator: "J. Patel", category: "Speciated PM", note: "Retrieved MET ONE Super SASS 24-hr filter cartridges (Canisters A-E); chain-of-custody logged for lab shipment." }
];

// Special Projects Datasets (Optional Task 2)
export const SPECIAL_PROJECTS = [
  {
    id: "SP-BUS-2026",
    title: "CapMetro Electric Bus Mobile Monitoring (O3 / NO2 / PM2.5)",
    type: "Mobile Transit Campaign",
    dates: "May 2026 – Ongoing (2026 EV Routes)",
    coverage: "Rapid 837 Expo Center & Urban Core Corridors (Travis County)",
    params: "10-sec O3, OX, NO2, PM2.5, GPS Coordinates",
    records: "1,420,800 timestamped geospatial packets",
    status: "Active — Preliminary",
    directDownload: true
  },
  {
    id: "SP-SASS-2026",
    title: "East Austin Speciated PM2.5 Chemical Speciation (MET ONE Super SASS)",
    type: "Speciated Particulate Matter",
    dates: "Jan 2024 – Dec 2026 (1-in-6 day schedule)",
    coverage: "East Austin CAMS 484531619 (Travis County)",
    params: "Organic/Elemental Carbon (OC/EC), Sulfate, Nitrate, Trace Metals (XRF)",
    records: "182 lab-validated 24-hr filter events",
    status: "Quality-Assured (Lab Verified)",
    directDownload: true
  },
  {
    id: "SP-SONDE-2026",
    title: "Central Texas Vertical Ozonesonde Launch Profiles",
    type: "Upper-Air Ozonesonde Campaign",
    dates: "Aug – Sep 2025 & Jul – Sep 2026 Ozone Episodes",
    coverage: "Austin-Round Rock-San Marcos MSA (0 – 30 km AGL)",
    params: "Vertical O3 (ppb), Pressure (hPa), Temp (°C), RH (%), Wind Vector",
    records: "24 balloon ascent profiles",
    status: "Quality-Assured (TCEQ Rider 7)",
    directDownload: false
  }
];

// Sample Ozonesonde Vertical Profile (Altitude km vs Ozone ppb)
export const OZONESONDE_PROFILE = [
  { altKm: 0.2, o3: 66 }, { altKm: 0.5, o3: 69 }, { altKm: 1.0, o3: 74 },
  { altKm: 1.5, o3: 76 }, { altKm: 2.0, o3: 71 }, { altKm: 3.0, o3: 64 },
  { altKm: 4.5, o3: 58 }, { altKm: 6.0, o3: 55 }, { altKm: 8.0, o3: 62 },
  { altKm: 10.0, o3: 79 }, { altKm: 12.0, o3: 118 }
];

// EPA AQI Helpers with WCAG 2.1 AA Non-Color-Dependent Symbols & Plain-Language Health Context
export function getAqiMeta(aqi) {
  if (aqi <= 50) return {
    cat: "Good", catEs: "Buena", cls: "aqi-good", symbol: "●",
    color: "#047857", bg: "#ECFDF5", border: "#6EE7B7",
    advice: "Air quality is satisfactory, and air pollution poses little or no risk for outdoor activities.",
    adviceEs: "La calidad del aire es satisfactoria y la contaminación presenta poco o ningún riesgo."
  };
  if (aqi <= 100) return {
    cat: "Moderate", catEs: "Moderada", cls: "aqi-moderate", symbol: "▲",
    color: "#92400E", bg: "#FFFBEB", border: "#FCD34D",
    advice: "Air quality is acceptable. Unusually sensitive individuals should consider limiting prolonged outdoor exertion.",
    adviceEs: "La calidad del aire es aceptable. Personas muy sensibles deben limitar el esfuerzo prolongado al aire libre."
  };
  if (aqi <= 150) return {
    cat: "Unhealthy for Sensitive Groups", catEs: "Dañina para Grupos Sensibles", cls: "aqi-usg", symbol: "◆",
    color: "#9A3412", bg: "#FFF7ED", border: "#FDBA74",
    advice: "Active children, older adults, and people with asthma or lung disease should reduce prolonged or heavy outdoor exertion.",
    adviceEs: "Niños activos, adultos mayores y personas con asma deben reducir el esfuerzo prolongado al aire libre."
  };
  return {
    cat: "Unhealthy", catEs: "Dañina para la Salud", cls: "aqi-unhealthy", symbol: "■",
    color: "#991B1B", bg: "#FEF2F2", border: "#FCA5A5",
    advice: "Everyone may begin to experience health effects; sensitive groups should avoid outdoor exertion.",
    adviceEs: "Todos pueden experimentar efectos en la salud; los grupos sensibles deben evitar actividades al aire libre."
  };
}
