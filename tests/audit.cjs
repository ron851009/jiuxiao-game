// 從儲存庫根目錄執行。僅讀取本機來源與發布檔，不執行遊戲。
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const acorn = require('acorn');
const scope = require('eslint-scope');

// 依原打包器展開資料，逐行保存所屬來源，讓共用作用域及不完整片段可一起分析。
const data = execFileSync('python', ['-B', '-c', String.raw`
import build as b, json
from pathlib import Path
from collections import Counter
src = Path('src')
html = b.pack(src)
if html != Path('index.html').read_bytes():
    raise ValueError('請先核對發布檔')
template = 'game.html.in'
parts, owners, seen = [], [], Counter()
def add(name, raw):
    parts.append(raw)
    owners.extend([name] * raw.count(b'\n'))
def emit(name):
    seen[name] += 1
    add(name, (src/name).read_bytes())
for line in (src/template).read_bytes().splitlines(True):
    if line == b.MARKER:
        seen['npcs.txt'] += 1
        add('npcs.txt', b.npc_calls((src/'npcs.txt').read_text(encoding='utf8')))
    elif line == b.STORY_MARKER:
        for hero in b.HEROES:
            emit('stories/'+hero+'.js')
    elif line == b.TASK_MARKER:
        for key in {k for group in b.TASK_BATCHES for k, _ in group}:
            seen['tasks/'+key+'.txt'] += 1
        add('tasks/*', b.task_calls(src/'tasks'))
    elif line.startswith(b'/* @jx:'):
        emit(line.decode().split(':',1)[1].split()[0]+'.js')
    else:
        add(template, line)
seen[template] += 1
files = {p.relative_to(src).as_posix() for p in src.rglob('*') if p.is_file()}
if set(seen) != files or any(n != 1 for n in seen.values()):
    raise ValueError((files ^ set(seen), [k for k,n in seen.items() if n!=1]))
if b''.join(parts) != html:
    raise ValueError('展開結果不符')
print(json.dumps(dict(owners=owners, files=sorted(files))))
`], {maxBuffer: 8 * 1024 * 1024});
const {owners, files} = JSON.parse(data);
const html = fs.readFileSync('index.html', 'utf8');
const content = new Map();
for (const file of files) {
  const raw = fs.readFileSync('src/' + file, 'utf8');
  assert(!content.has(raw), '檔案完全相同：' + content.get(raw) + ' / ' + file);
  content.set(raw, file);
}
const edges = new Map(), declarations = [], duplicates = [], external = new Set();
const handlers = Object.create(null);
const sources = Object.create(null);
function scan(html, baseline = false) {
  const record = (key, node, code, owner) => {
    (sources[key] ??= []).push(code.slice(node.start, node.end));
    if (!baseline) (handlers[key] ??= []).push(owner(node));
  };
  let scripts = 0;
  for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    scripts++;
    const offset = html.slice(0, match.index + match[0].indexOf('>')).split('\n').length - 1;
    const owner = node => owners[offset + node.loc.start.line - 1];
    const ast = acorn.parse(match[1], {ecmaVersion: 2022, locations: true, ranges: true});
    // OH 是以物件屬性分派的按鈕事件，單靠變數作用域無法發現同名覆寫。
    function visit(node) {
      if (!node || !node.type) return;
      let objects = [];
      if (node.type === 'VariableDeclarator' && node.id.name === 'OH') objects = [node.init];
      if (node.type === 'AssignmentExpression' && node.left.object?.name === 'OH' &&
          !node.left.computed) record(node.left.property.name, node, match[1], owner);
      if (node.type === 'CallExpression' && node.callee.object?.name === 'Object' &&
          node.callee.property?.name === 'assign' && node.arguments[0]?.name === 'OH') {
        objects = node.arguments.slice(1);
      }
      for (const arg of objects) {
        for (const prop of arg?.properties || []) {
          if (!prop.key || prop.computed) continue;
          const key = prop.key.name ?? prop.key.value;
          record(key, prop, match[1], owner);
        }
      }
      for (const value of Object.values(node)) {
        if (Array.isArray(value)) value.forEach(visit);
        else if (value?.type) visit(value);
      }
    }
    visit(ast);
    if (baseline) continue;
    const analysis = scope.analyze(ast, {ecmaVersion: 2022, sourceType: 'script', optimistic: true});
    for (const ref of analysis.globalScope.through) external.add(ref.identifier.name);
    for (const frame of analysis.scopes) {
      for (const variable of frame.variables) {
        const ids = variable.identifiers;
        if (!ids.length) continue;
        const to = owner(ids[0]);
        if (ids.length > 1) duplicates.push([variable.name, ids.map(owner)]);
        if (frame.type === 'global' || frame.block === ast.body[0]) declarations.push([to, variable.name]);
        for (const ref of variable.references) {
          const from = owner(ref.identifier);
          if (from === to) continue;
          const key = from + ' -> ' + to;
          if (!edges.has(key)) edges.set(key, new Set());
          edges.get(key).add(variable.name);
        }
      }
    }
  }
  return scripts;
}
const scripts = scan(html);
// 每一對依原有登記順序列出可辨識的程式片段。同檔內互換也應要求複查。
function checkOverrides(table) {
  // 這些兩次登記的處理函式已逐一比對 test.84 版，新增登記或改變順序仍會擋下。
  const expected = {
    btuse: ['if(!canBreak())return', 'bkPv=1'],
    bup: ['bup:()=>{bloodUp()', 'return b0(...A)'],
    echoBack: ['modal(echoBack)', 'if(h2On&&navStack.length)'],
    exaff: ['!exAff;shopModal2()', 'window.localStorage.setItem'],
    h2back: ['if(k)h2Show(k)', 'if(!k)return navBack()'],
    jyend: ['JIUYOU_ENDINGS.find', 'j0.apply(this,arguments)'],
    opay: ['payDues();save()', "if(!on('shopModal2'))"],
    pcareb: ['()=>dfModal()', 'h2On&&navStack'],
    svback: ['if(creating)creation(inherit,true)', 'creation(inherit,true):navBack()'],
    title: ['title:id=>{S.title=', 'return t0(...A)'],
    wtacc: ['const w=wtS()', "pgWt=''"],
    ocare: ['careBuy(y)', 'careBuyRisk(n,y)'],
    hcare: ['careBuy(y)', 'careBuyRisk(n,y)'],
    pcare: ['()=>careModal()', 'careCtx=null'],
    pcarey: ['careModal()', 'careRedraw()'],
    pcarex: ['careModal()', 'careRedraw()'],
    padopt: ["adopt('icejiao'", 'po(id)'],
    zbuild: ['dfModal()', 'zhenModal()'],
    obuy: ['obuy(i);save()', 'shopList()[i]'],
    obaob: ['orgModal()', 'caveModal()']
  };
  const repeated = Object.keys(table).filter(key => table[key].length > 1).sort();
  assert.deepEqual(repeated, Object.keys(expected).sort(), 'OH 重複清單改變，請檢查按鈕及更新驗收紀錄');
  for (const key of repeated) {
    assert.equal(table[key].length, 2, key + ' 登記次數改變');
    expected[key].forEach((token, i) => {
      assert(table[key][i].includes(token), key + ' 第 ' + (i + 1) + ' 次登記內容或順序改變');
    });
  }
  return repeated;
}
const reviewedOverrides = checkOverrides(sources);
const changedHandlers = [];
if (process.argv[2]) {
  const current = {...sources};
  for (const key of Object.keys(sources)) delete sources[key];
  scan(fs.readFileSync(process.argv[2], 'utf8'), true);
  for (const key of new Set([...Object.keys(current), ...Object.keys(sources)])) {
    if (JSON.stringify(current[key]) !== JSON.stringify(sources[key])) changedHandlers.push(key);
  }
}
const links = Object.fromEntries([...edges].sort(([a], [b]) => a.localeCompare(b, 'en'))
  .map(([key, names]) => [key, [...names].sort()]));
const inventory = {bySource: {}, links: edges.size, templateUsers: 0, stateUsers: 0};
for (const file of files) {
  const group = file.split('/')[0];
  inventory.bySource[group] = (inventory.bySource[group] || 0) + 1;
}
for (const [pair, names] of edges) {
  if (!pair.endsWith(' -> game.html.in')) continue;
  inventory.templateUsers++;
  if (names.has('S')) inventory.stateUsers++;
}
console.log(JSON.stringify({files: files.length, scripts, inventory, duplicates, external: [...external].sort(),
  reviewedOverrides, changedHandlers: process.argv[2] ? changedHandlers : null, handlers, declarations, links}, null, 2));
