/*!
 * app.js — Strata 화면. 셈은 strata.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, STAGES, fmtDate } from "./strata.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const pc = (n) => pl(n, "row", "rows");
const pn = (n) => pl(n, "finding", "findings");

let state = null;
let filter = "all";
let codeFilter = "all";

const KIND = {
  ko: { 발굴조사: "발굴조사", 긴급: "긴급", 지표조사: "지표조사", 발견신고: "발견신고", 개발사업: "개발사업" },
  en: { 발굴조사: "Excavation", 긴급: "Urgent", 지표조사: "Surface survey", 발견신고: "Find report", 개발사업: "Development" },
};
const kindLabel = (k) => (k ? (KIND[EN ? "en" : "ko"][k] || k) : "—");

const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};
const money = (v) => (v === null || v === undefined ? "—" : `${NF.format(v)}${EN ? "" : "원"}`);

const T = {
  ko: {
    ready: (s) => `대장 ${NF.format(s.stats.rows)}건 · 발굴 ${NF.format(s.stats.dig)} · 긴급 ${NF.format(s.stats.urgent)} · 통지 지연 ${NF.format(s.stats.noticeLate)} · 보고서 미제출 ${NF.format(s.stats.reportOverdue)} · 기준일 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 사건번호(또는 사업명) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 조사보고서 공개와 서고 정리입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `사건번호가 없는 행 ${NF.format(d.n)}건`, text: () => `번호가 없으면 신고 접수·허가·보존조치 기록을 서로 맞출 수 없습니다.` },
      project_missing: { title: (d) => `사업명이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 어느 공사의 매장유산인지 확인할 수 없습니다.` },
      found_missing: { title: (d) => `발견일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 발견일이 없으면 신고와 공사중지의 순서를 셀 수 없습니다.` },
      report_missing: { title: (d) => `신고일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 매장유산을 발견하면 현상 변경 없이 신고해야 합니다(법 제17조).` },
      report_before: { title: (d) => `신고일이 발견일보다 앞선 행 ${NF.format(d.n)}건`, text: () => `발견 전에 신고할 수는 없습니다. 두 날짜를 확인하세요.` },
      stop_missing: { title: (d) => `공사중지일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 공사 중 발견하면 즉시 공사를 중지해야 합니다(법 제5조②).` },
      reporter_missing: { title: (d) => `신고자가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 발견자·소유자·점유자·관리자 중 누가 신고했는지 남겨야 합니다(법 제17조).` },
      altered: { title: (d) => `현상변경이 있었던 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 현상변경은 3년 이하 징역이나 3천만원 이하 벌금에 닿는 자리입니다(법 제31조⑥).` },
      apply_missing: { title: (d) => `발굴허가 신청일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 발굴은 허가를 받아야 하고, 신청서는 지자체장과 국가유산청장에게 냅니다(법 제11조·제12조①).` },
      notice_missing: { title: (d) => `허가 통지가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신청을 받으면 10일 이내에 허가 여부나 지연 사유를 알려야 합니다(법 제12조②).` },
      notice_late: { title: (d) => `허가 통지가 10일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신청 뒤 ${NF.format(d.days)}일 만에 통지했습니다(법 제12조②).` },
      notice_late_committee: { title: (d) => `위원회 심의 뒤 7일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 심의를 마친 날부터 ${NF.format(d.days)}일 만에 통지했습니다(법 제12조②).` },
      notice_before_apply: { title: (d) => `통지일이 신청일보다 앞선 행 ${NF.format(d.n)}건`, text: () => `신청 전에 통지할 수는 없습니다.` },
      permit_before_apply: { title: (d) => `허가일이 신청일보다 앞선 행 ${NF.format(d.n)}건`, text: () => `신청 전에 허가할 수는 없습니다.` },
      permit_missing: { title: (d) => `허가일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 허가 없이 착수했는지 확인해야 합니다(법 제11조).` },
      start_missing: { title: (d) => `착수일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 착수일이 없으면 1년 기한과 완료신고를 셀 수 없습니다.` },
      start_late: { title: (d) => `허가 뒤 1년을 넘겨 착수한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 허가일부터 ${NF.format(d.days)}일입니다. 1년 안에 착수하지 않으면 허가를 취소할 수 있습니다(법 제12조의2②).` },
      start_before_permit: { title: (d) => `착수일이 허가일보다 앞선 행 ${NF.format(d.n)}건`, text: () => `허가 전에 착수할 수는 없습니다.` },
      start_notice_missing: { title: (d) => `착수신고서가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 착수할 때 착수신고서를 내야 합니다(법 제12조의2①).` },
      finish_notice_missing: { title: (d) => `완료신고서가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 발굴이 끝난 날부터 20일 이내에 완료신고서를 냅니다(법 제12조의2③).` },
      finish_notice_late: { title: (d) => `완료신고가 20일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 완료 뒤 ${NF.format(d.days)}일 만에 신고했습니다. 과태료 대상이 될 수 있습니다(법 제38조①).` },
      preserve_missing: { title: (d) => `보존조치 기록이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조사 뒤에는 현지보존·이전보존·기록보존 가운데 하나를 정해 조치합니다(법 제14조①).` },
      preserve_how_missing: { title: (d) => `보존 방법이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `현지보존·이전보존·기록보존 가운데 무엇을 했는지 적어야 합니다(법 제14조①).` },
      preserve_report_missing: { title: (d) => `보존조치 결과가 제출되지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조치 뒤 관할 지자체장과 국가유산청장에게 각각 결과를 냅니다(법 제14조③).` },
      preserve_report_before: { title: (d) => `보존 결과가 조치일보다 앞선 행 ${NF.format(d.n)}건`, text: () => `조치 전에 결과를 낼 수는 없습니다.` },
      report_overdue: { title: (d) => `보고서 제출 기한이 지난 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 기한을 ${NF.format(d.days)}일 넘겼습니다. 발굴이 끝난 날부터 2년 이내에 냅니다(법 제15조①).` },
      report_open: { title: (d) => `보고서가 아직 제출되지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 기한 전이면 열린 항목으로 두고, 2년(연장 시 4년) 안에 냅니다(법 제15조①②).` },
      report_late: { title: (d) => `보고서를 2년 뒤에 낸 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 완료 뒤 ${NF.format(d.days)}일 만에 냈습니다(법 제15조①).` },
      report_before_finish: { title: (d) => `보고서 제출일이 완료일보다 앞선 행 ${NF.format(d.n)}건`, text: () => `발굴이 끝나기 전에 보고서를 낼 수는 없습니다.` },
      relic_missing: { title: (d) => `출토유물 수가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 유물이 없으면 0으로 적어 주세요.` },
      relic_handover_missing: { title: (d) => `유물 인계 기록이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.n ? "" : ""}출토유물이 있는데 인계일이 없습니다. 보관·귀속 경위를 남겨야 합니다(법 제20조).` },
      relic_transfer_late: { title: (d) => `공고 뒤 90일을 넘겨 처리한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 소유권 공고 뒤 ${NF.format(d.days)}일입니다. 90일 안에 판정해야 합니다(법 제20조①).` },
      agency_missing: { title: (d) => `조사기관이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 발굴은 등록 조사기관이 해야 합니다(법 제24조).` },
      agency_reg_missing: { title: (d) => `조사기관 등록번호가 없는 행 ${NF.format(d.n)}건`, text: () => `등록번호가 있어야 등록·정지 상태를 확인할 수 있습니다(법 제24조·제25조).` },
      record_missing: { title: (d) => `기록 작성란이 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 확인된 매장유산은 기록을 작성·유지합니다(법 제28조).` },
      record_weak: { title: (d) => `기록 작성이 확인되지 않는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — “${d.value || "—"}”로 적혔습니다. 예·아니오로 남겨 주세요.` },
      remains_missing: { title: (d) => `인골 신고일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 인골·미라 등은 현상 변경 없이 지체 없이 신고합니다(법 제14조의2①).` },
      retention_missing: { title: (d) => `보존기간이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `조사 기록·보고서·보존조치 기록은 기관 기록관리기준표에 따라 보존합니다.` },
      retention_zero: { title: (d) => `보존기간이 0년인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)}년으로 적혔습니다. 조사 기록은 매장유산의 유일한 증거입니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 보고서 공개와 서고 정리입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      report: "발견일과 신고일을 먼저 적고, 공사 중 발견이면 중지일을 남깁니다. 현상변경은 없었는지 확인합니다(법 제5조②·제17조).",
      permit: "허가 신청일을 적고, 받은 날부터 10일(위원회 심의 뒤 7일) 안에 통지합니다(법 제12조②).",
      start: "허가일부터 1년 안에 착수하고 착수신고서를, 완료일부터 20일 안에 완료신고서를 냅니다(법 제12조의2).",
      preserve: "조사 뒤 현지·이전·기록보존 가운데 하나를 정해 조치하고, 결과를 지자체장과 국가유산청장에게 각각 냅니다(법 제14조③).",
      record: "발굴이 끝난 날부터 2년(연장 시 4년) 안에 조사보고서를 냅니다(법 제15조).",
      relic: "출토유물 수와 인계일을 적고, 소유권 공고 뒤 90일 안에 귀속을 정합니다(법 제20조).",
      agency: "등록 조사기관과 등록번호를 적고, 기록 작성란을 예로 남깁니다(법 제24조·제28조).",
      keep: "인골·미라가 나오면 지체 없이 신고하고, 보존기간을 채웁니다(법 제14조의2).",
    },
    report: (r) => [
      `매장유산 대장 ${NF.format(r.stats.rows)}건을 발견신고·중지, 허가·통지 10일, 착수·완료신고, 보존조치, 보고서 2년, 유물·귀속 90일, 조사기관·기록, 인골·보존기간의 여덟 신호에 견주었습니다(기준일 ${r.ruleDate}).`,
      `유형은 발굴조사 ${NF.format(r.stats.dig)}건·긴급 ${NF.format(r.stats.urgent)}건·지표조사 ${NF.format(r.stats.surface)}건·발견신고 ${NF.format(r.stats.find)}건입니다. 허가 통지가 늦은 행 ${NF.format(r.stats.noticeLate)}건, 착수·완료신고에 문제가 있는 행 ${NF.format(r.stats.startLate)}건, 보존조치 기록이 빠진 행 ${NF.format(r.stats.preserveMissing)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행당 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `보고서 기한이 지난 행 ${NF.format(r.stats.reportOverdue)}건, 유물 인계가 끝난 행 ${NF.format(r.stats.relicOpen)}건, 보존기간이 비어 있는 행 ${NF.format(r.stats.retentionMissing)}건입니다. 이 도구는 발견 즉시 중지(법 제5조②)·신고(제17조), 10일 통지(제12조②), 1년 착수·20일 완료신고(제12조의2), 보존조치 결과 제출(제14조③), 2년 보고서(제15조①), 90일 귀속(제20조①), 조사기관 등록(제24조), 기록 작성(제28조)을 기준으로 셉니다.`,
      `이 도구는 대장에 적힌 날짜와 표시만 셉니다. 발굴허가의 적법성이나 유물 귀속의 정당성을 판정하지 않으며, 허가 담당 공무원과 기관의 판단이 우선합니다. 이 페이지는 감사나 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}건`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)}건이 여덟 단계를 모두 채움`,
    dueNote: (n) => `${NF.format(n)}건 · 오늘 2026-12-10`,
    dueLegend: "발견→신고는 발견일에서 신고일까지의 날수(법은 “지체 없이”만 정하므로 기한으로 채점하지 않습니다), 신청→통지는 허가 신청일에서 통지일까지(10일 초과면 붉게), 완료→신고는 완료일에서 완료신고일까지(20일 초과면 붉게)입니다. 보고서 칸은 제출일과 기한(완료일+2년+연장)을, 유물 칸은 출토유물 수를 보여 줍니다.",
    dueEmpty: "대장을 읽지 못했습니다.",
    identNote: (n) => `${NF.format(n)}건`,
    identHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. “신고”는 신고자·현상변경·중지 문제, “허가”는 신청·통지·10일 문제, “착수”는 1년·20일 신고 문제, “보존”은 조치·결과 제출, “보고서”는 2년 기한, “유물”은 인계·90일 귀속, “기관”은 조사기관 등록·기록, “기록”은 인골·보존기간 문제입니다.` : "—"),
    band: {
      ready: "신고·허가·보존·보고서가 갖춰진 대장 — 남은 것은 보고서 공개",
      partial: "조사는 했지만 통지·보존 결과·보고서 기록이 얇은 대장",
      poor: "아직 대사할 수 없는 목록 — 신고일과 허가일부터 세우세요",
      blocked: "통지·보존조치가 빠졌거나 보고서 기한이 지난 대장 — 그 행부터 보세요",
    },
    verdict: { report: "신고", permit: "허가", start: "착수", preserve: "보존", record: "보고서", relic: "유물", agency: "기관", keep: "기록", clear: "정상" },
    countCell: (n) => NF.format(n),
    gapCell: (d) => (d === null || d === undefined ? "—" : EN ? `${NF.format(d)} d` : `${NF.format(d)}일`),
    reportCell: (row) => {
      if (row.cells.reportDate !== null) return EN ? "filed" : "제출";
      if (row.cells.reportDue === null) return "—";
      const late = row.cells.reportDue < Date.UTC(2026, 11, 10);
      return late ? (EN ? "overdue" : "기한 지남") : EN ? "open" : "기한 전";
    },
    relicCell: (row) => (row.cells.relics === null ? "—" : NF.format(row.cells.relics)),
    keepCell: (row) => (row.cells.retention === null ? "—" : `${NF.format(row.cells.retention)}${EN ? " yr" : "년"}`),
  },
  en: {
    ready: (s) => `${pc(s.stats.rows)} · ${NF.format(s.stats.dig)} excavations · ${NF.format(s.stats.urgent)} urgent · ${NF.format(s.stats.noticeLate)} late replies · ${NF.format(s.stats.reportOverdue)} overdue reports · reference ${s.ruleDate}`,
    empty: "Waiting for a register.",
    noDoc: "No register to judge.",
    badHeader: "No case number (or project) column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals full`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is publishing the report and tidying the store.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${NF.format(d.n)} rows without a case number`, text: () => `Without a number the report, the permit and the preservation records cannot be matched.` },
      project_missing: { title: (d) => `${NF.format(d.n)} rows without a project`, text: (d) => `“${d.sample || "—"}” — the works the heritage came from cannot be identified.` },
      found_missing: { title: (d) => `${NF.format(d.n)} rows without a find date`, text: (d) => `“${d.sample || "—"}” — without it the order of the report and the stop cannot be counted.` },
      report_missing: { title: (d) => `${NF.format(d.n)} rows without a report date`, text: (d) => `“${d.sample || "—"}” — a buried heritage find is reported without altering it (Act art. 17).` },
      report_before: { title: (d) => `${NF.format(d.n)} rows reported before the find`, text: () => `A find cannot be reported before it is made. Check both dates.` },
      stop_missing: { title: (d) => `${NF.format(d.n)} rows without a work stop`, text: (d) => `“${d.sample || "—"}” — works that uncover heritage stop at once (Act art. 5(2)).` },
      reporter_missing: { title: (d) => `${NF.format(d.n)} rows without a reporter`, text: (d) => `“${d.sample || "—"}” — record whether the finder, owner, possessor or manager reported (Act art. 17).` },
      altered: { title: (d) => `${NF.format(d.n)} rows where the site was altered`, text: (d) => `“${d.sample || "—"}” — altering the site carries up to three years or thirty million won (Act art. 31(6)).` },
      apply_missing: { title: (d) => `${NF.format(d.n)} rows without a permit application`, text: (d) => `“${d.sample || "—"}” — excavation needs a permit, filed with the district and the national heritage service (Act art. 11, 12(1)).` },
      notice_missing: { title: (d) => `${NF.format(d.n)} rows without a permit reply`, text: (d) => `“${d.sample || "—"}” — a reply is due within ten days of the application (Act art. 12(2)).` },
      notice_late: { title: (d) => `${NF.format(d.n)} permit replies after ten days`, text: (d) => `“${d.sample || "—"}” — replied ${NF.format(d.days)} days after the application (Act art. 12(2)).` },
      notice_late_committee: { title: (d) => `${NF.format(d.n)} replies more than seven days after the committee`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days after the deliberation (Act art. 12(2)).` },
      notice_before_apply: { title: (d) => `${NF.format(d.n)} replies dated before the application`, text: () => `An application cannot be answered before it is made.` },
      permit_before_apply: { title: (d) => `${NF.format(d.n)} permits dated before the application`, text: () => `A permit cannot precede its application.` },
      permit_missing: { title: (d) => `${NF.format(d.n)} rows without a permit date`, text: (d) => `“${d.sample || "—"}” — check whether work started without a permit (Act art. 11).` },
      start_missing: { title: (d) => `${NF.format(d.n)} rows without a start date`, text: (d) => `“${d.sample || "—"}” — without it neither the one-year limit nor the completion notice can be counted.` },
      start_late: { title: (d) => `${NF.format(d.n)} starts more than a year after the permit`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days. A permit may be revoked if work does not start within a year (Act art. 12-2(2)).` },
      start_before_permit: { title: (d) => `${NF.format(d.n)} starts before the permit`, text: () => `Work cannot start before the permit.` },
      start_notice_missing: { title: (d) => `${NF.format(d.n)} rows without a start notice`, text: (d) => `“${d.sample || "—"}” — a start notice is filed when work begins (Act art. 12-2(1)).` },
      finish_notice_missing: { title: (d) => `${NF.format(d.n)} rows without a completion notice`, text: (d) => `“${d.sample || "—"}” — a completion notice is filed within 20 days of the finish (Act art. 12-2(3)).` },
      finish_notice_late: { title: (d) => `${NF.format(d.n)} completion notices after 20 days`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days after the finish; a fine may follow (Act art. 38(1)).` },
      preserve_missing: { title: (d) => `${NF.format(d.n)} rows without a preservation measure`, text: (d) => `“${d.sample || "—"}” — after the dig one of on-site, moved or record preservation is chosen (Act art. 14(1)).` },
      preserve_how_missing: { title: (d) => `${NF.format(d.n)} rows without a preservation method`, text: () => `Record whether the site was kept, moved or recorded (Act art. 14(1)).` },
      preserve_report_missing: { title: (d) => `${NF.format(d.n)} rows without a preservation report`, text: (d) => `“${d.sample || "—"}” — the result goes to the district and the national heritage service (Act art. 14(3)).` },
      preserve_report_before: { title: (d) => `${NF.format(d.n)} preservation reports before the measure`, text: () => `A result cannot be reported before the measure.` },
      report_overdue: { title: (d) => `${NF.format(d.n)} excavation reports past their date`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days past the date. The report is due within two years of the finish (Act art. 15(1)).` },
      report_open: { title: (d) => `${NF.format(d.n)} reports still open`, text: (d) => `“${d.sample || "—"}” — still within the date, due within two years, four with an extension (Act art. 15(1)–(2)).` },
      report_late: { title: (d) => `${NF.format(d.n)} reports filed after two years`, text: (d) => `“${d.sample || "—"}” — filed ${NF.format(d.days)} days after the finish (Act art. 15(1)).` },
      report_before_finish: { title: (d) => `${NF.format(d.n)} reports dated before the finish`, text: () => `A report cannot precede the end of the dig.` },
      relic_missing: { title: (d) => `${NF.format(d.n)} rows without a finds count`, text: (d) => `“${d.sample || "—"}” — write 0 where nothing was found.` },
      relic_handover_missing: { title: (d) => `${NF.format(d.n)} rows with finds but no handover`, text: (d) => `“${d.sample || "—"}” — finds were recorded without a handover date. Record where they went (Act art. 20).` },
      relic_transfer_late: { title: (d) => `${NF.format(d.n)} title decisions after 90 days`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days after the notice; the owner is decided within 90 days (Act art. 20(1)).` },
      agency_missing: { title: (d) => `${NF.format(d.n)} rows without an agency`, text: (d) => `“${d.sample || "—"}” — excavation is done by a registered agency (Act art. 24).` },
      agency_reg_missing: { title: (d) => `${NF.format(d.n)} rows without a registration number`, text: () => `The number is how a suspension or cancellation is seen (Act art. 24, 25).` },
      record_missing: { title: (d) => `${NF.format(d.n)} rows with no record entry`, text: (d) => `“${d.sample || "—"}” — confirmed buried heritage is recorded and kept (Act art. 28).` },
      record_weak: { title: (d) => `${NF.format(d.n)} rows where a record is not confirmed`, text: (d) => `“${d.sample || "—"}” — recorded as “${d.value || "—"}”. Write yes or no.` },
      remains_missing: { title: (d) => `${NF.format(d.n)} rows without a human remains notice`, text: (d) => `“${d.sample || "—"}” — human remains and mummies are reported at once, without altering the site (Act art. 14-2(1)).` },
      retention_missing: { title: (d) => `${NF.format(d.n)} rows without a retention period`, text: () => `Dig records, reports and preservation records follow the institution's schedule.` },
      retention_zero: { title: (d) => `${NF.format(d.n)} rows with zero retention`, text: (d) => `“${d.sample || "—"}” — recorded as ${NF.format(d.value)} years; the dig record is the only evidence.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points were lost. What remains is publishing the report and tidying the store.",
    fixNote: (n) => `${pn(n)} to check`,
    next: {
      report: "Record the find and report dates first, and the stop date where works uncovered it. Check the site was not altered (Act art. 5(2), 17).",
      permit: "Record the application date and reply within ten days, or seven after the committee (Act art. 12(2)).",
      start: "Start within a year of the permit with a start notice, and file the completion notice within 20 days (Act art. 12-2).",
      preserve: "Choose on-site, moved or record preservation and send the result to the district and the heritage service (Act art. 14(3)).",
      record: "File the excavation report within two years of the finish, four with an extension (Act art. 15).",
      relic: "Record the finds and their handover, and decide ownership within 90 days of the notice (Act art. 20).",
      agency: "Record the registered agency and its number, and mark the record column yes (Act art. 24, 28).",
      keep: "Report human remains at once and fill the retention period (Act art. 14-2).",
    },
    report: (r) => [
      `${pc(r.stats.rows)} were set against eight signals — find and stop, permit and reply, start and completion, preservation, the two-year report, finds and title, agency and record, human remains and retention (reference ${r.ruleDate}).`,
      `By type: ${NF.format(r.stats.dig)} excavations, ${NF.format(r.stats.urgent)} urgent, ${NF.format(r.stats.surface)} surface surveys and ${NF.format(r.stats.find)} find reports. ${NF.format(r.stats.noticeLate)} rows have a late permit reply, ${NF.format(r.stats.startLate)} a start or completion problem and ${NF.format(r.stats.preserveMissing)} a missing preservation record.`,
      `${NF.format(r.stats.findings)} findings (high ${NF.format(r.stats.highCount)}, medium ${NF.format(r.stats.medCount)}, low ${NF.format(r.stats.lowCount)}). The average row scores ${d1(r.stats.avgRow)}; the lowest is ${r.stats.worst ? `row ${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}. The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `${NF.format(r.stats.reportOverdue)} reports are past their date, ${NF.format(r.stats.relicOpen)} rows have finds handed over and ${NF.format(r.stats.retentionMissing)} leave retention blank. The tool counts the immediate stop (Act art. 5(2)) and report (art. 17), the ten-day reply (art. 12(2)), the one-year start and 20-day completion notice (art. 12-2), the preservation report (art. 14(3)), the two-year report (art. 15(1)), the 90-day title decision (art. 20(1)), agency registration (art. 24) and the record (art. 28).`,
      `The tool only counts the dates and marks written in the register. It does not judge whether a permit was lawful or a title decision justified; the permitting officer and the institution decide. This page is not an audit or an evaluation.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Please select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `${NF.format(n)} rows read.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)} complete all eight stages`,
    dueNote: (n) => `${NF.format(n)} rows · today 2026-12-10`,
    dueLegend: "Find→report is the days from the find to the report (the Act says “without delay”, so it is not scored as a deadline); application→reply the days to the permit reply (red past ten); finish→notice the days to the completion notice (red past twenty). The report cell shows the filing and the date due (finish + two years + extension), the finds cell the number of finds.",
    dueEmpty: "No rows could be read.",
    identNote: (n) => `${NF.format(n)} rows`,
    identHint: (n) => (n ? `Showing ${NF.format(n)}. “Report” covers reporter, alteration and stop, “Permit” the application, reply and ten days, “Start” the one year and 20-day notice, “Preserve” the measure and its report, “Report” the two-year date, “Finds” the handover and 90 days, “Agency” the registration and record, “Keep” human remains and retention.` : "—"),
    band: {
      ready: "A register with report, permit, preservation and report in place — what remains is publishing.",
      partial: "The digs were done, but the replies, preservation reports and report entries are thin.",
      poor: "Not yet a register to reconcile — start from the find and permit dates.",
      blocked: "A missing reply or preservation, or an overdue report — look at that row first.",
    },
    verdict: { report: "Report", permit: "Permit", start: "Start", preserve: "Preserve", record: "Report", relic: "Finds", agency: "Agency", keep: "Keep", clear: "Clear" },
    countCell: (n) => NF.format(n),
    gapCell: (d) => (d === null || d === undefined ? "—" : `${NF.format(d)} d`),
    reportCell: (row) => {
      if (row.cells.reportDate !== null) return "filed";
      if (row.cells.reportDue === null) return "—";
      const late = row.cells.reportDue < Date.UTC(2026, 11, 10);
      return late ? "overdue" : "open";
    },
    relicCell: (row) => (row.cells.relics === null ? "—" : NF.format(row.cells.relics)),
    keepCell: (row) => (row.cells.retention === null ? "—" : `${NF.format(row.cells.retention)} yr`),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  state = null;
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#score-note").textContent = "—";
  $("#axes-note").textContent = "—";
  $("#gate").textContent = "—";
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#axis-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#row-chart").innerHTML = "";
  $("#due-table tbody").innerHTML = "";
  $("#stage-grid").innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  for (const id of ["#k-rows", "#k-late", "#k-fee", "#k-open", "#k-keep"]) $(id).textContent = "—";
  $("#map-note").textContent = "—";
  $("#due-note").textContent = "—";
  $("#stage-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#fix-note").textContent = "—";
  $("#input-status").textContent = t.empty;
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) { renderEmpty(); return; }
  const r = analyze(text);
  if (!r.ok) {
    renderEmpty();
    $("#input-status").textContent = r.error === "header" ? t.badHeader : r.error === "empty" ? t.emptyTable : t.noDoc;
    return;
  }
  state = r;
  render();
}

function render() {
  const r = state;
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderDue(r);
  renderStages(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rows) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title} — ${row.score}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-late").textContent = t.countCell(r.stats.noticeLate);
  $("#k-fee").textContent = t.countCell(r.stats.startLate);
  $("#k-open").textContent = t.countCell(r.stats.reportOverdue);
  $("#k-keep").textContent = t.countCell(r.stats.retentionMissing);
}

function renderDue(r) {
  const tb = $("#due-table tbody");
  tb.innerHTML = "";
  $("#due-note").textContent = r.rows.length ? t.dueNote(r.rows.length) : t.dueEmpty;
  $("#due-legend").textContent = t.dueLegend;
  for (const row of r.rows) {
    const tr = document.createElement("tr");
    const off = row.flags.report || row.flags.permit || row.flags.start || row.flags.record || row.flags.relic;
    if (off) tr.dataset.k = "over";
    const cells = [
      [clip(row.title, 26), ""],
      [kindLabel(row.kind), row.flags.report ? "over" : ""],
      [t.gapCell(row.cells.findGap), row.flags.report ? "over" : ""],
      [t.gapCell(row.cells.noticeGap), row.flags.permit ? "over" : ""],
      [t.gapCell(row.cells.finishGap), row.flags.start ? "over" : ""],
      [t.reportCell(row), row.flags.record ? "over" : ""],
      [t.relicCell(row), row.flags.relic ? "over" : ""],
      [t.keepCell(row), row.flags.keep ? "over" : ""],
    ];
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls === "over") td.dataset.k = "over";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function verdictOf(row) {
  for (const a of AXES) if (row.flags[a.key]) return a.key;
  return "clear";
}

function renderStages(r) {
  const box = $("#stage-grid");
  box.innerHTML = "";

  const head = document.createElement("div");
  head.className = "qhead";
  const h0 = document.createElement("span");
  h0.textContent = EN ? "Applicant" : "신청인";
  head.appendChild(h0);
  for (const st of STAGES) {
    const s = document.createElement("span");
    s.textContent = EN ? st.en : st.ko;
    head.appendChild(s);
  }
  const hVal = document.createElement("span");
  hVal.textContent = EN ? "Verdict" : "판정";
  head.appendChild(hVal);
  box.appendChild(head);

  let full = 0;
  for (const row of r.rows) {
    const filled = AXES.filter((a) => !row.flags[a.key]).length;
    if (filled === 8) full++;
    const verdict = verdictOf(row);
    const el = document.createElement("div");
    el.className = "qrow";
    el.dataset.k = filled === 8 ? "ok" : "short";
    el.title = `${row.title} — ${t.verdict[verdict] || verdict}`;
    const name = document.createElement("span");
    name.className = "qrow__name";
    name.textContent = clip(row.title, 18);
    el.appendChild(name);
    for (const stage of STAGES) {
      const cell = document.createElement("span");
      cell.className = "cell";
      const bad = row.flags[stage.key];
      cell.dataset.k = bad ? "late" : "stage";
      cell.dataset.on = bad ? "0" : "1";
      cell.style.margin = "0 auto";
      el.appendChild(cell);
    }
    const val = document.createElement("span");
    val.className = "qrow__val";
    val.textContent = t.verdict[verdict] || verdict;
    el.appendChild(val);
    box.appendChild(el);
  }
  $("#stage-note").textContent = t.stageNote(full);
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : row.flags[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = EN ? "No row matches this filter." : "조건에 맞는 행이 없습니다.";
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = verdictOf(row);
    const cells = [
      [clip(row.title, 26), ""],
      [kindLabel(row.kind), row.flags.report ? "bad" : ""],
      [t.gapCell(row.cells.findGap), row.flags.report ? "bad" : ""],
      [t.gapCell(row.cells.noticeGap), row.flags.permit ? "bad" : ""],
      [t.reportCell(row), row.flags.record ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#scorecard").scrollIntoView({ behavior: "smooth", block: "start" });
}

function findingsJson(r) {
  return JSON.stringify({
    tool: "strata",
    version: r.version,
    ruleDate: r.ruleDate,
    score: r.score,
    grade: r.grade,
    band: r.band,
    axes: r.axes,
    stats: r.stats,
    findings: r.findings,
    rows: r.rows,
  }, null, 2);
}

function findingsMd(r) {
  const lines = [
    EN ? `# Buried heritage register report — ${r.score.toFixed(1)} ${r.grade}` : `# 매장유산 대장 판정 — ${r.score.toFixed(1)} ${r.grade}`,
    "",
    ...t.report(r).map((l, i) => `${i + 1}. ${l}`),
    "",
    EN ? "## Findings" : "## 지적",
    "",
    ...r.findings.map((f) => {
      const { title, text } = findingText(f);
      return `- **${t.sev[f.severity]}** ${title} — ${text}`;
    }),
    "",
    EN ? "## Per row" : "## 행별",
    "",
    `| ${EN ? "No." : "행"} | ${EN ? "Applicant" : "신청인"} | ${EN ? "Type" : "구분"} | ${EN ? "Score" : "점수"} |`,
    "|---|---|---|---|",
    ...r.rows.map((row) => `| ${row.i} | ${row.title} | ${kindLabel(row.kind)} | ${d1(row.score)} |`),
  ];
  return lines.join("\n") + "\n";
}

function wire() {
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    renderEmpty();
  });
  $("#run-btn").addEventListener("click", run);
  $("#doc-text").addEventListener("input", () => {
    clearTimeout(wire._t);
    wire._t = setTimeout(run, 350);
  });
  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { $("#input-status").textContent = t.fileBig; return; }
    try {
      $("#doc-text").value = await file.text();
      run();
      $("#input-status").textContent = t.fileOk(state ? state.stats.rows : 0);
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });
  for (const b of $$("#sample-bad, #sample-bad-2")) b.addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  for (const b of $$(".seg")) {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      for (const x of $$(".seg")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state) renderFindings(state);
    });
  }
  for (const b of $$(".seg2")) {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      for (const x of $$(".seg2")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state) renderIdentTable(state);
    });
  }
  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => { if (state) { download("strata-report.txt", reportText(), "text/plain;charset=utf-8"); $("#report-status").textContent = t.savedTxt; } });
  $("#export-json").addEventListener("click", () => { if (state) { download("strata-report.json", findingsJson(state), "application/json;charset=utf-8"); $("#report-status").textContent = t.savedJson; } });
  $("#export-md").addEventListener("click", () => { if (state) { download("strata-report.md", findingsMd(state), "text/markdown;charset=utf-8"); $("#report-status").textContent = t.savedMd; } });
  $("#export-csv").addEventListener("click", () => { if (state) { download("strata-rows.csv", toCsv(state), "text/csv;charset=utf-8"); $("#report-status").textContent = t.savedCsv; } });
  $("#print-report").addEventListener("click", () => window.print());
  useSample("bad", false);
}

wire();
