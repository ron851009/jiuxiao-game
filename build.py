"""九霄第 2 階段。從 src 打包單一 HTML，不改來源，不覆寫既有目錄或輸出檔。"""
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
NPC_DIGEST = '70b4153f28b46ee8af565d5dae5ed1ae5486df6a0e76e0dbbd56b628b4756031'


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
        raise ValueError('角色劇情標題或順序與舊存檔基準不一致')
    return b''.join(scripts)


def pack(source):
    """只讀取開發來源，無須先有發布檔。"""
    template = (source / 'game.html.in').read_bytes()
    if template.count(MARKER) != 1 or re.search(rb'^[ \t]*wnLoad\s*\(', template, re.M):
        raise ValueError('模板中的過客標記必須唯一，且不得保留內嵌名單')
    if template.count(STORY_MARKER) != 1 or REGISTRATION.search(template):
        raise ValueError('模板中的劇情標記必須唯一，且不得保留內嵌劇情')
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
    print('PASS 從過客、18 人劇情及模板打包，與發布檔逐位元組相同', flush=True)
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
