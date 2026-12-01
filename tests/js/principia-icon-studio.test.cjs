const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

test('icon studio and live icon registry stay inactive in the restored baseline', () => {
  const index = read('index.html');
  assert.doesNotMatch(index, /principia-icon-studio\.css/);
  assert.doesNotMatch(index, /principia-(?:live-icons|icon-studio)\.js/);
});

test('custom image icons and PRINCIPIA brand assets are preserved', () => {
  const runtime = read('assets/js/principia-live-icons.js');
  const index = read('index.html');
  const app = read('assets/js/app-part-02.js');

  assert.match(runtime, /node\.querySelector\('\:scope > \.nav-default-icon'\)/);
  assert.match(runtime, /node\.querySelector\('\.pr-live-icon,svg,img'\)/);
  assert.match(index, /href="\/assets\/images\/principia-logo-round\.svg"/);
  assert.match(app, /PRINCIPIA_LOGO_URI\s*=\s*"\/assets\/images\/principia-logo-round\.svg"/);
});

test('reference animation engines and styles are connected to the live app', () => {
  const index = read('index.html');
  assert.match(index, /anime-4\.5\.0\.umd\.min\.js/);
  assert.match(index, /principia-reference-motion\.js/);
  assert.match(index, /principia-reference-ui\.js/);
  assert.match(index, /principia-kinetic-ui\.js/);
  assert.match(index, /principia-delight-motion\.js/);
  assert.match(index, /principia-delight-motion\.css/);
  assert.match(index, /principia-visual-system\.css/);
  assert.match(index, /principia-delight-motion\.css/);
  assert.match(index, /principia-kinetic-ui\.css/);
});
