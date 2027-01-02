import re
import shutil
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
VK_HTML = ROOT / "apps" / "vk" / "index.html"


class VkFrontendRegressionTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = VK_HTML.read_text(encoding="utf-8")

    def test_vk_personal_reminders_use_authenticated_bot_api(self):
        self.assertIn("function serviceVkPersonalReminderRequest(method,payload,id)", self.html)
        self.assertIn("https://kgeu-vk-bot.2vkv544dmd.workers.dev/api/reminders", self.html)
        self.assertIn("data-vk-personal-reminder-form", self.html)
        self.assertIn("serviceLoadVkPersonalReminders()", self.html)
        self.assertIn("X-VK-Launch-Params", self.html)
        self.assertIn("Время указывается по Москве.", self.html)

    def test_signed_launch_params_support_query_and_hash(self):
        self.assertIn("function kgeuVkLaunchParams()", self.html)
        self.assertIn("const candidates = [window.location.search, window.location.hash]", self.html)
        self.assertIn("typeof kgeuVkLaunchParams === 'function' ? kgeuVkLaunchParams()", self.html)
        self.assertIn("const vkParams=typeof kgeuVkLaunchParams==='function'?kgeuVkLaunchParams():'';", self.html)

    def test_schedule_cards_expose_subject_note_hooks(self):
        self.assertIn('data-lesson-card="1" data-subject=', self.html)
        self.assertIn('data-lesson-id=', self.html)
        self.assertIn("metaTarget.appendChild(wrap)", self.html)
        self.assertIn('card.classList.add("has-kgeu-note")', self.html)


    def test_light_theme_header_uses_theme_tokens_and_keeps_group_label_visible(self):
        self.assertIn("background: var(--card) !important;", self.html)
        self.assertIn("color: var(--text) !important;", self.html)
        self.assertIn("overflow-wrap: anywhere;", self.html)
        self.assertIn(".current-group-box > div { min-width:0; }", self.html)
        self.assertIn(".current-group-name { overflow-wrap:anywhere; line-height:1.25; }", self.html)
        self.assertIn("white-space: normal;", self.html)
        self.assertIn("html.vk-light { color-scheme: light; }", self.html)
        self.assertIn("html.vk-dark { color-scheme: dark; }", self.html)
        self.assertNotIn(".vk-light .top-shell {", self.html)
        self.assertNotIn("html.vk-dark .top-shell,", self.html)

    def test_light_theme_semantic_labels_meet_wcag_aa_contrast(self):
        def luminance(hex_color):
            value = hex_color.lstrip("#")
            channels = [int(value[index:index + 2], 16) / 255 for index in (0, 2, 4)]
            linear = [
                channel / 12.92 if channel <= 0.04045
                else ((channel + 0.055) / 1.055) ** 2.4
                for channel in channels
            ]
            return sum(weight * channel for weight, channel in zip((0.2126, 0.7152, 0.0722), linear))

        def contrast(foreground, background):
            high, low = sorted((luminance(foreground), luminance(background)), reverse=True)
            return (high + 0.05) / (low + 0.05)

        def composite(foreground, background, alpha):
            def channels(value):
                value = value.lstrip("#")
                return [int(value[index:index + 2], 16) for index in (0, 2, 4)]
            front, back = channels(foreground), channels(background)
            return "#" + "".join(
                f"{round(alpha * a + (1 - alpha) * b):02x}"
                for a, b in zip(front, back)
            )

        rules = [
            "html.vk-light .hero-kicker.live { color:#15803d; }",
            "html.vk-light { --muted:#475569; }",
            "html.vk-light .offline-banner { color:#92400e; }",
            "html.vk-light .status-dot { background:#15803d; }",
            "html.vk-light .status-dot.warn { background:#92400e; }",
            "html.vk-light .status-dot.err { background:#b91c1c; }",
            "html.vk-light .hero-type.pr,",
            "html.vk-light .badge.pr { color:#0f766e; }",
            "html.vk-light .hero-type.replace { color:#9a3412 !important; }",
            "html.vk-light .hero-type.lab,",
            "html.vk-light .badge.lab { color:#6d28d9; }",
            "html.vk-light .hero-type.other,",
            "html.vk-light .badge.other,",
            "html.vk-light .service-status.upcoming,",
            "html.vk-light .service-chip { color:#475569; }",
            "html.vk-light .service-page .service-status.upcoming,",
            "html.vk-light .service-page .service-pill { color:#475569 !important; }",
            "html.vk-light .hero-kicker.soon,",
            "html.vk-light .next-mini .nm-label",
            "html.vk-light .badge.pr { color:#0f766e; }",
            "html.vk-light .badge.lab { color:#6d28d9; }",
            "html.vk-light .badge.replace { color:#9a3412; }",
            "html.vk-light .service-status.overdue { color:#b91c1c; }",
            "html.vk-light .service-status.today { color:#92400e; }",
            "html.vk-light .service-status.done { color:#166534; }",
            "html.vk-light .service-pill { color:#475569 !important; }",
            "html.vk-light .kgeu-note-icon { color:#667085; }",
        ]
        for rule in rules:
            self.assertIn(rule, self.html)

        # The R4 cards use a dedicated semantic replacement chip. Exercise the
        # exact renderer for both native clients, not the unused legacy hero.
        for relative in ("index.html", "apps/vk/index.html"):
            with self.subTest(frontend=relative):
                source = (ROOT / relative).read_text(encoding="utf-8")
                renderer = re.search(r'<script id="uni-r4-renderer">(.*?)</script>', source, re.S)
                self.assertIsNotNone(renderer)
                script = renderer[1] + r"""
const A = require('node:assert/strict'), R = module.exports;
const lesson = {date:'2027-01-03',start:'10:00',end:'11:00',teacher:'Fixture',
  teacherId:12,subject:'Synthetic',room:'X',type:'lek'};
const badge = '<span class="uni-replacement">↻ Замена</span>';
for (const month of [false,true]) for (const showTypes of [false,true]) {
  const options = {month,today:!month,now:630,settings:{showTypes},logicalKey:()=>1};
  const replaced = R.card({...lesson,replacement:true}, options);
  A.equal(replaced.split(badge).length,2);
  A(!R.card({...lesson,replacement:false},options).includes(badge));
  A(replaced.includes('data-lesson-id="2027-01-03_10:00_12"'));
  if (!month) A(replaced.includes('uni-live'));
  if (showTypes) A(replaced.includes('Лекция'));
}
"""
                result = subprocess.run(["node", "-e", script], capture_output=True, text=True, check=False)
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                scoped = re.search(r'<style id="uni-r4-native-compat"[^>]*>(.*?)</style>', source, re.S)
                self.assertIsNotNone(scoped)
                # Opaque chip backgrounds remove dependence on the card's
                # gradient, ordinary/active state, seasonal theme or host tint.
                for selector in (
                    ".uni-legacy-r4-surface .uni-type .uni-replacement",
                    "html.tg-dark .uni-legacy-r4-surface .uni-type .uni-replacement,html.vk-dark .uni-legacy-r4-surface .uni-type .uni-replacement",
                ):
                    rule = re.search(r"(?:^|\n)" + re.escape(selector) + r"\{([^{}]+)\}", scoped[1])
                    self.assertIsNotNone(rule)
                    fg = re.search(r"(?:^|;)color:(#[0-9a-f]{6})(?:;|$)", rule[1])
                    bg = re.search(r"(?:^|;)background:(#[0-9a-f]{6})(?:;|$)", rule[1])
                    self.assertIsNotNone(fg)
                    self.assertIsNotNone(bg)
                    self.assertGreaterEqual(contrast(fg[1], bg[1]), 4.5)

        text_pairs = [
            ("#15803d", "#ffffff"),
            ("#92400e", "#ffffff"),
            ("#0f766e", composite("#16a085", "#ffffff", 0.13)),
            ("#6d28d9", composite("#7c3aed", "#ffffff", 0.12)),
            ("#9a3412", composite("#ea580c", "#ffffff", 0.12)),
            ("#b91c1c", composite("#dc2626", "#ffffff", 0.12)),
            ("#92400e", composite("#d97706", "#ffffff", 0.12)),
            ("#166534", composite("#35c98a", "#ffffff", 0.13)),
            ("#475569", "#eef2f7"),
            ("#475569", "#f4f6f9"),
            ("#92400e", composite("#f59e0b", "#f4f6f9", 0.12)),
            ("#667085", "#ffffff"),
            ("#475569", composite("#94a3b8", "#ffffff", 0.15)),
        ]
        for foreground, background in text_pairs:
            self.assertGreaterEqual(
                contrast(foreground, background),
                4.5,
                msg=f"{foreground} on {background} must meet WCAG AA for normal text",
            )


        for foreground in ("#15803d", "#92400e", "#b91c1c"):
            self.assertGreaterEqual(
                contrast(foreground, "#ffffff"),
                3.0,
                msg=f"{foreground} status dot must meet 3:1 non-text contrast",
            )


    def test_group_switch_does_not_reuse_previous_institute_label(self):
        self.assertIn(
            "INSTITUTE_NAME = resolvedInstitute || (id === DEFAULT_GROUP_ID ? DEFAULT_INSTITUTE_NAME : '');",
            self.html,
        )
        self.assertNotIn("INSTITUTE_NAME = resolvedInstitute || INSTITUTE_NAME || '';", self.html)
        # Before the native runtime resolves the selected group, avoid a false
        # default identity. Actual default and non-default labels are tested
        # below in both header and settings nodes.
        self.assertIn('id="settings-current-group">Не выбрана</div>', self.html)
        self.assertIn("const DEFAULT_GROUP_ID = 14541;", self.html)
        self.assertIn("const DEFAULT_GROUP_NAME = 'М-1-25';", self.html)
        self.assertIn("const DEFAULT_INSTITUTE_NAME = 'ИЦТЭ';", self.html)


    def test_real_group_switch_resets_missing_institute_and_restores_default_institute(self):
        node = shutil.which("node")
        if not node:
            self.skipTest("Node.js is required to execute the VK group switch")
        start = self.html.index("  async function switchGroup(id,name,meta) {")
        end = self.html.index("  window.kgeuApplySharedProfile = async function(", start)
        switch_function = self.html[start:end]
        def function(marker):
            start = self.html.index(marker)
            # All selected functions have the same legacy two-space closing
            # indentation; inner blocks close at a deeper indent.
            end = self.html.index("\n  }", start) + 4
            return self.html[start:end]

        group_runtime = "\n".join([
            self.html[self.html.index("let uniR4GroupGeneration="):
                      self.html.index("  function saveActiveGroup(", self.html.index("let uniR4GroupGeneration="))],
            function("function normalizeGroupText(value)"),
            function("function updateGroupLabel()"),
        ])
        script = "\n".join([
            "const assert = require('node:assert/strict');",
            "const DEFAULT_GROUP_ID = 14541, DEFAULT_GROUP_NAME = 'М-1-25', DEFAULT_INSTITUTE_NAME = 'ИЦТЭ';",
            "const FIRST_STUDY = new Date('2026-09-02T00:00:00');",
            "let activeGroupId, GROUP_NAME, INSTITUTE_NAME, CACHE_KEY, allLessons, loadedMonths, selectedDate, weekAnchor, weekSelected, teacherView, lastUpdated;",
            "let __uniOpenEpoch=0, __uniTeacherEpoch=0, __uniRenderEpoch=0, __uniTeacherStatus='';",
            "function setBackButton() {}",
            group_runtime,
            "function saveActiveGroup() {} function rememberGroup() {} function updateStatusLine() {} function closeGroupModal() {} function renderSavedGroups() {} function toast() {}",
            "function isoDate() { return '2026-11-05'; } function escapeHtml(value) { return String(value); }",
            "async function fetchRasp(args) { return { groupInfo: { name: args.idGroup === DEFAULT_GROUP_ID ? DEFAULT_GROUP_NAME : 'Группа ' + args.idGroup } }; }",
            "async function refresh() {}",
            "const nodes = {'tabs':{style:{}},'app':{innerHTML:''},'group-sub':{},'settings-current-group':{}};",
            "const document = { getElementById(id) { return nodes[id] || null; } };",
            switch_function,
            "async function scenario(id, previousInstitute, expectedInstitute, expectedHeader, expectedSettings) {",
            "  activeGroupId = DEFAULT_GROUP_ID; GROUP_NAME = DEFAULT_GROUP_NAME; INSTITUTE_NAME = previousInstitute; CACHE_KEY = 'old';",
            "  allLessons = []; loadedMonths = {}; selectedDate = null; weekAnchor = null; weekSelected = null; teacherView = null; lastUpdated = null;",
            "  const before = uniR4GroupScope();",
            "  await switchGroup(id, '', null);",
            "  assert.equal(INSTITUTE_NAME, expectedInstitute);",
            "  assert.equal(nodes['group-sub'].textContent, expectedHeader);",
            "  assert.equal(nodes['settings-current-group'].textContent, expectedSettings);",
            "  assert.equal(uniR4GroupCurrent(before), false);",
            "}",
            "(async () => {",
            "  await scenario(99, 'ИЦТЭ', '', 'Группа 99 · КГЭУ', 'КГЭУ · Группа 99');",
            "  await scenario(DEFAULT_GROUP_ID, 'Другой институт', DEFAULT_INSTITUTE_NAME, 'М-1-25 · ИЦТЭ', 'ИЦТЭ · М-1-25');",
            "  console.log('VK group institute fallback assertions passed');",
            "})().catch(error => { console.error(error); process.exitCode = 1; });",
        ]);
        result = subprocess.run([node, "-e", script], capture_output=True, text=True, check=False)
        self.assertEqual(result.returncode, 0, msg=result.stdout + result.stderr)
        self.assertIn("VK group institute fallback assertions passed", result.stdout)

    def test_tg_header_settings_labels_use_distinct_approved_order(self):
        source = (ROOT / "index.html").read_text(encoding="utf-8")
        def extract(marker, closing="\n  }"):
            a = source.index(marker)
            b = source.index(closing, a) + len(closing)
            return source[a:b]
        constants = re.findall(r"^  const DEFAULT_(?:GROUP_ID|GROUP_NAME|INSTITUTE_NAME) = .*?;$", source, re.M)
        self.assertEqual(len(constants), 3)
        script = "\n".join(constants) + "\n" + "\n".join([
            extract("function decodeRepeated(value, maxPasses)", "\n}"),
            extract("function headerInstituteLabel()"),
            extract("function updateGroupLabel()"),
        ]) + r"""
const A=require('node:assert/strict');
const nodes={'group-sub':{},'settings-current-group':{}};
const document={getElementById:id=>nodes[id]||null};
let activeGroupId,GROUP_NAME,INSTITUTE_NAME;
for(const [id,group,institute,header,settings] of [
 [14541,'М-1-25','','М-1-25 · ИЦТЭ','ИЦТЭ · М-1-25'],
 [99,'Другой курс','','Другой курс · КГЭУ','КГЭУ · Другой курс'],
 [99,encodeURIComponent('М-2-25'),encodeURIComponent('Институт'),'М-2-25 · Институт','Институт · М-2-25']
]){
 activeGroupId=id;GROUP_NAME=group;INSTITUTE_NAME=institute;
 updateGroupLabel();
 A.equal(nodes['group-sub'].textContent,header);
 A.equal(nodes['settings-current-group'].textContent,settings);
 A.equal(GROUP_NAME,group);A.equal(INSTITUTE_NAME,institute);
}
"""
        result = subprocess.run(["node", "-e", script], capture_output=True, text=True, check=False)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_approved_month_context_hides_only_exact_matching_pair(self):
        for relative in ("index.html", "apps/vk/index.html"):
            with self.subTest(frontend=relative):
                source = (ROOT / relative).read_text(encoding="utf-8")
                module = re.search(r'<script id="uni-r4-shell-mount">(.*?)</script>', source, re.S)
                self.assertIsNotNone(module)
                script = "const window={};\n" + module[1] + r"""
const A=require('node:assert/strict');
for(const [sub,context,expected] of [
 ['М-1-25 · ИЦТЭ','М-1-25 · ИЦТЭ',true],
 ['М-1-25 · ИЦТЭ','ИЦТЭ · М-1-25',true],
 ['М-1-25 · ИЦТЭ','М-2-25 · ИЦТЭ',false],
 ['М-1-25 · ИЦТЭ','ИЦТЭ',false],
 ['М-1-25 · ИЦТЭ','ИЦТЭ · М-1-25 · другое',false]
]){
  let redundant=false;
  const group={textContent:sub};
  const p={textContent:context,classList:{add(v){A.equal(v,'uni-redundant-context');redundant=true}}};
  const header={matches:v=>v==='.uni-month-heading',querySelector:v=>v==='p'?p:null};
  const app={querySelector:v=>v==='.uni-week-head,.uni-month-heading'?header:null,classList:{toggle(){}}};
  const slot={hidden:true,replaceChildren(...c){A.deepEqual(c,[header])}};
  const nodes={'app':app,'uni-header-slot':slot,'group-sub':group};
  const doc={getElementById:id=>nodes[id]||null,querySelector:()=>null};
  window.UniR4Shell.mount(doc,'month');
  A.equal(slot.hidden,false);A.equal(redundant,expected);
}
"""
                result = subprocess.run(["node", "-e", script], capture_output=True, text=True, check=False)
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)



if __name__ == "__main__":
    unittest.main()
