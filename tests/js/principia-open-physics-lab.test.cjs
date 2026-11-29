const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = 'vendor/bn-lab-simulations/src/experiments';
const source = fs.readFileSync('assets/js/principia-open-physics-lab.js', 'utf8');
test('MIT physics lab includes all 40 upstream experiment modules', () => {
  const index = fs.readFileSync(path.join(root, 'index.js'), 'utf8');
  const imports = [...index.matchAll(/import\s+\w+\s+from\s+'\.\/([^']+)'/g)];
  assert.equal(imports.length, 40);
  for (const [, file] of imports) assert.ok(fs.existsSync(path.join(root, file)), file);
});
test('PRINCIPIA lab registers experiments and mounts with lifecycle controls', () => {
  assert.match(source, /register\(experiments\)/);
  assert.match(source, /active = mount\(/);
  assert.match(source, /active\.destroy\(\)/);
  assert.match(source, /active\.pause\(\)/);
  assert.match(source, /active\??\.reset\(\)/);
  assert.match(source, /previousCanvas\.cloneNode\(false\)/);
});
test('MIT attribution and third-party notices are preserved', () => {
  assert.ok(fs.existsSync('vendor/bn-lab-simulations/LICENSE'));
  assert.ok(fs.existsSync('vendor/bn-lab-simulations/THIRD_PARTY_NOTICES.md'));
});
test('all vendored experiments resolve and expose runnable model factories', async () => {
  const { experiments } = await import('../../vendor/bn-lab-simulations/src/experiments/index.js');
  assert.equal(experiments.length, 40);
  for (const experiment of experiments) {
    assert.equal(typeof experiment.id, 'string');
    assert.equal(typeof experiment.make, 'function');
  }
});
