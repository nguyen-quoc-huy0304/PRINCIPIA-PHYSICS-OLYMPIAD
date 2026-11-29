const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync('assets/js/principia-physics-reference.js','utf8');

test('physics reference contains broad formula and phenomenon catalogs',()=>{
  assert.match(src,/const groups/);
  assert.match(src,/const phenomena/);
  assert.ok((src.match(/\['[a-z0-9-]+','/g)||[]).length>=80);
  assert.match(src,/const formulas=\[\.\.\.groups\.flatMap/);
  assert.match(src,/phenomena\.filter/);
});

test('formula entries document meanings and applicability conditions',()=>{
  assert.match(src,/conditions/);
  assert.match(src,/meaning/);
  assert.match(src,/Điều kiện/);
});

test('reference UI is searchable, filterable and safe from dynamic code execution',()=>{
  assert.match(src,/data-search/);
  assert.match(src,/data-group/);
  assert.match(src,/textContent/);
  assert.doesNotMatch(src,/eval\s*\(|new Function/);
});

test('expanded physics formula catalog contains 153 unique, fully documented entries',()=>{
  const match=src.match(/const expandedFormulaRows = (\[[\s\S]*?\]);\n  const expandedFormulas/);
  assert.ok(match,'expanded formula rows are embedded as JSON data');
  const rows=JSON.parse(match[1]);
  assert.equal(rows.length,153);
  assert.equal(new Set(rows.map(row=>row[0])).size,rows.length);
  for(const row of rows){
    assert.equal(row.length,7);
    for(const field of row) assert.equal(typeof field,'string');
    assert.ok(row[0]&&row[1]&&row[3]&&row[4]&&row[5]&&row[6]);
  }
});
