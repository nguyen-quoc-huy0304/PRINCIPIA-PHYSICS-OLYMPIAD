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

test('advanced formula supplement has 123 unique documented equations and is loaded first',()=>{
  const advanced=fs.readFileSync('assets/js/principia-advanced-formulas.js','utf8');
  const match=advanced.match(/window\.PrincipiaAdvancedFormulaRows = (\[[\s\S]*\]);/);
  assert.ok(match,'advanced formula data is exported');
  const rows=JSON.parse(match[1]);
  assert.equal(rows.length,123);
  assert.equal(new Set(rows.map(row=>row[0])).size,rows.length);
  for(const row of rows){
    assert.equal(row.length,7);
    for(const field of row) assert.equal(typeof field,'string');
    assert.ok(row.every(Boolean));
  }
  const html=fs.readFileSync('index.html','utf8');
  assert.ok(html.indexOf('principia-advanced-formulas.js') < html.indexOf('principia-physics-reference.js'));
});

test('complete formula catalog combines 108 base, 153 expanded and 123 advanced rows without duplicate IDs',()=>{
  const advanced=fs.readFileSync('assets/js/principia-advanced-formulas.js','utf8');
  const advancedRows=JSON.parse(advanced.match(/window\.PrincipiaAdvancedFormulaRows = (\[[\s\S]*\]);/)[1]);
  const groupBlock=src.slice(src.indexOf('const groups = ['),src.indexOf('const phenomena = ['));
  const baseIds=[...groupBlock.matchAll(/\['([a-z0-9-]+)','/g)].map(match=>match[1]);
  const expandedMatch=src.match(/const expandedFormulaRows = (\[[\s\S]*?\]);\n  const expandedFormulas/);
  assert.ok(expandedMatch);
  const expandedRows=JSON.parse(expandedMatch[1]);
  const ids=[...baseIds,...expandedRows.map(row=>row[0]),...advancedRows.map(row=>row[0])];
  assert.equal(baseIds.length,108);
  assert.equal(expandedRows.length,153);
  assert.equal(advancedRows.length,123);
  assert.equal(ids.length,384);
  assert.equal(new Set(ids).size,384);
  assert.match(src,/\.\.\.expandedFormulas,\.\.\.advancedFormulas/);
  assert.match(src,/const advancedFormulas = Array\.isArray\(window\.PrincipiaAdvancedFormulaRows\)/);
  assert.match(src,/384 công thức/);
});

const vm=require('node:vm');
function createReferenceApi(){
  const context={window:null,document:{readyState:'loading',addEventListener(){}}};
  context.window=context;
  vm.runInNewContext(fs.readFileSync('assets/js/principia-advanced-formulas.js','utf8'),context);
  vm.runInNewContext(src,context);
  return context.PrincipiaPhysicsReference;
}

test('formula and phenomenon search support Vietnamese without diacritics and retain group filters',()=>{
  const api=createReferenceApi();
  const accented=api.search('con lắc','waves','formula').map(item=>item.id);
  const unaccented=api.search('con lac','waves','formula').map(item=>item.id);
  assert.deepEqual(unaccented,accented);
  assert.ok(unaccented.includes('pendulum-period'));
  const phenomenon=api.search('roi tu do','mechanics','phenomenon');
  assert.ok(phenomenon.some(item=>item.name==='rơi tự do'));
  assert.equal(api.search('con lac','optics','formula').length,0);
});
