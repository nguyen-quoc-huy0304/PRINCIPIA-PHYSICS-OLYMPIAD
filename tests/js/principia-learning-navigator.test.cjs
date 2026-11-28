'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.resolve(__dirname, '../../assets/js/principia-learning-navigator.js'), 'utf8');

function createNavigator(seed = {}) {
  const values = new Map([['principia_learning_navigator_v1', JSON.stringify(seed)]]);
  const listeners = {};
  class CustomEvent { constructor(type, options = {}) { this.type = type; this.detail = options.detail; } }
  const window = { addEventListener(type, callback) { listeners[type] = callback; }, dispatchEvent() {} };
  const localStorage = { getItem(key) { return values.get(key) || null; }, setItem(key, value) { values.set(key, String(value)); } };
  const context = {
    window, localStorage, CustomEvent, Object, Array, Number, String, Math, Date, Set, JSON,
    document: { readyState:'complete', getElementById(){return null;}, querySelector(){return null;}, addEventListener(){}, body:{ appendChild(){}, }, createElement(){ return { setAttribute(){}, addEventListener(){}, appendChild(){}, }; } },
    MutationObserver: class { observe(){} }, console
  };
  vm.runInNewContext(source, context);
  return { api:window.PrincipiaLearningNavigator, values, listeners };
}

test('knowledge map exposes a connected prerequisite graph', () => {
  const { api } = createNavigator();
  const topics = api.topics();
  assert.ok(topics.length >= 12);
  assert.ok(topics.some(topic => topic.id === 'newton' && topic.prereq.includes('vectors')));
  assert.ok(topics.every(topic => topic.prereq.every(id => topics.some(parent => parent.id === id))));
});

test('assessment records are validated and mastery needs repeated evidence', () => {
  const { api } = createNavigator();
  assert.throws(() => api.recordAssessment('unknown', true), /Unknown/);
  assert.throws(() => api.recordAssessment('vectors', 1), /boolean/);
  assert.throws(() => api.recordAssessment('vectors', true, 4), /Confidence/);
  assert.equal(api.evidenceFor('vectors').mastery, 0);
  api.recordAssessment('vectors', true, 3, 100);
  assert.equal(api.evidenceFor('vectors').mastery, 100);
  assert.equal(api.evidenceFor('vectors').attempts, 1);
});

test('daily plan respects supported time budgets and produces measurable tasks', () => {
  const { api } = createNavigator();
  for (const minutes of [15, 30, 45, 60, 90]) {
    const tasks = api.dailyPlan(minutes);
    assert.ok(tasks.length >= 1 && tasks.length <= 3);
    assert.equal(tasks.reduce((sum, task) => sum + task.minutes, 0), minutes);
    assert.ok(tasks.every(task => task.check && task.topicId));
  }
  assert.throws(() => api.dailyPlan(14), /Daily goal/);
});

test('learner profile reports evidence rather than fixed learning styles', () => {
  const { api } = createNavigator();
  api.recordAssessment('vectors', true, 3, 100);
  api.recordAssessment('vectors', false, 1, 200);
  const profile = api.profile();
  assert.equal(profile.attempts, 2);
  assert.equal(profile.assessed, 1);
  assert.equal(profile.strong, 0);
  assert.equal(profile.weak, 1);
});

test('module is loaded after the learning coach and exposes its launcher', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8');
  assert.ok(html.indexOf('principia-learning-orchestrator.js') < html.indexOf('principia-learning-navigator.js'));
  assert.match(source, /principiaLearningNavigatorEntry/);
});
