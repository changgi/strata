/*!
 * strata.js — 매장유산 발견신고·보존조치 대장의 셈.
 * 화면(app.js)은 analyze·toCsv·AXES·STAGES·classifyRow·rowVerdict·stageOf 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거 (2026-12-10 시행본, 국가법령정보센터)
 *  · 「매장유산 보호 및 조사에 관한 법률」(약칭 매장유산법, 법률 제21589호, 2026. 4. 28. 일부개정)
 *    제5조②(공사 중 매장유산을 발견하면 즉시 공사 중지), 제11조(발굴허가 — 연구·유적 정비·건설공사·긴급, 경비 부담,
 *    중요사항 변경허가), 제12조①(신청서·구비서류를 관할 지방자치단체장과 국가유산청장에게 제출),
 *    ②(신청 받은 날부터 10일 이내 허가 여부·처리 지연 사유 통지, 국가유산위원회 심의 시 심의를 마친 날부터 7일 이내),
 *    ③(등록취소·업무정지 조사기관이 포함되면 허가 제한),
 *    제12조의2①(착수신고서), ②(허가일부터 1년 이내 착수, 1년 범위 연장, 미착수 시 허가 취소 가능),
 *    ③(발굴이 끝난 날부터 20일 이내 완료신고서),
 *    제13조③(국가가 발굴하면 완료된 날부터 30일 이내 결과 통보),
 *    제14조①(보존조치 — 현지보존·이전보존·기록보존 등), ③(조치 후 관할 지자체장과 국가유산청장에게 각각 결과 제출),
 *    제14조의2①(인골·미라 등 중요출토자료는 현상 변경 없이 지체 없이 신고), ④(전문가 2인 이상 자문),
 *    제15조①(발굴이 끝난 날부터 2년 이내 발굴조사 보고서 제출), ②(2년 범위 연장),
 *    제17조(매장유산을 발견하면 현상 변경 없이 국가유산청장에게 신고),
 *    제18조·제19조(소유자 반환, 경찰서장 경유, 제출된 날부터 20일 이내 국가유산청장 제출),
 *    제20조①(공고 후 90일 이내 소유자 주장 시 판정·반환, 없으면 국가 귀속),
 *    제21조(보상금·포상금 — 국가유산위원회 심의), 제24조(조사기관 등록, ④ 건설공사 계약과 분리하여 조사 용역 계약),
 *    제25조(등록취소·업무정지), 제28조(국가·지자체는 확인된 매장유산의 기록 작성·유지),
 *    제31조⑥⑧(제17조·제5조② 위반 벌칙), 제38조①(과태료 — 착수·완료 신고서 미제출 등).
 *
 * 이 도구는 대장에 적힌 날짜와 표시만 셉니다. 발굴허가의 적법성이나 유물 귀속의 정당성을 판정하지 않으며,
 * 허가 담당 공무원과 기관의 판단이 우선합니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

export const LIMITS = {
  noticeDays: 10,   /* 제12조② — 신청 받은 날부터 10일 이내 허가 여부 통지 */
  committeeDays: 7, /* 제12조② — 국가유산위원회 심의를 마친 날부터 7일 이내 */
  startDays: 365,   /* 제12조의2② — 허가일부터 1년 이내 착수 */
  finishDays: 20,   /* 제12조의2③ — 발굴이 끝난 날부터 20일 이내 완료신고 */
  reportDays: 730,  /* 제15조① — 발굴이 끝난 날부터 2년 이내 보고서 */
  stateDays: 30,    /* 제13조③ — 국가 발굴 결과 통보 30일 */
  ownDays: 90,      /* 제20조① — 공고 후 90일 이내 소유권 판정 */
  handDays: 20,     /* 제19조② — 경찰서장이 제출받은 날부터 20일 이내 국가유산청장 제출 */
};

export const AXES = [
  { key: "report", ko: "발견신고·중지", en: "Find & stop", max: 16 },
  { key: "permit", ko: "허가·통지 10일", en: "Permit & reply", max: 14 },
  { key: "start", ko: "착수·완료신고", en: "Start & finish", max: 14 },
  { key: "preserve", ko: "보존조치", en: "Preservation", max: 12 },
  { key: "record", ko: "보고서 2년", en: "Report in 2 years", max: 10 },
  { key: "relic", ko: "유물·귀속 90일", en: "Finds & title", max: 12 },
  { key: "agency", ko: "조사기관·기록", en: "Agency & record", max: 12 },
  { key: "keep", ko: "인골·보존기간", en: "Human remains", max: 10 },
];

export const STAGES = [
  { key: "report", ko: "신고", en: "Report" },
  { key: "permit", ko: "허가", en: "Permit" },
  { key: "start", ko: "착수", en: "Start" },
  { key: "preserve", ko: "보존", en: "Preserve" },
  { key: "record", ko: "보고서", en: "Report" },
  { key: "relic", ko: "유물", en: "Finds" },
  { key: "agency", ko: "기관", en: "Agency" },
  { key: "keep", ko: "기록", en: "Keep" },
];

const COLS = {
  no: ["사건번호", "관리번호", "조사번호", "접수번호", "case no", "site no", "no"],
  project: ["사업명", "공사명", "사업", "project", "works", "development"],
  developer: ["시행자", "사업시행자", "발주자", "developer", "client", "owner"],
  area: ["지역", "소재지", "시군구", "site", "location", "district"],
  type: ["유형", "조사유형", "사건유형", "type", "survey type", "kind"],
  found: ["발견일", "발견", "found", "found on", "discovery date"],
  reported: ["신고일", "신고", "reported on", "report date", "notified on"],
  reporter: ["신고자", "발견자", "신고인", "reporter", "finder", "notified by"],
  stop: ["공사중지일", "중지일", "공사중지", "stop", "work stopped", "suspended on"],
  alter: ["현상변경", "현상변경여부", "변경", "altered", "changed", "disturbed"],
  agency: ["조사기관", "조사단", "발굴기관", "agency", "institute", "excavator"],
  agencyReg: ["등록번호", "조사기관등록번호", "등록", "registration", "agency reg", "reg no"],
  apply: ["허가신청일", "신청일", "permit applied", "applied on", "application date"],
  permit: ["허가일", "발굴허가일", "permit", "permitted on", "permit date"],
  permitNotice: ["허가통지일", "통지일", "처리통지일", "permit notice", "reply on", "notified on permit"],
  committee: ["위원회심의일", "심의일", "위원회", "committee", "deliberation", "review date"],
  start: ["착수일", "조사착수일", "start", "started on", "commenced on"],
  startNotice: ["착수신고일", "착수신고", "start notice", "commencement notice"],
  finish: ["완료일", "조사완료일", "finish", "finished on", "completed on"],
  finishNotice: ["완료신고일", "완료신고", "finish notice", "completion notice"],
  preserve: ["보존조치일", "보존조치", "preserved on", "preservation date"],
  preserveHow: ["보존방법", "조치내용", "보존", "method", "preservation method", "what was done"],
  preserveReport: ["보존결과일", "보존결과", "결과제출일", "preservation report", "result submitted", "reported to"],
  reportDate: ["보고서제출일", "보고서", "조사보고서", "report submitted", "report filed", "report date"],
  extension: ["보고서연장", "연장", "연장기간", "extension", "extended by", "extension years"],
  relics: ["출토유물수", "유물수", "유물", "finds", "relics", "artefacts"],
  handover: ["유물인계일", "인계일", "유물인계", "handover", "transferred on"],
  ownNotice: ["소유권공고일", "공고일", "공고", "title notice", "public notice", "advertised on"],
  comp: ["보상금", "포상금", "보상", "reward", "compensation"],
  remains: ["인골신고일", "인골", "인골신고", "human remains", "remains", "remains notice"],
  record: ["기록작성", "기록", "기록화", "record", "recorded", "record created", "documented"],
  retention: ["보존기간", "보존연한", "retention", "retention period", "retention (yr)"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const YES_WORD = /(예|있음|완료|제출|작성|신고|y|yes|done|ok|submitted|recorded|filed)/i;
const NO_WORD = /(없음|미제출|미작성|미신고|누락|아니오|아니|no|not|missing|absent|incomplete)/i;

const TYPE_ALIASES = [
  { key: "긴급", rx: /(긴급|urgent|rescue|salvage)/i },
  { key: "발견신고", rx: /(발견\s*신고|유실|우연|chance|discovery|stray|find report|found report|report of find)/i },
  { key: "지표조사", rx: /(지표|surface|desk|preliminary)/i },
  { key: "발굴조사", rx: /(발굴|조사|excavat|survey|dig)/i },
  { key: "개발사업", rx: /(개발|공사|건설|development|construction|works)/i },
];

export function typeOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  for (const t of TYPE_ALIASES) if (t.rx.test(s)) return t.key;
  return null;
}

export function parseNumber(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).replace(/[,\s원년개월일점건]/g, "").replace(/[^0-9.\-]/g, "");
  if (s === "" || s === "-" || s === ".") return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/^(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})일?$/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})[-./](\d{1,2})$/);
  if (m) return Date.UTC(2026, +m[1] - 1, +m[2]);
  return null;
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}

export function daysBetween(a, b) {
  if (a === null || b === null || a === undefined || b === undefined) return null;
  return Math.round((b - a) / 86400000);
}

export function addYears(ms, years) {
  if (ms === null || ms === undefined) return null;
  const d = new Date(ms);
  const t = Date.UTC(d.getUTCFullYear() + years, d.getUTCMonth(), d.getUTCDate());
  return t;
}

export function hasText(raw) {
  const s = norm(raw);
  return s !== "" && !NONE.test(low(s));
}

const yes = (raw) => {
  const s = norm(raw);
  return hasText(s) && YES_WORD.test(s) && !NO_WORD.test(s);
};

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const cands = [["\t", (line.match(/\t/g) || []).length], [",", (line.match(/,/g) || []).length], [";", (line.match(/;/g) || []).length]];
  cands.sort((a, b) => b[1] - a[1]);
  return cands[0][1] > 0 ? cands[0][0] : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((c) => c.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.project === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const type = typeOf(row.typeRaw);
  const found = parseDate(row.foundRaw);
  const reported = parseDate(row.reportedRaw);
  const stop = parseDate(row.stopRaw);
  const apply = parseDate(row.applyRaw);
  const permit = parseDate(row.permitRaw);
  const notice = parseDate(row.permitNoticeRaw);
  const committee = parseDate(row.committeeRaw);
  const start = parseDate(row.startRaw);
  const startNotice = parseDate(row.startNoticeRaw);
  const finish = parseDate(row.finishRaw);
  const finishNotice = parseDate(row.finishNoticeRaw);
  const preserve = parseDate(row.preserveRaw);
  const preserveReport = parseDate(row.preserveReportRaw);
  const reportDate = parseDate(row.reportDateRaw);
  const relics = parseNumber(row.relicsRaw);
  const handover = parseDate(row.handoverRaw);
  const ownNotice = parseDate(row.ownNoticeRaw);
  const remains = parseDate(row.remainsRaw);
  const extension = parseNumber(row.extensionRaw);
  const retention = parseNumber(row.retentionRaw);

  const findGap = daysBetween(found, reported);
  const stopGap = daysBetween(found, stop);
  const noticeGap = daysBetween(apply, notice);
  const committeeGap = daysBetween(committee, notice);
  const startGap = daysBetween(permit, start);
  const finishGap = daysBetween(finish, finishNotice);
  const reportGap = daysBetween(finish, reportDate);
  const preserveGap = daysBetween(preserve, preserveReport);
  const titleGap = daysBetween(ownNotice, handover);

  const alterText = norm(row.alterRaw);
  const altered = hasText(alterText) && /^(예|변경|있음|yes|y|changed|altered|disturbed)$/i.test(low(alterText));
  const permitType = type === "발굴조사" || type === "긴급" || type === "지표조사";
  const findType = type !== "지표조사";
  const digType = type === "발굴조사" || type === "긴급";
  const remainsNeeded = /인골|미라|remains|skeleton/i.test(`${row.remainsRaw} ${row.noteRaw}`);
  const recordText = norm(row.recordRaw);
  const recordOk = hasText(recordText) && /(예|작성|완료|yes|done|recorded)/i.test(recordText) && !NO_WORD.test(recordText);
  const agencyOk = hasText(row.agencyRaw);
  const regOk = hasText(row.agencyRegRaw);
  const hasRemains = remains !== null;
  const reportDue = finish === null ? null : addYears(finish, 2 + (extension !== null ? Math.min(2, extension) : 0));
  const reportOverdue = finish !== null && reportDate === null && reportDue !== null && reportDue < TODAY;

  return {
    type, found, reported, stop, apply, permit, notice, committee, start, startNotice, finish, finishNotice,
    preserve, preserveReport, reportDate, relics, handover, ownNotice, remains, extension, retention,
    findGap, stopGap, noticeGap, committeeGap, startGap, finishGap, reportGap, preserveGap, titleGap,
    altered, permitType, findType, digType, remainsNeeded, recordOk, agencyOk, regOk, reportDue, reportOverdue,
    hasNo: hasText(row.noRaw),
    hasProject: hasText(row.projectRaw),
    hasReporter: hasText(row.reporterRaw),
    hasApply: apply !== null,
    hasPermit: permit !== null,
    hasNotice: notice !== null,
    hasCommittee: committee !== null,
    hasStart: start !== null,
    hasStartNotice: startNotice !== null,
    hasFinish: finish !== null,
    hasFinishNotice: finishNotice !== null,
    hasPreserve: preserve !== null,
    hasPreserveHow: hasText(row.preserveHowRaw),
    hasPreserveReport: preserveReport !== null,
    hasReport: reportDate !== null,
    hasRelics: relics !== null,
    hasHandover: handover !== null,
    hasOwnNotice: ownNotice !== null,
    hasRemains,
    hasRecord: hasText(recordText),
    hasRetention: retention !== null,
    reportMissing: reportDate === null,
    reportLate: reportGap !== null && reportDueGap(reportGap, extension),
    reportBefore: reportGap !== null && reportGap < 0,
    noticeMissing: notice === null,
    noticeLate: noticeGap !== null && committee === null && noticeGap > LIMITS.noticeDays,
    noticeLateCommittee: committeeGap !== null && committeeGap > LIMITS.committeeDays,
    noticeBeforeApply: notice !== null && apply !== null && notice < apply,
    permitBeforeApply: permit !== null && apply !== null && permit < apply,
    startMissing: start === null,
    startLate: startGap !== null && startGap > LIMITS.startDays,
    startBeforePermit: start !== null && permit !== null && start < permit,
    finishNoticeMissing: finish !== null && finishNotice === null,
    finishNoticeLate: finishGap !== null && finishGap > LIMITS.finishDays,
    preserveMissing: preserve === null,
    preserveReportMissing: preserve !== null && preserveReport === null,
    preserveReportBefore: preserveGap !== null && preserveGap < 0,
    relicMissing: relics === null,
    relicTransferMissing: relics !== null && relics > 0 && handover === null,
    titleLate: titleGap !== null && titleGap > LIMITS.ownDays,
    agencyMissing: permitType && !agencyOk,
    regMissing: permitType && !regOk,
    remainsMissing: remainsNeeded && !hasRemains,
    retentionMissing: retention === null,
    retentionZero: retention !== null && retention <= 0,
  };
}

function reportDueGap(gap, extension) {
  const years = 2 + (extension !== null ? Math.min(2, extension) : 0);
  return gap > years * 365 + 1;
}

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

const BLOCKING = ["report_missing", "altered", "notice_missing", "notice_late", "preserve_missing", "report_overdue", "relic_transfer_late"];

/* ── 판정 ─────────────────────────────────────────────── */
export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    const list = Array.isArray(row) ? row : row == null ? [] : [row];
    for (const v of list) if (!f.rows.includes(v)) f.rows.push(v);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r);
    const who = { sample: r.projectRaw || r.noRaw || `#${r.i}` };

    /* 1 — 발견신고·중지 */
    if (!c.hasNo) { flag("report", r.i); add("no_missing", "low", r.i, who); }
    if (!c.hasProject) { flag("report", r.i); add("project_missing", "med", r.i, who); }
    if (c.findType) {
      if (c.found === null) { flag("report", r.i); add("found_missing", "high", r.i, who); }
      if (c.reported === null) { flag("report", r.i); add("report_missing", "high", r.i, who); }
      else if (c.findGap !== null && c.findGap < 0) { flag("report", r.i); add("report_before", "high", r.i, who); }
      if (c.stop === null && c.digType) { flag("report", r.i); add("stop_missing", "med", r.i, who); }
      if (!c.hasReporter) { flag("report", r.i); add("reporter_missing", "med", r.i, who); }
      if (c.altered) { flag("report", r.i); add("altered", "high", r.i, who); }
    }

    /* 2 — 허가·통지 */
    if (c.permitType) {
      if (!c.hasApply) { flag("permit", r.i); add("apply_missing", "high", r.i, who); }
      if (!c.hasNotice) { flag("permit", r.i); add("notice_missing", "high", r.i, who); }
      else if (c.noticeLate) { flag("permit", r.i); add("notice_late", "high", r.i, { sample: who.sample, days: c.noticeGap }); }
      else if (c.noticeLateCommittee) { flag("permit", r.i); add("notice_late_committee", "med", r.i, { sample: who.sample, days: c.committeeGap }); }
      if (c.noticeBeforeApply) { flag("permit", r.i); add("notice_before_apply", "high", r.i, who); }
      if (c.permitBeforeApply) { flag("permit", r.i); add("permit_before_apply", "high", r.i, who); }
      if (!c.hasPermit) { flag("permit", r.i); add("permit_missing", "med", r.i, who); }
    }

    /* 3 — 착수·완료신고 */
    if (!c.digType) {
      /* 지표·발견신고 행은 착수·완료 신고 대상이 아니다 */
    } else if (c.startMissing) { flag("start", r.i); add("start_missing", "med", r.i, who); }
    else if (c.startLate) { flag("start", r.i); add("start_late", "high", r.i, { sample: who.sample, days: c.startGap }); }
    else if (c.startBeforePermit) { flag("start", r.i); add("start_before_permit", "high", r.i, who); }
    if (!c.hasStartNotice && c.hasStart) { flag("start", r.i); add("start_notice_missing", "low", r.i, who); }
    if (c.finishNoticeMissing) { flag("start", r.i); add("finish_notice_missing", "high", r.i, who); }
    else if (c.finishNoticeLate) { flag("start", r.i); add("finish_notice_late", "high", r.i, { sample: who.sample, days: c.finishGap }); }

    /* 4 — 보존조치 */
    if (!c.digType) {
      /* 보존조치 대상이 아닌 행 */
    } else if (c.preserveMissing) { flag("preserve", r.i); add("preserve_missing", "high", r.i, who); }
    else {
      if (!c.hasPreserveHow) { flag("preserve", r.i); add("preserve_how_missing", "med", r.i, who); }
      if (c.preserveReportMissing) { flag("preserve", r.i); add("preserve_report_missing", "high", r.i, who); }
      else if (c.preserveReportBefore) { flag("preserve", r.i); add("preserve_report_before", "high", r.i, who); }
    }

    /* 5 — 보고서 2년 */
    if (!c.digType) {
      /* 보고서 대상이 아닌 행 */
    } else if (c.reportOverdue) { flag("record", r.i); add("report_overdue", "high", r.i, { sample: who.sample, days: daysBetween(c.reportDue, TODAY) }); }
    else if (c.hasFinish) {
      if (c.reportMissing) { flag("record", r.i); add("report_open", "med", r.i, who); }
      else if (c.reportLate) { flag("record", r.i); add("report_late", "high", r.i, { sample: who.sample, days: c.reportGap }); }
      else if (c.reportBefore) { flag("record", r.i); add("report_before_finish", "med", r.i, who); }
    }

    /* 6 — 유물·귀속 */
    if (c.relicMissing) { flag("relic", r.i); add("relic_missing", "med", r.i, who); }
    if (c.relicTransferMissing) { flag("relic", r.i); add("relic_handover_missing", "high", r.i, { sample: who.sample, n: c.relics }); }
    if (c.titleLate) { flag("relic", r.i); add("relic_transfer_late", "high", r.i, { sample: who.sample, days: c.titleGap }); }

    /* 7 — 조사기관·기록 */
    if (c.agencyMissing) { flag("agency", r.i); add("agency_missing", "high", r.i, who); }
    if (c.regMissing) { flag("agency", r.i); add("agency_reg_missing", "med", r.i, who); }
    if (!c.hasRecord) { flag("agency", r.i); add("record_missing", "med", r.i, who); }
    else if (!c.recordOk) { flag("agency", r.i); add("record_weak", "low", r.i, { sample: who.sample, value: norm(r.recordRaw) }); }

    /* 8 — 인골·보존기간 */
    if (c.remainsMissing) { flag("keep", r.i); add("remains_missing", "high", r.i, who); }
    if (c.retentionMissing) { flag("keep", r.i); add("retention_missing", "low", r.i, who); }
    else if (c.retentionZero) { flag("keep", r.i); add("retention_zero", "med", r.i, { sample: who.sample, value: c.retention }); }
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasNo) lost += 1;
    if (!c.hasProject) lost += 2;
    if (c.findType) {
      if (c.found === null) lost += 4;
      if (c.reported === null) lost += 4;
      else if (c.findGap !== null && c.findGap < 0) lost += 4;
      if (c.stop === null && c.digType) lost += 2;
      if (!c.hasReporter) lost += 2;
      if (c.altered) lost += 4;
    }
    if (c.permitType) {
      if (!c.hasApply) lost += 4;
      if (!c.hasNotice) lost += 4;
      else if (c.noticeLate) lost += 4;
      else if (c.noticeLateCommittee) lost += 2;
      if (c.noticeBeforeApply) lost += 4;
      if (c.permitBeforeApply) lost += 4;
    }
    if (c.digType) {
      if (c.startMissing) lost += 3;
      else if (c.startLate) lost += 4;
      else if (c.startBeforePermit) lost += 4;
      if (!c.hasStartNotice && c.hasStart) lost += 1;
      if (c.finishNoticeMissing) lost += 4;
      else if (c.finishNoticeLate) lost += 4;
      if (c.preserveMissing) lost += 4;
      else {
        if (!c.hasPreserveHow) lost += 2;
        if (c.preserveReportMissing) lost += 4;
        else if (c.preserveReportBefore) lost += 4;
      }
      if (c.reportOverdue) lost += 4;
      else if (c.hasFinish) {
        if (c.reportMissing) lost += 2;
        else if (c.reportLate) lost += 4;
        else if (c.reportBefore) lost += 2;
      }
    }
    if (c.relicMissing) lost += 3;
    if (c.relicTransferMissing) lost += 4;
    if (c.titleLate) lost += 4;
    if (c.agencyMissing) lost += 4;
    if (c.regMissing) lost += 2;
    if (!c.hasRecord) lost += 2;
    else if (!c.recordOk) lost += 1;
    if (c.remainsMissing) lost += 4;
    if (c.retentionMissing) lost += 1;
    else if (c.retentionZero) lost += 2;

    const rowFlags = {};
    for (const a of AXES) rowFlags[a.key] = flags[a.key].has(r.i);
    rowScore.push({
      i: r.i,
      title: r.projectRaw || r.noRaw || `#${r.i}`,
      kind: c.type,
      score: Math.max(0, round1(100 - lost)),
      flags: rowFlags,
      cells: {
        no: r.noRaw,
        project: r.projectRaw,
        type: c.type,
        found: c.found,
        reported: c.reported,
        findGap: c.findGap,
        noticeGap: c.noticeGap,
        startGap: c.startGap,
        finishGap: c.finishGap,
        reportGap: c.reportGap,
        relics: c.relics,
        titleGap: c.titleGap,
        reportDate: c.reportDate,
        reportDue: c.reportDue,
        retention: c.retention,
      },
    });
  }

  const rank = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity] || b.rows.length - a.rows.length);
  const highCount = findings.filter((f) => f.severity === "high").length;
  const medCount = findings.filter((f) => f.severity === "med").length;
  const lowCount = findings.filter((f) => f.severity === "low").length;
  const kind = (k) => rowScore.filter((x) => x.kind === k).length;
  const worst = rowScore.slice().sort((x, y) => x.score - y.score)[0] || null;
  const stats = {
    rows: rows.length,
    dig: kind("발굴조사"),
    surface: kind("지표조사"),
    find: kind("발견신고"),
    urgent: kind("긴급"),
    dev: kind("개발사업"),
    noticeLate: rowScore.filter((x) => x.flags.permit).length,
    startLate: rowScore.filter((x) => x.flags.start).length,
    preserveMissing: rowScore.filter((x) => x.flags.preserve).length,
    reportOverdue: rowScore.filter((x) => x.flags.record).length,
    relicOpen: rowScore.filter((x) => x.cells.relics !== null && x.cells.relics > 0 && !x.flags.relic).length,
    retentionMissing: rowScore.filter((x) => x.cells.retention === null).length,
    axisRows: Object.fromEntries(AXES.map((a) => [a.key, flags[a.key].size])),
    findings: findings.length,
    highCount, medCount, lowCount,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    worst,
    worstRows: rowScore.filter((x) => x.score < 75).length,
  };
  const blocked = findings.some((f) => f.severity === "high" && BLOCKING.includes(f.code));
  return {
    ok: true,
    score,
    grade: gradeOf(score),
    band: bandOf(score, blocked),
    blocked,
    axes,
    findings,
    rows: rowScore,
    stats,
    ruleDate: RULE_DATE,
    version: VERSION,
  };
}

export function stageOf(row) {
  const c = classifyRow(row);
  const out = {};
  const stopOk = !c.digType || c.stop !== null;
  out.report = c.hasNo && c.hasProject && (!c.findType || (c.found !== null && c.reported !== null && !(c.findGap !== null && c.findGap < 0) && stopOk && c.hasReporter && !c.altered));
  out.permit = !c.permitType || (c.hasApply && c.hasNotice && !c.noticeLate && !c.noticeBeforeApply && !c.permitBeforeApply);
  out.start = !c.digType || (!c.startMissing && !c.startLate && !c.startBeforePermit && !c.finishNoticeMissing && !c.finishNoticeLate);
  out.preserve = !c.digType || (!c.preserveMissing && c.hasPreserveHow && c.hasPreserveReport && !c.preserveReportBefore);
  out.record = !c.digType || (!c.reportOverdue && (!c.hasFinish || (!c.reportLate && !c.reportBefore)));
  out.relic = !c.relicMissing && !c.relicTransferMissing && !c.titleLate;
  out.agency = !c.agencyMissing && !c.regMissing && c.recordOk;
  out.keep = !c.remainsMissing && !c.retentionMissing && !c.retentionZero;
  return out;
}

export function rowVerdict(row) {
  const st = stageOf(row);
  for (const a of AXES) if (!st[a.key]) return a.key;
  return "clear";
}

export function toCsv(result) {
  const head = ["행", "사건번호", "사업명", "유형", "발견→신고", "허가 신청→통지", "보고서 제출", "보고서 기한", "유물", "보존기간", "판정", "점수"];
  const lines = [head.join(",")];
  const q = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  for (const r of result && result.rows ? result.rows : []) {
    lines.push([
      r.i, r.cells.no, r.title, r.kind || "",
      r.cells.findGap === null ? "" : r.cells.findGap,
      r.cells.noticeGap === null ? "" : r.cells.noticeGap,
      r.cells.reportDate === null ? "" : fmtDate(r.cells.reportDate),
      r.cells.reportDue === null ? "" : fmtDate(r.cells.reportDue),
      r.cells.relics === null ? "" : r.cells.relics,
      r.cells.retention === null ? "" : r.cells.retention,
      r.flags ? Object.keys(r.flags).filter((k) => r.flags[k]).join(" ") : "", r.score,
    ].map(q).join(","));
  }
  return lines.join("\n") + "\n";
}
