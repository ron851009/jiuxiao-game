"""九霄第 0 階段。以位元組拆合，不改來源，不覆寫既有目錄或輸出檔。"""
import argparse
from hashlib import sha256
from pathlib import Path
import re
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
HEROES = ('han su lin lu qin lian xu ying huamian mowen guyan helian '
          'yuejian aman fangcun xieqx hongxiao wuming').split()
ORDER = ['start.part', 'npcs.part', 'middle.part',
         *(f'story-{name}.part' for name in HEROES), 'end.part']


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
    with TemporaryDirectory() as tmp:
        folder = Path(tmp) / 'parts'
        split(original, folder)
        rebuilt = assemble(folder)
    if original != rebuilt:
        raise ValueError('重組前後內容不一致')
    print(f'PASS {len(ORDER)} 段重組逐位元組相同，SHA-256 {sha256(rebuilt).hexdigest()}', flush=True)
    return rebuilt


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    commands.add_parser('check')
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
        result = assemble(args.directory)
        with args.output.open('xb') as f:
            f.write(result)
