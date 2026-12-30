"""九霄第 4 階段。從 src 打包單一 HTML，不改來源，不覆寫既有目錄或輸出檔。"""
import argparse
import json
from hashlib import sha256
from pathlib import Path
import re
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
HEROES = ('han su lin lu qin lian xu ying huamian mowen guyan helian '
          'yuejian aman fangcun xieqx hongxiao wuming').split()
ORDER = ['start.part', 'npcs.part', 'middle.part',
         *(f'story-{name}.part' for name in HEROES), 'end.part']


# 每區兩次註冊。第二批接續第一批編號，順序影響舊檔與隨機選人。
FIRST_BATCH = {'valley': 48, 'mist': 40, 'ruin': 34, 'beast': 36, 'lake': 33}
MARKER = b'/* @jx:passers */\n'
STORY_MARKER = b'/* @jx:stories */\n'
# 56575d1 的角色代號與每則標題。存檔用陣列索引接續，順序變動必須先審查遷移。
STORY_DIGEST = '91f9c48467987aa0fa7bc6ada1bb844a19616b3071b760df75f88469341aa609'
REGISTRATION = re.compile(rb'^[ \t]*CHAR_ARCS\.(\w+)\s*=', re.M)
# da62f7c 的過客 ID 與姓名對照，變動時先驗證舊檔遷移。
NPC_DIGEST = '68329976e21de9f134a85d56984ddd061c6c760e4cbd77b49e79af3d6e04e20d'


def npc_calls(text):
    rows = {}
    for line_no, line in enumerate(text.splitlines(), 1):
        fields = line.split('|')
        if len(fields) != 11 or not all(x.strip() for x in fields):
            raise ValueError(f'過客名單第 {line_no} 行欄位有誤')
        key = fields[0]
        if key in rows:
            raise ValueError(f'過客編號重複 {key}')
        rows[key] = '|'.join(fields[1:])

    keys = [f'{area}{i}' for area in FIRST_BATCH for i in range(50)]
    if set(rows) != set(keys):
        raise ValueError(f'過客編號異常 {sorted(set(rows) ^ set(keys))}')
    people = [(key, rows[key].split('|', 1)[0].strip()) for key in keys]
    if sha256(json.dumps(people, ensure_ascii=False).encode()).hexdigest() != NPC_DIGEST:
        raise ValueError('過客編號與舊角色姓名不一致')

    chunks = []
    for second in (False, True):
        for area, cut in FIRST_BATCH.items():
            indices = range(cut, 50) if second else range(cut)
            payload = '\n'.join(rows[f'{area}{i}'] for i in indices)
            literal = json.dumps(payload, ensure_ascii=False).replace('<', r'\u003c')
            chunks.append(f"wnLoad('{area}',{literal});\n")
    return ''.join(chunks).encode()


def story_scripts(directory):
    expected = {f'{hero}.js' for hero in HEROES}
    actual = {p.name for p in directory.glob('*.js')}
    if actual != expected:
        raise ValueError(f'角色劇情檔案缺漏或未登記 {sorted(actual ^ expected)}')
    scripts, titles = [], []
    for hero in HEROES:
        raw = (directory / f'{hero}.js').read_bytes()
        if (REGISTRATION.findall(raw) != [hero.encode()] or not raw.endswith(b'];\n')
                or b'</script' in raw.lower()):
            raise ValueError(f'{hero}.js 角色代號錯置、重複或檔案邊界錯誤')
        names = re.findall(r"^    t: '([^'\n]+)',", raw.decode('utf-8'), re.M)
        titles.extend(f'{hero}:{name}' for name in names)
        scripts.append(raw)
    if sha256('\n'.join(titles).encode()).hexdigest() != STORY_DIGEST:
        raise ValueError('角色劇情標題或順序與舊存檔基準不一致 ' + sha256('\n'.join(titles).encode()).hexdigest())
    return b''.join(scripts)


# TV 編號依註冊順序產生。每個標記留在原先作用域，不能把檔案按名稱排序後串接。
EVENT_NAMES = (
    'tour-east tour-villages tour-races tour-north tour-yao '
    'story-east story-wilds story-home story-north '
    'advanced-wilds advanced-wilds-stories advanced-tours advanced-tour-stories '
    'laws ascension jiuyou-outer jiuyou-outer-stories jiuyou-deep jiuyou-deep-stories '
    'jiuyou-lord relic-stories relic-events realm-tales night-north night-home night-mist night-ruin night-beast field-tales mortal-reserve'
).split()
EVENT_MARKERS = [f'/* @jx:events/{name} */\n'.encode() for name in EVENT_NAMES]
EVENT_TOKEN = re.compile(rb'^/\* @jx:events/[^\n]+ \*/\n', re.M)
EVENT_CALL = re.compile(r"^(T(?:V(?:J1|[HLJX])?|N[HJ]?))\(([^\n\x60]*)\x60\n([^\x60]+)^\x60([^\n]*)\);\n", re.M)
EVENT_DIGEST = 'ebcf220eefaa79fedcbac63fb6b55cd85cc49d1a2d30a23fc7f0a0f4f5dcc4a5'


def event_scripts(template, directory):
    if (EVENT_TOKEN.findall(template) != EVENT_MARKERS or
            re.search(rb'^[ \t]*T[VN]\w*\s*\(', template, re.M)):
        raise ValueError('事件標記缺漏、重複、錯序或模板殘留註冊')
    expected = {name + '.js' for name in EVENT_NAMES}
    actual = {p.name for p in directory.glob('*.js')}
    if actual != expected:
        raise ValueError(f'事件檔案缺漏或未登記 {sorted(actual ^ expected)}')
    scripts, identities = {}, []
    for name, marker in zip(EVENT_NAMES, EVENT_MARKERS):
        raw = (directory / (name + '.js')).read_bytes()
        text = raw.decode('utf-8')
        calls = list(EVENT_CALL.finditer(text))
        rest = re.sub(r'^/\*[^\n]*\*/$', '', EVENT_CALL.sub('', text), flags=re.M)
        if not calls or rest.strip() or '</script' in text.lower() or '${' in text:
            raise ValueError(f'{name}.js 事件格式或檔案邊界錯誤')
        for call in calls:
            kind, head, body, options = call.groups()
            # 動態內文不會出現在瀏覽器清冊。額外核對每件事的開頭、段號與選項順序。
            parts = re.split(r'^#\s*', body, flags=re.M) if kind.startswith('TN') else re.split(r'\n\s*\n', body)
            signatures = []
            for part in filter(str.strip, parts):
                lines = part.strip().splitlines()
                choices = [l.split('|', 1)[0] for l in lines if re.match(r'^[CSF](?:\[.*?\])? ', l)]
                signatures.append((lines[:2] if lines[0].startswith('@') or kind.startswith('TN') else lines[:1], choices))
            identities.append((name, kind, head, options, signatures))
        scripts[marker] = raw
    digest = sha256(json.dumps(identities, ensure_ascii=False).encode()).hexdigest()
    if digest != EVENT_DIGEST:
        raise ValueError(f'事件身分或順序變動，請先驗證舊檔對應 {digest}')
    return EVENT_TOKEN.sub(lambda match: scripts[match[0]], template)


# 舊式資料分散在不同作用域。原位展開，保留事件編號、條件包裝與陣列索引。
LEGACY_NAMES = (
    'base quests tour beast tour-extra tour-late mining home reputation encounters journeys '
    'wilderness quest-guide karma sect academy traitor sect-arcs sect-jobs academy-jobs '
    'trials trials-extra evil-jobs evil materials gender romance masters tide blood past-life '
    'reunion freed-pets race home-extra mounts echoes high-realm lake-fortune purse '
    'progression jiuyou-gates'
).split()
TASK_MARKER = b'/* @jx:tasks */\n'
LEGACY_MARKERS = [f'/* @jx:legacy/{name} */\n'.encode() for name in LEGACY_NAMES]
LEGACY_MARKERS.insert(LEGACY_NAMES.index('lake-fortune'), TASK_MARKER)
LEGACY_TOKEN = re.compile(rb'^/\* @jx:(?:legacy/[^\n]+|tasks) \*/\n', re.M)
# 每個組織的編號獨立累加，整體順序也影響抽選。沿用 884380a 的三批註冊。
TASK_BATCHES = (
    (('acad', 30), ('baihua', 29), ('hanyue', 28), ('jinwu', 29), ('qianji', 29),
     ('qingyun', 30), ('shihun', 29), ('tianjian', 30), ('xuanfu', 27), ('xuesha', 30),
     ('yunyou', 29), ('yushou', 29)),
    (('xuanfu', 3), ('hanyue', 2), ('zhengyi', 2), ('baihua', 1), ('jinwu', 1),
     ('yushou', 1), ('qianji', 1), ('yunyou', 1), ('shihun', 1)),
    (('zhengyi', 28),),
)
TASK_DIGEST = 'c08a2fa03d17fcb573849bdb201d7a1dd0e1d92cff8ccc3ce2fdcabc72ec860e'
LEGACY_DIGEST = '19d7cf8c5614e733c652f63c2d56d1ddcc7350fa43492fca088f5c47260d81c7'


def task_calls(directory):
    keys = {key for batch in TASK_BATCHES for key, _ in batch}
    actual = {p.stem for p in directory.glob('*.txt')}
    if actual != keys:
        raise ValueError(f'專屬任務檔缺漏或未登記 {sorted(actual ^ keys)}')
    tasks = {}
    for key in sorted(keys):
        raw = (directory / f'{key}.txt').read_text(encoding='utf-8')
        if any(token in raw.lower() for token in ('`', '\\', '${', '</script', '/* @jx:')):
            raise ValueError(f'{key} 任務含不安全的模板字元')
        tasks[key] = raw.removesuffix('\n').split('\n\n')

    identities, groups = [], []
    for index, batch in enumerate(TASK_BATCHES):
        calls = []
        for key, count in batch:
            area = 'acad' if key == 'acad' else 'evil' if key in ('xuesha', 'shihun') else 'sect'
            selected = tasks[key][:count]
            del tasks[key][:count]
            if len(selected) != count:
                raise ValueError(f'{key} 專屬任務不足')
            for block in selected:
                lines = block.splitlines()
                if (len(lines) != 6 or not lines[0].startswith('@') or not all(map(str.strip, lines))
                        or not all(c.startswith(('F ', 'S ', 'C ')) for c in lines[3:])):
                    raise ValueError(f'{key} 任務格式有誤 {block[:40]}')
                labels = [c.split('|')[:1 if c.startswith('C ') else 2] for c in lines[3:]]
                identities.append((key, area, lines[1], labels))
            body = '\n\n'.join(selected)
            calls.append(f"TK('{key}','{area}',`\n{body}\n`);\n")
        groups.append(('\n' if index == 0 else '').join(calls))
    if any(tasks.values()):
        raise ValueError('有未登記的專屬任務')
    digest = sha256(json.dumps(identities, ensure_ascii=False).encode()).hexdigest()
    if digest != TASK_DIGEST:
        raise ValueError(f'任務標題、選項或順序變動，請先驗證舊檔對應 {digest}')
    return '\n'.join(groups).encode()


def legacy_scripts(template, source):
    if (LEGACY_TOKEN.findall(template) != LEGACY_MARKERS or
            re.search(rb'^[ \t]*(?:TK\s*\(|const (?:EVENTS|QDEF|QGUIDE|TRIAL2?|TEV[23]?)\s*=)', template, re.M)):
        raise ValueError('舊式事件與任務標記異常或模板殘留註冊')
    directory = source / 'legacy'
    actual = {p.stem for p in directory.glob('*.js')}
    if actual != set(LEGACY_NAMES):
        raise ValueError(f'舊式事件檔缺漏或未登記 {sorted(actual ^ set(LEGACY_NAMES))}')
    scripts = {TASK_MARKER: task_calls(source / 'tasks')}
    boundaries = []
    for name in LEGACY_NAMES:
        raw = (directory / f'{name}.js').read_bytes()
        lines = raw.decode('utf-8').splitlines()
        if not raw.endswith(b'\n') or b'</script' in raw.lower() or b'/* @jx:' in raw:
            raise ValueError(f'{name}.js 檔案邊界錯誤')
        boundaries.append((name, lines[0], lines[-1], len(lines)))
        scripts[f'/* @jx:legacy/{name} */\n'.encode()] = raw
    digest = sha256(json.dumps(boundaries, ensure_ascii=False).encode()).hexdigest()
    if digest != LEGACY_DIGEST:
        raise ValueError(f'舊式事件檔首尾或行數改變，請核對事件清冊 {digest}')
    return LEGACY_TOKEN.sub(lambda match: scripts[match[0]], template)


# 系統仍在原作用域初始化，保留對既有函式加掛處理的順序。
SYSTEM_ANCHORS = {
    'test-preview': b'const previewHost=',
    'realm-catalog': b'const REALMS=[',
    'character-roots': b'const ROOTS=[',
    'character-roll': b'function rollRoot(',
    'realm-gates': b'const canBreak=',
    'cultivation-modifiers': b'const xjMod=',
    'practice-bonus': b'const practiceBonus=',
    'practice-growth': b'function practiceGain(',
    'sect-roots': b'function sectRootInfo(',
    'cultivation-rates': b'function chance(',
    'cultivation-gain': b'function addXw(',
    'seclusion': b'function seclude(',
    'sect-dues-warning': b'function secludeWithDuesCheck(',
    'seclusion-custom': b'function secxOpen(',
    'seclusion-core': b'function secludeCore(',
    'breakthrough': b'function breakThrough(',
    'seclusion-heal': b'function heal(',
    'rebirth-marks': b'function makeMark(',
    'character-death': b'function die(',
    'realm-menu': b'function realmTableModal(',
    'craft-feedback': b'function showCraftPop(',
    'death-menu': b'function deathModal(',
    'character-draft': b'function draftSnapshot(',
    'rebirth-inherit': b'function applyMark(',
    'character-intro': b'function introThen(',
    'character-menu': b'function creation(',
    'character-preview': b'function showRoll(',
    'character-reset': b'function confirmReset(',
    'rebirth-controls': b"if(m==='reborn')",
    'relation-controls': b"if(m==='rd')",
    'forge-controls': b"if(m==='forge')",
    'artifact-controls': b"  if(m==='rep')",
    'manual-controls': b"if(m==='canwu')",
    'talisman-controls': b"if(m==='tryr')",
    'battle-controls': b"if(m==='ba')",
    'tribulation-controls': b"if(m==='tb')",
    'inventory-controls': b"if(m==='mbuy')",
    'character-begin': b"if(m==='begin')",
    'character-shortcuts': b"$('bReset').addEventListener(",
    'breakthrough-controls': b"if(b.id==='bBreak')",
    'seclusion-controls': b"else if(a==='c120'&&capDone())",
    'inventory': b'const pqCount=',
    'battle-injury': b'function wound(',
    'battle-odds': b'const odds=',
    'items': b'const ITEMS=',
    'item-use': b'function useItem(',
    'side-quests': b'function checkQuests(',
    'bag': b'function bagModal(',
    'market': b'function mbuy(',
    'market-menu': b'function shopModal(',
    'core-quality': b'function danQuality(',
    'advanced-items': b"SHOP.push('jcd'",
    'pill-recipes': b'const RECIPES=',
    'pill-menu': b'function alchModal(',
    'talisman-catalog': b'const RUNES=',
    'talisman-crafting': b'function tryRunes(',
    'talisman-menu': b'function talModal(',
    'item-tiers': b'const TIER_IDS=',
    'manual-catalog': b'const GF={',
    'manual-practice': b'function canwu(',
    'manual-menu': b'function gfModal(',
    'artifacts': b'const ABASE=',
    'equipment-effects': b'const artPow=',
    'equipment-menu': b'function artModal(',
    'forging': b'function forge(',
    'artifact-upgrades': b'function enhArt(',
    'forge-menu': b'function qiModal(',
    'ancient-artifacts': b'const ANC=',
    'manual-blood': b'GF.xuesha=',
    'side-quest-menu': b'function questDetail(',
    'battle-skills': b'const SKILL=',
    'battle-intent': b'function nextIntent(',
    'foe-catalog': b'const FOEFIX=',
    'foe-identity': b'function foeInfo(',
    'battle-start': b'function startBattle(',
    'battle-damage': b'const pdmg=',
    'battle-menu': b'function renderBattle(',
    'battle-turn': b'function battleAct(',
    'battle-result': b'function endBattle(',
    'tribulation': b'function startTrib(',
    'tribulation-menu': b'function renderTrib(',
    'tribulation-turn': b'function tribAct(',
    'realm-upper': b"REALMS.push({n:'\xe5\x8c\x96\xe7\xa5\x9e'",
    'foe-names': b'const FOE={',
    'npc-catalog': b'const NPC={',
    'affinity': b'function favAdd(',
    'relation-menu': b'function giveGift(',
    'affinity-events': b'const pf=(start,idx',
    'org-ranks': b'const SRANK=',
    'org-year': b'function orgYear(',
    'org-entry': b'function joinAcad(',
    'org-events': b'function orgPick(',
    'org-contest': b'function dabiRound(',
    'org-exchange': b'function obuy(',
    'org-study': b'function acadExam(',
    'org-base-menu': b'function orgModal(',
    'sect-flight': b'function fleeRoute(',
    'sect-judgment': b'function startJudge(',
    'sect-contacts': b'Object.assign(GIFT,{lu:',
    'org-entry-controls': b'  oexam:()=>',
    'market-tabs': b'  sellart:id=>',
    'sect-dues-controls': b'  ocavepay:id=>',
    'org-controls': b'  opromo:()=>',
    'sect-interrupts': b'function blocked(',
    'manual-extended': b'yunbu:{n:',
    'manual-info': b'function gfInfo(',
    'org-manuals': b'SSHOP.unshift(',
    'org-job-templates': b'const GEN=',
    'org-dues': b'function orgMonth(',
    'breakthrough-items': b'function btPrepItems(',
    'breakthrough-menu': b'function preBreak(',
    'breakthrough-actions': b'btgo:()=>{',
    'manual-upper': b'tianxu:{n:',
    'sect-catalog': b'const SECTS=',
    'sect-manuals': b'const HEAVEN_GF=',
    'sect-entry': b'function sectOk2(',
    'sect-cards': b'function sectCard(',
    'task-rewards': b'function rollRew(',
    'task-board': b'function boardModal(',
    'task-team': b'function taskDetail(',
    'task-settlement': b'function acceptTask(',
    'org-menu': b'orgModal=function(){',
    'org-exit': b'leaveModal=function(){',
    'task-controls': b'const OH2=',
    'travel-contacts': b'Object.assign(GIFT,{ying:',
    'mount-items': b"QSHOP.push({id:'horse'",
    'mount-travel': b'const travelDays=',
    'commission': b'function daiLian(',
    'auction': b'function aucLots(',
    'black-market': b'function blackRisk(',
    'market-services': b'const sm0=shopModal',
    'market-controls': b'  dqty:(id,d)=>',
    'mentor-catalog': b'const SNPC=',
    'sect-mentor': b'const masterId=',
    'mentor-meet': b'for(const [sid,o] of Object.entries(SNPC))',
    'sect-peers': b'const PEER=',
    'peer-support': b'const r0=roster',
    'estate-talents': b'  yuling:{',
    'pets': b'const PETS=',
    'field-dregs': b'function dregField(',
    'pet-growth': b'function evolve2(',
    'estate-items': b'  sd_herb:{',
    'fields': b'const SEEDS=',
    'formations': b'const ZLV=',
    'spirits': b'const LWC=',
    'estate-menu': b'function dfModal(',
    'spirit-record': b'if(ev.lw)',
    'sect-pet-shop': b"if(sid==='yushou')L.unshift({k:'petegg'",
    'academy-formation': b'{const lec=lecture;',
    'estate-actions': b'  lwfuse:()=>',
    'npc-rescue': b'function npcRescue(',
    'mentor-crises': b'const MASTER_CRISIS=',
    'mentor-rescue': b'function masterCrisisWin(',
    'mentor-rescue-menu': b'function openMasterCrisis(',
    'npc-life': b'function npcYear(',
    'npc-news': b'const cg=chuguan;chuguan=',
    'character-races': b'const RACE={',
    'rebirth-snapshot': b'function worldSnap(',
    'rebirth-world': b'function applyWorld(',
    'character-race-select': b'race:id=>{',
    'romance-styles': b'const STYD=',
    'romance-dialogue': b'const BIDS=',
    'romance': b'function romAdj(',
    'partners': b'function daoLoss(',
    'romance-menu': b'Object.assign(OH,{romm:',
    'pet-release': b'function petFree(',
    'pet-release-menu': b'  pfreeok:u=>',
    'formation-plans': b'const ZTU=',
    'craft-books': b'function readBook(',
    'book-access': b'let readMsg=',
    'formation-workshop': b'function zhenModal(',
    'estate-formations': b"if(dfTab!=='zhen')",
    'formation-actions': b'  zcraft:id=>',
    'sect-prepayment': b'function baoRefund(',
    'sect-race': b'const racePromo=',
    'race-affinity': b'function raceFav(',
    'passer-catalog': b'function wnLoad(',
    'passer-help': b'function wnChoose(',
    'passer-encounter': b'function wnEvent(',
    'event-variety': b'const EV_MAT_CAP=',
    'passer-menu': b'function wnList(',
    'mount-catalog': b'const MOUNT=',
    'mounts': b'function curMount(',
    'mount-sources': b'ITEMS.horse.d=',
    'mount-workshop': b'const MCRAFT=',
    'mount-menu': b'function mountTab(',
    'mount-controls': b'  mride:id=>',
    'task-choices': b'function tkChoice(',
    'task-registration': b'function TK(',
    'manual-rewards': b'function gfAdv(',
    'craft-event-xp': b'function craftFixAfter(',
    'craft-time': b'function timedCraft(',
    'save-snapshot': b'function gameSnapshot(',
    'save-resume-tour': b'function restoreTour(',
    'acquaintance-stories': b'function tnChoice(',
    'acquaintance-menu': b'function tnDetail(',
    'qiyu-expand': b'const QY2_AREAS=',
    'pill-grades': b'const PQM=',
    'law-catalog': b'const LAWK=',
    'breakthrough-demon': b'function demon5(',
    'law-mind': b'function xjLossMul(',
    'pet-loyalty': b'function petLoyD(',
    'law-sources': b'function lawHeld(',
    'law-progress': b'function lawProgress(',
    'law-menu': b'function lawSectionHtml(',
    'manual-law': b'fentian:{n:',
    'law-fusion': b'const FUSE={',
    'law-fusion-actions': b'function fuseSectionHtml(',
    'save-validation': b'function saveMissing(',
    'dragon-artifacts': b'const DRG=',
    'pet-molin': b'PETS.molin=',
    'pet-adoption': b'function adoptOrAsk(',
    'law-insight': b'function lawCapped(',
    'story-v2': b'const SV2={};',
    'story-v2-tales': b'const SV2_TALES=',
    'passer-openings': b'const WN_SCENE=',
    'event-flow': b'const ST_MAX=',
    'qiyu-tales': b'const QX_AREAS=',
    'qiyu-realms': b'const QR_EV=',
    'event-canon': b'const EV_RETIRE=',
    'abyss-combat': b"if(k==='fight'&&S){if(curArea?.id==='jiuyou')",
    'abyss-artifacts': b'const JYANC=',
    'quest-abyss-intro': b'{const qm=questModal;questModal=function(tab){qm(tab)',
    'abyss-boss-combat': b"if(k==='fight'&&S&&curArea?.id==='jiuyou'&&curEv)",
    'abyss-cultivation': b'{const r0=rate;rate=function(){return r0.apply(this,arguments)*(S&&S.flags',
    'quest-abyss-update': b'{const qm=questModal;questModal=function(tab){jyEndAdd()',
    'save-ranges': b'{const sm=saveMissing;',
    'mode-resume': b'if(S&&S.fate&&S.needMode)',
    'race-cultivation': b'{const r0=rate;rate=function(){return r0.apply(this,arguments)*(S&&S.race',
    'alchemy': b'const DKS=',
    'alchemy-log': b'const DKLOG_MAX=',
    'talisman-grades': b'const FUD0=',
    'tracing': b'const FUS=',
    'org-cave-menu': b'function sectIntro(',
    'breakthrough-limit': b'{const bt=breakThrough;',
    'spring': b'const YLN=',
    'slot-layout': b'const SLOT_MAX=',
    'slot-storage': b'function writeSlot(',
    'slot-metadata': b'function readSlotMeta(',
    'slot-migration': b'function initSlots(',
    'save-load': b'function loadSave(',
    'save-codec': b'function dec(t){',
    'save-menu': b'function saveModal(',
    'slot-actions': b'slsw:(id,n)=>{',
    'save-transfer': b'imok:()=>{if(!imPend)',
    'quest-progress': b'function xtClaimable(',
    'quest-menu': b'function questModal(',
    'quest-finale': b'function jiuyouFinaleModal(',
    'quest-bar': b'function renderMqBar(',
    'quest-controls': b'  xtclaim:id=>',
    'save-start': b'function start(d){',
    'personal-stories': b'const PERSONAL_STORIES=',
    'relationships': b'function setRelationship(',
    'personal-meeting': b'function personalMeet(',
    'arc-requirements': b'function arcGate(',
    'arc-meeting': b'function arcMeet(',
    'arc-menu': b'const prevRelDetailForArcs =',
    'commission-board': b'const WT_SLOTS=',
    'abyss-calm-sand': b'const ZXSHA_DEF=',
    'save-bootstrap': b'window.claude?.hot?.snapshot?.',
    'mode-selection': b'let modeSel =',
    'mode-menu': b'function openModePick(',
    'mode-controls': b"if (m === 'mode_select')",
    'org-exchange-feedback': b'function showExchPop(',
    'manual-requirements': b'function gfChNeed(',
    'immortal-sets': b'var XSN=',
    'set-effects': b"if(k==='fight'&&xsN('qm')",
    'dragon-migration': b'function xsMigrate(',
    'set-market': b'function xsPool(',
    'set-events': b"else if(t==='xhjia')",
    'supply-choices': b'const tripSupplyChoices=',
    'story-rewards': b'const RT_STAGE=',
    'night-home': b'const night_home_open = ',
    'night-north': b'const night_north_open = ',
    'night-hills': b'const hillTales = ',
    'field-tales': b'const fieldWindow = ',
    'home': b'function h2Render(',
    'pages': b'function pgShell(',
    'pages-life': b'function pgEstate(',
    'pages-sect': b'function pgJoin(',
    'nav': b'function navBack(',
    'pages-event': b'function pgScene(',
    'pages-act': b'function pgAct(',
    'places': b'const PLACE={',
    'guardians': b'const GUARD={',
    'scene-art': b'const LW_ART={',
    'realm-words': b'const rxField=',
    'three-worlds': b'function threeGate(',
    'sky-school': b'function realmCard(',
    'sky-dockets': b'const hallCases=',
    'sky-road': b'const skySeries=',
    'sky-realms': b'const skyAtlas=',
    'sky-nine': b'skyAtlas[2]=',
    'sky-scenes': b'const skyScenes=',
    'device-tips': b'const TIPV={',
}
SYSTEM_MARKERS = [f'/* @jx:systems/{name} */\n'.encode() for name in SYSTEM_ANCHORS]
SYSTEM_TOKEN = re.compile(rb'^/\* @jx:systems/[^\n]+ \*/\n', re.M)


def system_scripts(template, directory):
    if SYSTEM_TOKEN.findall(template) != SYSTEM_MARKERS:
        raise ValueError('系統標記缺漏、重複或錯序')
    actual = {p.stem for p in directory.glob('*.js')}
    if actual != set(SYSTEM_ANCHORS):
        raise ValueError(f'系統檔缺漏或未登記 {sorted(actual ^ set(SYSTEM_ANCHORS))}')
    scripts = {}
    for name, marker in zip(SYSTEM_ANCHORS, SYSTEM_MARKERS):
        raw = (directory / f'{name}.js').read_bytes()
        raw.decode('utf-8')
        if (not raw.endswith(b'\n') or b'</script' in raw.lower() or b'/* @jx:' in raw
                or raw.count(SYSTEM_ANCHORS[name]) != 1):
            raise ValueError(f'{name}.js 系統宣告或檔案邊界錯誤')
        scripts[marker] = raw
    packed = SYSTEM_TOKEN.sub(lambda match: scripts[match[0]], template)
    if any(packed.count(anchor) != 1 for anchor in SYSTEM_ANCHORS.values()):
        raise ValueError('系統宣告重複或模板殘留程式')
    return packed


def pack(source):
    """只讀取開發來源，無須先有發布檔。"""
    template = (source / 'game.html.in').read_bytes()
    if template.count(MARKER) != 1 or re.search(rb'^[ \t]*wnLoad\s*\(', template, re.M):
        raise ValueError('模板中的過客標記必須唯一，且不得保留內嵌名單')
    if template.count(STORY_MARKER) != 1 or REGISTRATION.search(template):
        raise ValueError('模板中的劇情標記必須唯一，且不得保留內嵌劇情')
    template = system_scripts(template, source / 'systems')
    template = legacy_scripts(template, source)
    template = event_scripts(template, source / 'events')
    calls = npc_calls((source / 'npcs.txt').read_text(encoding='utf-8'))
    return template.replace(MARKER, calls).replace(STORY_MARKER, story_scripts(source / 'stories'))


def boundaries(raw):
    """依目前版本的唯一標記定位，遇到不符的資料版本就停止。"""
    lines = raw.splitlines(keepends=True)
    npcs = [i for i, line in enumerate(lines) if line.startswith(b'wnLoad(')]
    if len(npcs) != 10 or npcs != list(range(npcs[0], npcs[0] + 10)):
        raise ValueError('NPC 註冊段落有變動，請重新確認順序')
    scenes = [(i, m[1].decode()) for i, line in enumerate(lines)
              if (m := re.match(rb'^CHAR_ARCS\.(\w+)\s*=\s*\[', line))]
    if [name for _, name in scenes] != HEROES:
        raise ValueError('角色劇情清單或順序有變動')
    ends = [i for i, line in enumerate(lines)
            if line.startswith('/* v17.5：專屬劇情接回'.encode())]
    if len(ends) != 1:
        raise ValueError('劇情結束標記缺少或重複')
    cuts = [0, npcs[0], npcs[-1] + 1, *(i for i, _ in scenes), ends[0], len(lines)]
    if any(a >= b for a, b in zip(cuts, cuts[1:])):
        raise ValueError('區段不完整')
    return [b''.join(lines[a:b]) for a, b in zip(cuts, cuts[1:])]


def split(raw, directory):
    parts = boundaries(raw)
    directory.mkdir()
    for name, data in zip(ORDER, parts, strict=True):
        (directory / name).write_bytes(data)


def assemble(directory):
    if {p.name for p in directory.iterdir()} != set(ORDER):
        raise ValueError('缺少分檔或有未列入的檔案')
    parts = [(directory / name).read_bytes() for name in ORDER]
    raw = b''.join(parts)
    if boundaries(raw) != parts:
        raise ValueError('分檔內容或邊界錯置')
    return raw


def check():
    original = (ROOT / 'index.html').read_bytes()
    packaged = pack(ROOT / 'src')
    if packaged != original:
        raise ValueError('src 打包結果與 index.html 不符，請核對兩者差異')
    print('PASS 從過客、18 人劇情、事件、任務、系統及模板打包，與發布檔逐位元組相同', flush=True)
    with TemporaryDirectory() as tmp:
        folder = Path(tmp) / 'parts'
        split(packaged, folder)
        rebuilt = assemble(folder)
    if original != rebuilt:
        raise ValueError('重組前後內容不一致')
    print(f'PASS {len(ORDER)} 段重組逐位元組相同，SHA-256 {sha256(rebuilt).hexdigest()}', flush=True)
    return rebuilt


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    commands.add_parser('check')
    commands.add_parser('pack').add_argument('output', type=Path)
    commands.add_parser('split').add_argument('directory', type=Path)
    join = commands.add_parser('join')
    join.add_argument('directory', type=Path)
    join.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.action == 'check':
        check()
    elif args.action == 'split':
        split((ROOT / 'index.html').read_bytes(), args.directory)
    else:
        result = pack(ROOT / 'src') if args.action == 'pack' else assemble(args.directory)
        with args.output.open('xb') as f:
            f.write(result)
