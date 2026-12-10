/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
    "매장유산 대장 넣기로 바로 가기": "Skip to the buried heritage register",
    "매장유산 조사·보존 대장": "Buried heritage survey and preservation register",
    "조사 대장": "Register",
    "판정": "Verdict",
    "행별": "By row",
    "할 일": "To do",
    "보고서": "Report",
    "기준": "Rules",
    "멈추는 데는 날짜가 없고,": "Stopping has no date,",
    "답하는 데는 열흘이 있다": "answering has ten days",
    "매장유산은 땅을 연 순간보다 그 뒤의 신고와 통지에서 어긋납니다. 공사 중 발견하면 즉시 공사를 멈추고 현상은 그대로 둔 채 신고하고, 신청을 받은 날부터 10일(국가유산위원회 심의 뒤 7일) 안에 허가 여부를 알리고, 허가일부터 1년 안에 착수해 완료일부터 20일 안에 완료신고서를 내고, 조사 뒤에는 현지·이전·기록보존 가운데 하나를 정해 결과를 지자체장과 국가유산청장에게 각각 내고, 완료일부터 2년 안에 조사보고서를 내고, 소유권 공고 뒤 90일 안에 귀속을 정합니다 — 어느 하나가 비면 조사는 있었어도 기록은 없습니다. 이 도구는 기관의 조사 대장 한 장을 여덟 신호에 견주어, 통지가 늦은 허가, 1년을 넘긴 착수, 보존조치가 빠진 사업, 기한이 지난 보고서를 행 번호로 먼저 짚습니다. 대장은 저장되지도 전송되지도 않습니다.": "Buried heritage slips in the report and the reply after the ground is opened rather than in the opening itself. Works that uncover heritage stop at once and the find is reported without altering the site, the permit is answered within ten days of the application, seven after the national heritage committee, work starts within a year of the permit and the completion notice is filed within twenty days of the finish, one of on-site, moved or record preservation is chosen and its result sent to the district and the heritage service, the excavation report is filed within two years of the finish and ownership is decided within ninety days of the notice — leave one out and the dig happened without a record. This tool sets one register against eight signals and points, row by row, to the late permit reply, the start past a year, the works without a preservation measure and the report past its date. The register is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 조사 대장 넣기": "Check my own register",
    "판정 기준": "How it judges",
    "표본 행": "sample rows",
    "판정 신호": "signals",
    "대장 항목": "register fields",
    "전송": "network",
    "표본 · 가상 조사 대장 10건": "Sample · 10 fictional cases",
    "10행 · 33열": "10 rows · 33 columns",
    "지적 21건": "21 findings",
    "신고 3": "Report 3",
    "허가 2": "Permit 2",
    "착수 3": "Start 3",
    "보고서 1": "Report 1",
    "기록 1": "Keep 1",
    "사업": "Project",
    "어긋난 자리": "Where it slips",
    "금광 공장 신축": "Geumgwang factory",
    "신고": "Report",
    "허가 통지·보존조치 없음": "No permit reply or preservation",
    "성남대로 확장": "Seongnam-daero widening",
    "신고자 없이 현상변경": "Site altered with no reporter",
    "서현 도로 공사": "Seohyeon road works",
    "완료 뒤 3년 만에 제출": "Filed three years after the finish",
    "통지 지연 3건": "3 late replies",
    "보고서 미제출 3건": "3 reports not filed",
    "유물 인계 3건": "3 finds handed over",
    "01 — 조사 대장": "01 — Register",
    "조사 한 건에 한 줄이면 됩니다": "One line per case is enough",
    "머리글 한 줄과 조사 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 유형은 발굴조사·긴급·지표조사·발견신고 가운데 하나로 적어 주세요. 발견일·신고일·공사중지일은 사건이 생긴 순서대로, 허가신청일·허가일·허가통지일은 심사 순서대로 들어갑니다. 완료일은 발굴이 끝난 날, 완료신고일은 완료신고서를 낸 날입니다. 보고서연장은 연장받은 년수(0~2)이고, 출토유물수에 0을 적으면 유물이 없다는 뜻입니다. 판정 기준일은 2026-12-10입니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per case. Commas and tabs are both read, and a table pasted from a spreadsheet works. Write the type as excavation, urgent, surface survey or find report. Find, report and stop dates go in the order the events happened; application, permit and reply dates in the order of the review. The finish date is the day the dig ended and the completion notice date the day it was filed. The extension is the years granted (0 to 2), and a finds count of 0 means nothing was found. The reference date is 2026-12-10. The register is read only inside the browser.",
    "매장유산 발견신고·보존조치 대장": "Buried heritage find and preservation register",
    "대장 파일 고르기": "Choose a register file",
    "표본 — 어긋난 대장": "Sample — a register that slips",
    "표본 — 바로 선 대장": "Sample — a register in order",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 사건번호, 사업명, 시행자, 지역, 유형, 발견일, 신고일, 신고자, 공사중지일, 현상변경, 조사기관, 등록번호, 허가신청일, 허가일, 허가통지일, 위원회심의일, 착수일, 착수신고일, 완료일, 완료신고일, 보존조치일, 보존방법, 보존결과일, 보고서제출일, 보고서연장, 출토유물수, 유물인계일, 소유권공고일, 보상금, 인골신고일, 기록작성, 보존기간, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — case no, project, developer, district, type, found on, reported on, reporter, work stopped, altered, agency, registration, permit applied, permitted on, permit notice, committee, started on, start notice, finished on, finish notice, preserved on, method, preservation report, report submitted, extension, finds, handover, title notice, reward, remains notice, record, retention, note. Slightly different column names are recognised, and missing columns are skipped.",
    "02 — 판정": "02 — Verdict",
    "이 대장은 조사한 사실을 증명하는가": "Does this register prove what was dug",
    "여덟 신호는 각각 다른 자리를 봅니다. 발견신고·중지는 발견일과 신고일의 순서, 공사중지, 현상변경 여부를, 허가·통지는 신청과 통지가 10일(심의 뒤 7일) 안인지, 착수·완료신고는 허가일부터 1년 안 착수와 완료일부터 20일 안 신고를, 보존조치는 방법과 결과 제출을, 보고서 2년은 완료일부터 2년(연장 시 4년) 안 제출을, 유물·귀속은 출토유물 수와 인계·90일 판정을, 조사기관·기록은 등록 조사기관과 기록 작성을, 인골·보존기간은 중요출토자료 신고와 보존기간을 봅니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks somewhere else. Find and stop: the order of the find and the report, the work stop and whether the site was altered. Permit and reply: the application and a reply within ten days, seven after the committee. Start and completion: work within a year of the permit and a completion notice within twenty days. Preservation: the measure and its report. The two-year report: filed within two years of the finish, four with an extension. Finds and title: the count, the handover and the ninety-day decision. Agency and record: a registered agency and a record entry. Human remains and retention: the notice and the retention period. Each signal loses points in proportion to the rows it catches.",
    "대장 점수": "Register score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What it found",
    "전체": "All",
    "03 — 행별": "03 — By row",
    "어느 사업부터 확인할까": "Which case to look at first",
    "막대 하나가 조사 한 건이고, 길이는 그 행에 신고·허가·착수·보존·보고서·유물·기관·기록이 얼마나 붙었는지입니다. 그 아래 표가 이 도구의 중심입니다 — 발견일에서 신고일까지 며칠이었는지, 허가 신청에서 통지까지 며칠이었는지, 완료에서 완료신고까지 며칠이었는지, 보고서가 제출됐는지 기한 전인지, 출토유물이 몇 점인지 나란히 놓고 확인이 필요한 칸을 붉게 표시합니다. 마지막 단계 판은 행마다 여덟 단계를 놓고 대장에 기록이 있는 단계를 채웁니다.": "One bar is one case, and its length is how much of report, permit, start, preservation, report, finds, agency and record the row carries. The table below is the centre of the tool: days from the find to the report, days from the application to the reply, days from the finish to the completion notice, whether the report is filed, still open or past its date, and how many finds there were, side by side, with the cells to check in red. The last panel lays out eight stages per row and fills the stages the register records.",
    "행별 완성도": "Completeness by row",
    "90점 이상": "90 and above",
    "75–90점": "75–90",
    "75점 미만": "below 75",
    "행": "Rows",
    "통지 10일 초과": "Replies past ten days",
    "착수·완료 문제": "Start or completion problems",
    "보고서 기한 지남": "Reports past their date",
    "보존기간 없음": "No retention",
    "행별 신고·허가·완료·보고서·유물": "Report, permit, completion, report and finds by row",
    "유형": "Type",
    "발견→신고": "Find→report",
    "신청→통지": "Application→reply",
    "완료→신고": "Finish→notice",
    "유물": "Finds",
    "보존": "Keep",
    "단계 판 — 신고에서 기록까지": "Stage panel — find to record",
    "기록 있음": "Recorded",
    "기록 없음": "Not recorded",
    "어긋남·기한 지남": "Off or past its date",
    "사업·유형·신고·허가·판정": "Project, type, report, permit and verdict",
    "허가": "Permit",
    "착수": "Start",
    "기관": "Agency",
    "기록": "Records",
    "04 — 할 일": "04 — To do",
    "이번 주에 볼 세 가지": "Three things to look at this week",
    "점수를 가장 많이 잃은 신호부터 정합니다. 통지가 늦었다면 신청 접수일과 심의일을 다시 확인해 다음 신청부터 10일(심의 뒤 7일) 안에 답합니다. 1년을 넘겨 착수했다면 허가 취소 사유가 되는지 검토하고 연장 허가를 남깁니다. 보존조치가 비었다면 현지·이전·기록보존 가운데 무엇을 했는지 정해 결과를 지자체장과 국가유산청장에게 각각 냅니다. 보고서 기한이 지났다면 연장 사유와 제출 계획을 함께 남기고, 유물이 있는데 인계일이 없다면 보관처와 인계 경위를 확인합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. If a reply was late, check the receipt and the deliberation date and answer within ten days, seven after the committee, from the next application. If work started after a year, consider whether the permit should be revoked and record any extension. If a preservation measure is missing, decide whether the site was kept, moved or recorded and send the result to the district and the heritage service. If a report is past its date, record the reason for any extension and when it will be filed; if finds have no handover date, find where they went. After the fix, put the same register back in and record how the score and the count of findings moved.",
    "확인 목록": "Check list",
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Numbers with their conditions",
    "몇 건 가운데 몇 건인지, 어떤 기한과 기준일로 셈했는지를 함께 적습니다. 이 보고서는 허가의 적법성이나 유물 귀속의 정당성을 새로 판단하지 않고, 다음 조사 전에 다시 볼 자리를 정리할 뿐입니다.": "Record how many out of how many, and under which deadline and reference date. This report does not judge whether a permit was lawful or a title decision justified; it only sets out where to look again before the next dig.",
    "문장 복사": "Copy the text",
    "Markdown 저장": "Save Markdown",
    "TXT 저장": "Save TXT",
    "JSON 저장": "Save JSON",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What it counts, and what it does not",
    "발견하면 멈추고, 신고는 지체 없이": "A find stops the works and is reported without delay",
    "공사 중 매장유산을 발견한 사업시행자는 즉시 공사를 중지해야 하고(「매장유산 보호 및 조사에 관한 법률」 제5조제2항), 발견자는 현상을 변경하지 않고 대통령령으로 정하는 바에 따라 국가유산청장에게 신고해야 합니다(제17조). 신고 없이 은닉·처분하거나 현상을 변경하면 3년 이하 징역 또는 3천만원 이하 벌금(제31조제6항), 공사를 중지하지 않으면 2년 이하 징역 또는 2천만원 이하 벌금입니다(제31조제8항). 법은 신고에 “지체 없이”라고만 정하고 날수를 두지 않으므로, 이 도구는 신고일이 있는지와 발견일보다 앞서지 않는지만 보고 날수로 채점하지 않습니다.": "A developer who uncovers buried heritage during works must stop them at once (Buried Heritage Protection and Investigation Act art. 5(2)), and the finder reports it without altering the site (art. 17). Concealing or disposing of it, or altering the site, carries up to three years or thirty million won (art. 31(6)); not stopping the works carries up to two years or twenty million won (art. 31(8)). The Act says “without delay” and sets no number of days, so this tool reads whether a report exists and does not precede the find, and does not score the number of days.",
    "허가는 10일 안에 답하고, 1년 안에 착수": "The permit is answered in ten days and started within a year",
    "발굴허가 신청서는 관할 지방자치단체장과 국가유산청장에게 제출하고(법 제12조제1항), 신청을 받은 날부터 10일 이내에 허가 여부와 처리 지연 사유를 통지하며, 국가유산위원회 심의를 거치는 경우에는 심의를 마친 날부터 7일 이내에 통지합니다(제12조제2항). 허가를 받으면 허가일부터 1년 이내에 착수해야 하고(1년 범위에서 연장 가능, 제12조의2제2항), 착수할 때 착수신고서를(제1항), 발굴이 끝난 날부터 20일 이내에 완료신고서를 냅니다(제3항). 착수·완료 신고서를 내지 않으면 500만원 이하 과태료입니다(제38조제1항).": "An excavation permit application goes to the district governor and the national heritage service (Act art. 12(1)); a reply on whether it is granted, or why it is delayed, is given within ten days of the application, and within seven days of a committee deliberation where one is held (art. 12(2)). Work must start within a year of the permit, extendable by up to a year (art. 12-2(2)), with a start notice when it begins (art. 12-2(1)) and a completion notice within twenty days of the finish (art. 12-2(3)). A missing start or completion notice carries a fine of up to five million won (art. 38(1)).",
    "보존조치 결과, 2년 보고서, 90일 귀속": "The preservation report, the two-year report and ninety days for title",
    "조사 뒤에는 현지보존·이전보존·기록보존 가운데 하나로 조치하고 그 결과를 관할 지자체장과 국가유산청장에게 각각 제출합니다(법 제14조제1항·제3항). 발굴이 끝난 날부터 2년 이내에 발굴조사 보고서를 제출하며 2년 범위에서 연장할 수 있습니다(제15조제1항·제2항). 출토유물은 소유자가 밝혀지면 반환하고, 소유권을 공고한 뒤 90일 이내에 소유자 주장이 없으면 국가에 귀속됩니다(제19조·제20조제1항). 발굴은 등록 조사기관이 하고(제24조), 확인된 매장유산은 국가·지자체가 기록을 작성·유지합니다(제28조). 인골·미라 등 중요출토자료는 현상 변경 없이 지체 없이 신고합니다(제14조의2제1항).": "After the dig one of on-site, moved or record preservation is chosen and the result sent to both the district governor and the national heritage service (Act art. 14(1), (3)). The excavation report is filed within two years of the finish and may be extended by up to two years (art. 15(1)–(2)). Finds go back to an identified owner, and where no owner claims them within ninety days of the notice they pass to the state (art. 19, 20(1)). Excavation is done by a registered agency (art. 24), and confirmed buried heritage is recorded and kept by the state or the district (art. 28). Human remains and mummies are reported at once without altering the site (art. 14-2(1)).",
    "낮은 점수는 “이 대장으로는 신고·허가·보존조치·보고서가 확인되지 않는다”는 뜻입니다. 허가의 적법성이나 귀속의 정당성을 새로 판정하는 것이 아니며, 허가 담당 공무원과 기관의 판단이 우선합니다. 신고 접수 기록·허가 통지서·보존조치 조서·조사보고서 원본이 대장보다 앞섭니다. 이 페이지는 감사나 평가가 아닙니다.": "A low score means this register does not show the report, the permit, the preservation measure or the report. It does not judge whether a permit was lawful or a title decision justified; the permitting officer and the institution come first. The report of the find, the permit reply, the preservation record and the excavation report outrank the register. This page is not an audit or an evaluation.",
    "매장유산 대장의 발견신고·공사중지·허가 통지·착수·완료신고·보존조치·조사보고서·유물 귀속을 여덟 신호와 견주어, 확인이 필요한 행과 지난 기한을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that sets a buried heritage register against eight signals — the find and the stop, the permit reply, start and completion, preservation, the two-year report, finds and title, agency and record — and points row by row to what needs checking and which date has passed. It neither stores the register nor sends it anywhere.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Changgi · MIT Licence · no personal data processed",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 매장유산 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool judges the buried heritage register in your browser. Please turn on JavaScript.",
    "매장유산 발견신고·보존조치 대장을 여덟 신호로 점검합니다. 발견 즉시 공사 중지, 허가 통지 10일, 착수 1년·완료신고 20일, 보존조치 결과 제출, 보고서 2년, 소유권 판정 90일, 조사기관 등록, 인골 신고를 행 번호로 짚습니다. 대장은 브라우저를 떠나지 않습니다.": "A buried heritage find and preservation register judged by eight signals: the immediate stop, the ten-day permit reply, the one-year start and twenty-day completion notice, the preservation report, the two-year excavation report, the ninety-day title decision, agency registration and human remains, pointed to row by row. The register never leaves the browser.",
    "멈추는 데는 날짜가 없고, 답하는 데는 열흘이 있다": "Stopping has no date, answering has ten days",
    "발견 즉시 중지, 허가 통지 10일, 착수 1년, 완료신고 20일, 보고서 2년, 귀속 90일. 매장유산 대장을 여덟 신호로 점검합니다.": "An immediate stop, a ten-day permit reply, a one-year start, a twenty-day completion notice, a two-year report and ninety days for title. A buried heritage register judged by eight signals.",
    "Strata 화면 — 매장유산 발견신고·보존조치 대장의 여덟 신호 판정": "Strata screen — eight signals on a buried heritage register",
    "Strata — 멈추는 데는 날짜가 없고, 답하는 데는 열흘이 있다": "Strata — stopping has no date, answering has ten days",
    "발견신고, 허가 통지, 착수·완료, 보존조치, 보고서, 유물 귀속, 조사기관, 인골 신고를 한 장의 매장유산 대장에서 점검합니다.": "The find report, the permit reply, start and completion, preservation, the report, finds and title, the agency and human remains, checked from one buried heritage register.",
    "Strata 홈": "Strata home",
    "주요 섹션": "Main sections",
    "표본 매장유산 대장 판정 요약": "Sample buried heritage register verdict summary",
    "행별 판정 분포 — 신고 3 · 허가 2 · 착수 3 · 보고서 1 · 기록 1": "Verdict mix by row — report 3 · permit 2 · start 3 · report 1 · keep 1",
    "심각도 필터": "Severity filter",
    "문제 유형 필터": "Issue type filter",
    "바닥글 링크": "Footer links",
  };
  var RULES = [];
  var TITLE_EN = "Strata — stopping has no date, answering has ten days";
  var META_EN = {"og:locale": "en_US", "og:title": "Stopping has no date, answering has ten days", "og:description": "An immediate stop, a ten-day permit reply, a one-year start, a twenty-day completion notice, a two-year report and ninety days for title. A buried heritage register judged by eight signals.", "twitter:title": "Strata — stopping has no date, answering has ten days", "twitter:description": "The find report, the permit reply, start and completion, preservation, the report, finds and title, the agency and human remains, checked from one buried heritage register.", "og:image:alt": "Strata screen — eight signals on a buried heritage register"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
