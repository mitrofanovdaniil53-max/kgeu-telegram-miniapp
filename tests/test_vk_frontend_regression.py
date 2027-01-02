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


    def test_vk_advanced_sync_port_retains_existing_nodes_handlers_and_conflict_visibility(self):
        source = self.html
        # The actual persistent node subtree is outside the frequently replaced
        # app and outside Settings. All twelve old IDs remain unique.
        app_end=source.index('</main>', source.index('<main id="app"'))
        port_start=source.index('<aside id="uni-vk-sync-port"')
        port_end=source.index('</aside>',port_start)
        modal_start=source.index('<dialog class="modal',port_end)
        modal_end=source.index('</dialog>',modal_start)
        self.assertLess(app_end,port_start)
        self.assertLess(port_end,modal_start)
        port=source[port_start:port_end]
        for id in ('shared-sync-section','shared-sync-status','shared-link-code','shared-link-submit','shared-link-state','shared-sync-now','shared-merge-both','shared-force-push','shared-force-pull','shared-sync-feedback','shared-service-section','shared-service-view'):
            self.assertEqual(source.count('id="'+id+'"'),1)
            self.assertIn('id="'+id+'"',port)
            self.assertNotIn('id="'+id+'"',source[modal_start:modal_end])
        self.assertLess(port.index('id="shared-sync-status"'),port.index('<details'))
        self.assertLess(port.index('id="shared-sync-feedback"'),port.index('<details'))
        self.assertIn('id="uni-vk-sync-attention" hidden',source[modal_start:modal_end])
        self.assertIn('function serviceBind(){\n    uniR4VkSyncDock();',source)
        self.assertIn('function bindEvents() {\n    uniR4VkSyncDock(true);',source)
        self.assertIn('function render() {\n    uniR4VkSyncDock(true);',source)
        def extract(marker):
            a=source.index(marker)
            return source[a:source.index("\n  }",a)+4]
        script="\n".join(extract(marker) for marker in (
            "function uniR4VkSyncDock(forceHide=false,doc=document)",
            "function setStatus(message, error)",
            "function bindControls()",
        ))+r"""
const A=require('node:assert/strict');
let isSync=false,actions=[];
function control(){return {hidden:false,open:false,textContent:'',value:'',calls:[],addEventListener(k,f){this.calls.push([k,f])}}}
const ids=['shared-link-submit','shared-sync-now','shared-merge-both','shared-force-push','shared-force-pull','shared-link-code','shared-sync-status','shared-sync-feedback','uni-vk-sync-port','uni-vk-sync-extra','uni-vk-sync-attention'];
const nodes=Object.fromEntries(ids.map(id=>[id,control()]));
nodes['uni-vk-sync-attention'].hidden=true;
const document={getElementById:id=>nodes[id]||null,querySelector:s=>s==='#app .uni-sync-page'&&isSync?{}:null};
const linkAccount=()=>actions.push('link'),syncNow=x=>actions.push(x),mergeBothVersions=()=>actions.push('merge'),forcePushLocalVersion=()=>actions.push('push'),forcePullCloudVersion=()=>actions.push('pull'),bindSharedServiceEditor=()=>actions.push('editor-bind');
bindControls();
const merge=nodes['shared-merge-both'],extra=nodes['uni-vk-sync-extra'],attention=nodes['uni-vk-sync-attention'],port=nodes['uni-vk-sync-port'];
A.deepEqual(actions,['editor-bind']);
A.equal(merge.calls.length,1);
uniR4VkSyncDock();A.equal(port.hidden,true);
isSync=true;uniR4VkSyncDock();A.equal(port.hidden,false);
setStatus('Есть конфликт: требуются действия','sync_revision_conflict');
A.equal(extra.open,true);A.equal(attention.hidden,false);
A.equal(nodes['shared-sync-status'].textContent,'Есть конфликт: требуются действия');
A.equal(nodes['shared-sync-feedback'].textContent,'sync_revision_conflict');
A.deepEqual(actions,['editor-bind']);
uniR4VkSyncDock(true);A.equal(port.hidden,true);
isSync=false;uniR4VkSyncDock();A.equal(port.hidden,true);
isSync=true;uniR4VkSyncDock();A.equal(port.hidden,false);A.equal(extra.open,true);
A.equal(nodes['shared-merge-both'],merge);A.equal(merge.calls.length,1);
merge.calls[0][1]();A.deepEqual(actions,['editor-bind','merge']);
setStatus('Ожидает синхронизации');A.equal(attention.hidden,false);
setStatus('Облако изменилось во время объединения. Повтори действие.', 'sync_revision_conflict');A.equal(extra.open,true);A.equal(attention.hidden,false);
setStatus('Записи VK и Telegram объединены. Обе исходные версии сохранены в резервных копиях.');
A.equal(attention.hidden,true);A.equal(nodes['shared-sync-feedback'].textContent,'');
A.equal(merge.calls.length,1);A.deepEqual(actions,['editor-bind','merge']);
"""
        result=subprocess.run(["node","-e",script],capture_output=True,text=True,check=False)
        self.assertEqual(result.returncode,0,result.stdout+result.stderr)


    def test_settings_routes_activate_real_service_and_invalidate_old_public_render(self):
        for relative in ("index.html", "apps/vk/index.html"):
            with self.subTest(frontend=relative):
                source=(ROOT/relative).read_text(encoding="utf-8")
                a=source.index("document.querySelectorAll('[data-open-service-view]').forEach(function(button){")
                b=source.index("\n  });",a)+len("\n  });")
                handler=source[a:b]
                script=r"""
const A=require('node:assert/strict');
let currentMode='month',__uniRenderEpoch=7,__uniTeacherEpoch=2,__uniOpenEpoch=4,__uniTeacherStatus='loading',teacherView=null;
let closeCount=0,binds=0,back=[],scrolls=0,markupWrites=[];
const app={set innerHTML(v){markupWrites.push(v)}};
const tabs={style:{display:'none'}},close={click(){closeCount++}};
function button(view){return {view,handlers:[],getAttribute:()=>view,addEventListener(k,f){A.equal(k,'click');this.handlers.push(f)}}}
const buttons=['sync','data','profile'].map(button);
const document={getElementById:id=>({app,tabs,'group-close':close})[id]||null,querySelectorAll:s=>s==='[data-open-service-view]'?buttons:[]};
const serviceRenderSync=()=>'<sync>',serviceRenderData=()=>'<data>',uniR4RenderProfile=()=>'<profile>',serviceBind=()=>{A.equal(currentMode,'service');binds++};
const setBackButton=v=>back.push(v),window={scrollTo(){scrolls++}};
""" + handler + r"""
A(buttons.every(b=>b.handlers.length===1));
buttons[0].handlers[0]();
A.equal(__uniRenderEpoch,8);A.equal(currentMode,'service');A.equal(closeCount,1);A.equal(binds,1);
A.deepEqual(markupWrites,['<sync>']);A.deepEqual(back,[]);
currentMode='teachers';teacherView={_status:'loading'};tabs.style.display='none';
buttons[1].handlers[0]();
A.equal(__uniRenderEpoch,9);A.equal(__uniTeacherEpoch,3);A.equal(__uniOpenEpoch,5);A.equal(__uniTeacherStatus,'');
A.equal(teacherView,null);A.equal(tabs.style.display,'');A.deepEqual(back,[false]);A.equal(currentMode,'service');
buttons[2].handlers[0]();
A.equal(__uniRenderEpoch,10);A.equal(__uniTeacherEpoch,3);A.equal(__uniOpenEpoch,5);
A.deepEqual(markupWrites,['<sync>','<data>','<profile>']);A.equal(closeCount,3);A.equal(binds,3);A.equal(scrolls,3);
A.deepEqual(back,[false]);
"""
                result=subprocess.run(["node","-e",script],capture_output=True,text=True,check=False)
                self.assertEqual(result.returncode,0,result.stdout+result.stderr)


    def test_native_settings_open_sets_approved_theme_density_winter_and_accessible_focus(self):
        for relative in ("index.html","apps/vk/index.html"):
            with self.subTest(frontend=relative):
                source=(ROOT/relative).read_text(encoding="utf-8")
                winter=re.search(r'<script id="uni-r4-winter">(.*?)</script>',source,re.S)[1]
                appearance=re.search(r'<script id="uni-r4-appearance">(.*?)</script>',source,re.S)[1]
                def extract(marker,end):
                    a=source.index(marker)
                    return source[a:source.index(end,a)+len(end)]
                runtime="\n".join([
                    extract("function uniR4WinterCtl()","\n}"),
                    extract("function uniR4WinterPaint()","\n}"),
                    extract("function uniR4SettingsThemePaint()","\n  }"),
                    extract("function syncAppearanceControls()","\n  }"),
                    extract("function openGroupModal()","\n  }"),
                    extract("function closeGroupModal()","\n  }"),
                ])
                fixture=r"""
Date.now=()=>Date.UTC(2027,0,2,12);
const A=assert;
let writes=0,opens=0,closes=0,focuses=0,selectedDirectoryGroup='previous',activeGroupId=14541;
const storage=new Map();
const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>{writes++;storage.set(k,String(v));}};
let settings={theme:'auto',density:'standard',showTypes:true,showBreaks:true,autoRefresh:true};
const getSystemTheme=()=> 'light',renderSavedGroups=()=>{},renderGroupDirectoryResults=()=>{};
function node(attrs={}){return {attrs:{...attrs},dataset:{},style:{},checked:false,disabled:false,open:false,hidden:false,textContent:'',classList:{toggle(){},add(){},remove(){}},getAttribute(k){return this.attrs[k]||null},setAttribute(k,v){this.attrs[k]=String(v)},hasAttribute(k){return k in this.attrs},removeAttribute(k){delete this.attrs[k]}}}
const ids=['group-save','group-id-input','group-name-input','theme-toggle','theme-mode-note','theme-auto-btn','show-teachers-setting','show-rooms-setting','show-types-setting','show-breaks-setting','auto-refresh-setting','winter-preview-enabled','winter-preview-motion','winter-preview-status'];
const nodes=Object.fromEntries(ids.map(k=>[k,node()]));
const themes=['auto','light','dark'].map(x=>node({'data-uni-theme':x}));
const density=['compact','standard','large'].map(x=>{const n=node();n.dataset.density=x;return n});
const editor=node(),closeButton=node();
const modal=node({'aria-hidden':'true'});
modal.querySelector=s=>s==='#group-close'?closeButton:s==='.uni-r7-group-editor'?editor:null;
modal.showModal=()=>{A.equal(modal.attrs['aria-hidden'],'false');opens++;modal.open=true;modal.attrs.open='';};
modal.close=()=>{closes++;modal.open=false;delete modal.attrs.open};
closeButton.focus=opts=>{A.equal(modal.open,true);A.equal(modal.attrs['aria-hidden'],'false');A.equal(opts.preventScroll,true);focuses++;};
nodes['group-modal']=modal;
const document={getElementById:id=>nodes[id]||null,querySelectorAll:s=>s==='[data-uni-theme]'?themes:s==='.density-segmented button'?density:[]};
"""
                test=r"""
openGroupModal();
A.equal(opens,1);A.equal(focuses,1);A.equal(writes,0);A.equal(nodes['group-save'].disabled,true);
A.deepEqual(themes.map(x=>x.attrs['aria-pressed']),['true','false','false']);
A.deepEqual(density.map(x=>x.attrs['aria-pressed']),['false','true','false']);
A.equal(nodes['winter-preview-enabled'].checked,true);A.equal(nodes['winter-preview-motion'].checked,false);
A.equal(nodes['winter-preview-enabled'].disabled,false);A.equal(nodes['winter-preview-motion'].disabled,false);
A.match(nodes['winter-preview-status'].textContent,/включена/);
openGroupModal();A.equal(opens,1);A.equal(focuses,1);
closeGroupModal();A.equal(closes,1);A.equal(modal.attrs['aria-hidden'],'true');
openGroupModal();A.equal(opens,2);A.equal(focuses,2);A.equal(writes,0);
settings.theme='dark';settings.density='large';syncAppearanceControls();
A.deepEqual(themes.map(x=>x.attrs['aria-pressed']),['false','false','true']);
A.deepEqual(density.map(x=>x.attrs['aria-pressed']),['false','false','true']);
"""
                import json
                script="const vm=require('node:vm');const assert=require('node:assert/strict');const window={matchMedia:()=>({matches:false})};vm.runInNewContext("+json.dumps(winter+"\n"+appearance+"\n"+fixture+"\n"+runtime+"\n"+test)+",{window,assert});"
                result=subprocess.run(["node","-e",script],capture_output=True,text=True,check=False)
                self.assertEqual(result.returncode,0,result.stdout+result.stderr)


    def test_native_editor_markup_is_actual_pure_renderer_and_escapes_note_input(self):
        for relative in ("index.html","apps/vk/index.html"):
            with self.subTest(frontend=relative):
                source=(ROOT/relative).read_text(encoding="utf-8")
                module=re.search(r'<script id="uni-r4-editor-markup">(.*?)</script>',source,re.S)
                self.assertIsNotNone(module)
                self.assertNotRegex(module[1],r"\b(?:document|fetch|localStorage|sessionStorage|XMLHttpRequest)\b")
                self.assertIn("m.innerHTML=M.render(kind,subject,day,vk,kind==='note'?kgeuGetNote(subject):'',R.esc)",source)
                self.assertIn("if(!uniR4GroupCurrent(scope))",source)
                script="const window={};\n"+module[1]+r"""
const A=require('node:assert/strict');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const vk of [false,true])for(const kind of ['task','deadline','event','note','custom-note']){
 const html=window.UniR4EditorMarkup.render(kind,'<subject>','2027-01-03',vk,'</textarea><img src=x onerror=oops>',esc);
 A(html.startsWith('<form class="personal-editor">'));
 A(html.includes('id="p-form-msg"'));A(html.includes('type="submit" class="service-btn primary"'));
 A(!html.includes('<img src=x'));A(!html.includes('<subject>'));
 if(kind==='note'){A(html.includes('&lt;subject&gt;'));A(html.includes('&lt;/textarea&gt;&lt;img src=x onerror=oops&gt;'))}
 if(kind==='task'){A(html.includes('type="date" >'));A(html.includes('name="title" maxlength="'+(vk?'180':'500')+'" required'))}
 if(kind==='deadline'||kind==='event'){A(html.includes('required value="2027-01-03"'))}
 if(kind==='event'){A(html.includes('name="points"'));A.equal(html.includes('<summary>Дополнительно</summary>'),vk)}
 if(kind==='custom-note')A(html.includes('id="p-note-subject"'));
}
A.equal(window.UniR4EditorMarkup.render('task','','x" onclick="oops',true,'',esc),'');
A.equal(window.UniR4EditorMarkup.render('unknown','','2027-01-03',false,'',esc),'');
"""
                result=subprocess.run(["node","-e",script],capture_output=True,text=True,check=False)
                self.assertEqual(result.returncode,0,result.stdout+result.stderr)


    def test_reminder_renderer_keeps_literal_text_and_unknown_recovery_on_fallback(self):
        for relative,platform in (("index.html","tg"),("apps/vk/index.html","vk")):
            with self.subTest(frontend=relative):
                source=(ROOT/relative).read_text(encoding="utf-8")
                renderer=re.search(r'<script id="uni-r4-renderer">(.*?)</script>',source,re.S)[1]
                routes=re.search(r'<script id="uni-r4-personal-routes">(.*?)</script>',source,re.S)[1]
                layer=re.search(r'^  function uniR4RemindersLayer\([\s\S]*?^  }$',source,re.M)[0]
                moscow=re.search(r'^  function serviceMoscowTodayKey\([\s\S]*?^  }$',source,re.M)
                fixture=r"""
const A=assert,UNI_R4_VK=platform==='vk';
const fixed=Date.UTC(2027,0,2,21,30),RealDate=Date;
Date=class extends RealDate{constructor(...a){super(...(a.length?a:[fixed]))}static now(){return fixed}};
let telegramRemindersLoading=false,telegramRemindersLoaded=true,telegramRemindersError='',vkPersonalRemindersState='ready',vkPersonalRemindersError='';
const rows=[{id:'one',title:'literal data-p-action= remains',date:'2027-01-03',time:'10:00',note:'literal data-p-reminder-delete= remains'}];
let telegramReminders=rows,vkPersonalReminders=rows;
let uniR4ReminderUnknown=false,uniR4ReminderReview=false,uniR4ReminderScope='synthetic-A',uniR4ReminderWrite=false,uniR4ReminderRefreshing=false;
let fallbackCalls=0,scopeChecks=0,changeScope=false;
const serviceData={tasks:[],deadlines:[],events:[],reminders:{enabled:true}};
const isoDate=()=> '2027-01-02',serviceReminderItems=()=>[];
const serviceRenderRemindersLegacy=()=>{fallbackCalls++;return '<div class="service-page"><section>Fallback '+rows.length+'</section></div>'};
const uniR4ReminderCurrentScope=()=>{scopeChecks++;if(changeScope){rows.splice(0);uniR4ReminderReview=false;return false}return true};
"""
                test=r"""
let html=uniR4RemindersLayer(null);
A.equal(fallbackCalls,0);
A(html.includes('literal data-p-action= remains'));A(html.includes('literal data-p-reminder-delete= remains'));
A(html.includes('min="2027-01-03"'));
A(html.includes(UNI_R4_VK?'data-vk-reminder-delete="one"':'data-reminder-delete="one"'));
uniR4ReminderUnknown=true;uniR4ReminderReview=true;
html=uniR4RemindersLayer(null);A.equal(fallbackCalls,0);
A(html.includes('Результат не подтверждён'));A(html.includes('data-r4-reminder-review'));A(html.includes('data-r4-reminder-refresh'));
const Q=window.UNIPersonalRoutes;window.UNIPersonalRoutes=null;
html=uniR4RemindersLayer(null);A.equal(fallbackCalls,1);A(html.includes('data-r4-reminder-refresh'));A(html.includes('data-r4-reminder-review'));
changeScope=true;
html=uniR4RemindersLayer(null);A.equal(fallbackCalls,2);A(html.includes('Fallback 0'));A(html.includes('data-r4-reminder-refresh'));A(!html.includes('data-r4-reminder-review'));A(scopeChecks>=3);
window.UNIPersonalRoutes=Q;
html=uniR4RemindersLayer(null);A(!html.includes('literal data-p-action= remains'));A(html.includes('data-r4-reminder-refresh'));A(!html.includes('data-r4-reminder-review'));
"""
                import json
                js=renderer+"\n"+routes+"\n"+fixture+"\n"+(moscow[0] if moscow else "")+"\n"+layer+"\n"+test
                script="const vm=require('node:vm');const assert=require('node:assert/strict');vm.runInNewContext("+json.dumps(js)+",{window:{},assert,platform:"+json.dumps(platform)+"});"
                result=subprocess.run(["node","-"],input=script,capture_output=True,text=True,check=False)
                self.assertEqual(result.returncode,0,result.stdout+result.stderr)



if __name__ == "__main__":
    unittest.main()
