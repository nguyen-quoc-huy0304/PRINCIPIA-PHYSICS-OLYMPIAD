'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const suite = fs.readFileSync('assets/js/principia-learning-suite.js', 'utf8');
const index = fs.readFileSync('index.html', 'utf8');
const drafts = require('../../assets/js/principia-exam-drafts.js');
test('exam draft validator loads before the Olympic learning suite', () => { const coreScript = index.indexOf('principia-exam-drafts.js'); const suiteScript = index.indexOf('principia-learning-suite.js'); assert.ok(coreScript >= 0 && suiteScript > coreScript); });
test('Olympic exam question selection validates and normalizes Rust results', () => { assert.match(suite, /draftCore\.sanitizeQuestion/); assert.match(suite, /normalized\.some\(question=>!question\)/); assert.equal(drafts.MAX_CHOICES, 12); });
test('saved and persisted Olympic drafts pass through the bounded validator', () => { assert.match(suite, /draftCore\.sanitizeDraft\(JSON\.parse\(raw\),Date\.now\(\)\)/); assert.match(suite, /draftCore\.sanitizeDraft\(\{\.\.\.exam,submitting:false\},Date\.now\(\)\)/); assert.match(suite, /Invalid Olympic exam draft/); });
test('expired valid Olympic drafts are immediately auto-submitted on resume', () => {
  assert.match(suite, /exam\.end<=Date\.now\(\)\)\{submitExam\(true\);return\}/);
  assert.match(suite, /clock\(Math\.max\(0,draft\.end-Date\.now\(\)\)\)/);
  assert.match(suite, /currentExam\.submitting=false;\s*saveExamDraft\(\)/);
});
