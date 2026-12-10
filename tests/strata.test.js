/**
 * strata.test.js — 매장유산 대장 셈의 단위 테스트. node --test tests/
 */
import test from "node:test";
import assert from "node:assert/strict";

import {
  analyze,
  parseTable,
  parseDate,
  parseNumber,
  addYears,
  daysBetween,
  typeOf,
  classifyRow,
  stageOf,
  rowVerdict,
  gradeOf,
  bandOf,
  toCsv,
  LIMITS,
  AXES,
} from "../assets/strata.js";
import { sample, SAMPLE_META } from "../data/samples.js";

const head = "사건번호,사업명,시행자,지역,유형,발견일,신고일,신고자,공사중지일,현상변경,조사기관,등록번호,허가신청일,허가일,허가통지일,위원회심의일,착수일,착수신고일,완료일,완료신고일,보존조치일,보존방법,보존결과일,보고서제출일,보고서연장,출토유물수,유물인계일,소유권공고일,보상금,인골신고일,기록작성,보존기간,비고";
const row = (v) => [head, v.join(",")].join("\n");
const base = () => ["S-1", "시험 공사", "시행사", "성남시", "발굴조사", "2026-03-02", "2026-03-03", "김고고", "2026-03-03", "아니오", "한강문화유산연구원", "제25-0123호", "2026-03-10", "2026-03-18", "2026-03-24", "", "2026-04-10", "2026-04-09", "2026-09-10", "2026-09-18", "2026-09-25", "현지보존", "2026-10-02", "2027-09-10", "", "0", "", "", "", "", "예", "10", ""];

test("신호 여덟 개의 만점 합은 100", () => {
  assert.equal(AXES.length, 8);
  assert.equal(AXES.reduce((s, a) => s + a.max, 0), 100);
});

test("날짜·숫자·연 단위 더하기", () => {
  assert.equal(parseDate("2026-03-02"), Date.UTC(2026, 2, 2));
  assert.equal(parseDate("2026.3.2"), Date.UTC(2026, 2, 2));
  assert.equal(parseDate("없음"), null);
  assert.equal(parseNumber("37점"), 37);
  assert.equal(addYears(Date.UTC(2026, 0, 31), 2), Date.UTC(2028, 0, 31));
  assert.equal(daysBetween(Date.UTC(2026, 0, 1), Date.UTC(2026, 0, 21)), 20);
});

test("유형 해석 (KO/EN)", () => {
  assert.equal(typeOf("발굴조사"), "발굴조사");
  assert.equal(typeOf("Excavation"), "발굴조사");
  assert.equal(typeOf("긴급"), "긴급");
  assert.equal(typeOf("Urgent"), "긴급");
  assert.equal(typeOf("지표조사"), "지표조사");
  assert.equal(typeOf("Surface survey"), "지표조사");
  assert.equal(typeOf("발견신고"), "발견신고");
  assert.equal(typeOf("Find report"), "발견신고");
});

test("표본 파싱 — 10행 33열", () => {
  const table = parseTable(sample("bad", "ko"));
  assert.equal(table.ok, true);
  assert.equal(table.rows.length, 10);
  assert.equal(table.header.length, 33);
  assert.equal(SAMPLE_META.items, 10);
  assert.equal(SAMPLE_META.fields, 33);
});

test("어긋난 표본 — 74.6 C, 지적 21건", () => {
  const r = analyze(sample("bad", "ko"));
  assert.equal(r.ok, true);
  assert.equal(r.score, 74.6);
  assert.equal(r.grade, "C");
  assert.equal(r.band, "blocked");
  assert.equal(r.findings.length, 21);
  assert.equal(r.stats.highCount, 12);
  assert.equal(r.stats.medCount, 6);
  assert.equal(r.stats.lowCount, 3);
  assert.equal(r.stats.noticeLate, 3);
  assert.equal(r.stats.startLate, 3);
  assert.equal(r.stats.reportOverdue, 3);
  assert.equal(r.stats.preserveMissing, 2);
  assert.equal(r.stats.worst.score < 75, true);
});

test("영문 표본도 같은 수치", () => {
  const ko = analyze(sample("bad", "ko"));
  const en = analyze(sample("bad", "en"));
  assert.equal(en.score, ko.score);
  assert.equal(en.stats.findings, ko.stats.findings);
  assert.deepEqual(en.stats.axisRows, ko.stats.axisRows);
  assert.deepEqual(en.findings.map((f) => f.code), ko.findings.map((f) => f.code));
});

test("바로 선 표본 — 100.0 A+", () => {
  for (const lang of ["ko", "en"]) {
    const r = analyze(sample("clean", lang));
    assert.equal(r.score, 100);
    assert.equal(r.grade, "A+");
    assert.equal(r.band, "ready");
    assert.equal(r.findings.length, 0);
  }
});

test("허가 통지가 10일을 넘기면 지적", () => {
  const v = base();
  v[14] = "2026-03-25";
  const r = analyze(row(v));
  const f = r.findings.find((x) => x.code === "notice_late");
  assert.equal(!!f, true);
  assert.equal(LIMITS.noticeDays, 10);
});

test("위원회 심의 뒤에는 7일 기준", () => {
  const v = base();
  v[15] = "2026-03-20";
  v[14] = "2026-03-30";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "notice_late"), false);
  assert.equal(r.findings.some((f) => f.code === "notice_late_committee"), true);
});

test("허가일부터 1년이 지나 착수하면 지적", () => {
  const v = base();
  v[16] = "2027-05-01";
  v[18] = "2027-10-01";
  v[19] = "2027-10-10";
  v[23] = "2029-09-30";
  const r = analyze(row(v));
  const f = r.findings.find((x) => x.code === "start_late");
  assert.equal(!!f, true);
  assert.equal(LIMITS.startDays, 365);
});

test("완료신고가 20일을 넘으면 지적", () => {
  const v = base();
  v[19] = "2026-10-20";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "finish_notice_late"), true);
  assert.equal(LIMITS.finishDays, 20);
});

test("보존조치 결과가 없으면 지적", () => {
  const v = base();
  v[22] = "";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "preserve_report_missing"), true);
});

test("보고서가 2년을 넘으면 지적", () => {
  const v = base();
  v[23] = "2028-10-01";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "report_late"), true);
});

test("연장 1년이면 3년까지 보고서 허용", () => {
  const v = base();
  v[24] = "1";
  v[23] = "2028-10-01";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "report_late"), false);
});

test("보고서 기한이 지나고 제출이 없으면 기한 초과", () => {
  const v = base();
  v[18] = "2023-01-10";
  v[19] = "2023-01-20";
  v[20] = "2023-01-25";
  v[22] = "2023-02-01";
  v[23] = "";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "report_overdue"), true);
});

test("유물이 있는데 인계일이 없으면 지적", () => {
  const v = base();
  v[25] = "12";
  v[26] = "";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "relic_handover_missing"), true);
});

test("공고 뒤 90일을 넘긴 인계는 지적", () => {
  const v = base();
  v[25] = "4";
  v[27] = "2026-08-01";
  v[26] = "2026-11-15";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "relic_transfer_late"), true);
  assert.equal(LIMITS.ownDays, 90);
});

test("현상변경이 있으면 높음으로 지적", () => {
  const v = base();
  v[9] = "예";
  const r = analyze(row(v));
  const f = r.findings.find((x) => x.code === "altered");
  assert.equal(f.severity, "high");
});

test("지표조사 행은 발견일·공사중지 검사를 받지 않는다", () => {
  const v = base();
  v[4] = "지표조사";
  v[5] = "";
  v[6] = "";
  v[7] = "";
  v[8] = "";
  v[9] = "";
  v[16] = "";
  v[17] = "";
  v[18] = "";
  v[19] = "";
  v[20] = "";
  v[21] = "";
  v[22] = "";
  v[23] = "";
  const r = analyze(row(v));
  const codes = r.findings.map((f) => f.code);
  assert.equal(codes.includes("found_missing"), false);
  assert.equal(codes.includes("stop_missing"), false);
  assert.equal(codes.includes("preserve_missing"), false);
});

test("발견신고 행은 허가·착수 검사를 받지 않는다", () => {
  const v = base();
  v[4] = "발견신고";
  v[10] = "";
  v[11] = "";
  v[12] = "";
  v[13] = "";
  v[14] = "";
  v[16] = "";
  v[18] = "";
  v[19] = "";
  v[20] = "";
  v[21] = "";
  v[22] = "";
  v[23] = "";
  const r = analyze(row(v));
  const codes = r.findings.map((f) => f.code);
  assert.equal(codes.includes("apply_missing"), false);
  assert.equal(codes.includes("start_missing"), false);
});

test("조사기관이 없으면 지적", () => {
  const v = base();
  v[10] = "";
  v[11] = "";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "agency_missing"), true);
  assert.equal(r.findings.some((f) => f.code === "agency_reg_missing"), true);
});

test("인골을 적었는데 신고일이 없으면 지적", () => {
  const v = base();
  v[32] = "인골 출토";
  const r = analyze(row(v));
  assert.equal(r.findings.some((f) => f.code === "remains_missing"), true);
});

test("단계 판 — 바로 선 행은 여덟 단계 모두", () => {
  const table = parseTable(sample("clean", "ko"));
  assert.deepEqual(Object.values(stageOf(table.rows[0])), [true, true, true, true, true, true, true, true]);
  assert.equal(rowVerdict(table.rows[0]), "clear");
});

test("어긋난 행의 첫 단계 판정", () => {
  const table = parseTable(sample("bad", "ko"));
  assert.equal(rowVerdict(table.rows[0]), "permit");
});

test("등급·밴드 경계", () => {
  assert.equal(gradeOf(100), "A+");
  assert.equal(gradeOf(75), "B");
  assert.equal(gradeOf(60), "C");
  assert.equal(gradeOf(59), "D");
  assert.equal(bandOf(95), "ready");
  assert.equal(bandOf(95, true), "blocked");
});

test("CSV 내보내기 — 머리글과 행 수", () => {
  const r = analyze(sample("bad", "ko"));
  const lines = toCsv(r).trim().split("\n");
  assert.equal(lines.length, 11);
  assert.equal(lines[0].split(",").length, 12);
});

test("머리글이 없으면 header 오류", () => {
  assert.equal(analyze("가,나\n1,2").error, "header");
});

test("classifyRow — 지표조사 행의 성격", () => {
  const table = parseTable(sample("clean", "ko"));
  const c = classifyRow(table.rows[4]);
  assert.equal(c.type, "지표조사");
  assert.equal(c.findType, false);
  assert.equal(c.digType, false);
  assert.equal(c.permitType, true);
});
