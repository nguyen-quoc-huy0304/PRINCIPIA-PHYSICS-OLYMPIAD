/* PRINCIPIA — validate and normalize resumable Olympic exam drafts. */
(() => {
  'use strict';
  const STORAGE_KEY = 'principia_olympic_exam_draft_v1';
  const MAX_QUESTIONS = 500, MAX_CHOICES = 12, MAX_QUESTION_LENGTH = 4000, MAX_OPTION_LENGTH = 1000, MAX_GRAPH_POINTS = 500, MAX_DURATION_MS = 180 * 60 * 1000;
  const isRecord = value => !!value && typeof value === 'object' && !Array.isArray(value);
  const boundedText = (value, limit, fallback = '') => typeof value === 'string' ? value.slice(0, limit) : fallback;
  function safeImage(value) {
    if (typeof value !== 'string' || value.length > 2048) return '';
    const trimmed = value.trim();
    return /^https:\/\/[^\s"'<>]+$/i.test(trimmed) || /^\/(?!\/)[^\s"'<>]*$/.test(trimmed) ? trimmed : '';
  }
  function sanitizeGraph(value) {
    if (!isRecord(value) || !Array.isArray(value.points) || value.points.length < 2 || value.points.length > MAX_GRAPH_POINTS) return null;
    const points = value.points.map(point => Array.isArray(point) && point.length >= 2 ? [Number(point[0]), Number(point[1])] : null)
      .filter(point => point && point.every(Number.isFinite));
    if (points.length < 2) return null;
    return { points, xLabel: boundedText(value.xLabel, 80, 'x'), yLabel: boundedText(value.yLabel, 80, 'y') };
  }
  function sanitizeQuestion(value) {
    if (!isRecord(value) || typeof value.q !== 'string' || !value.q.trim() || value.q.length > MAX_QUESTION_LENGTH) return null;
    if (!Array.isArray(value.a) || value.a.length < 2 || value.a.length > MAX_CHOICES || !value.a.every(option => typeof option === 'string' && option.trim() && option.length <= MAX_OPTION_LENGTH)) return null;
    if (!Number.isInteger(value.correct) || value.correct < 0 || value.correct >= value.a.length) return null;
    const question = { q: value.q, a: value.a.slice(), correct: value.correct, topic: boundedText(value.topic, 200, 'Chưa phân loại'), path: boundedText(value.path, 1000, ''), kind: boundedText(value.kind, 32, 'quiz') };
    const image = safeImage(value.image), graph = sanitizeGraph(value.graph);
    if (image) question.image = image;
    if (graph) question.graph = graph;
    return question;
  }
  function sanitizeAnswers(value, questions) {
    if (!isRecord(value)) return null;
    const answers = Object.create(null);
    for (const [key, choice] of Object.entries(value)) {
      if (!/^(0|[1-9]\d*)$/.test(key)) continue;
      const index = Number(key);
      if (index >= questions.length || !Number.isInteger(choice) || choice < 0 || choice >= questions[index].a.length) continue;
      answers[index] = choice;
    }
    return answers;
  }
  function sanitizeMarks(value, questions) {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    return value.filter(index => Number.isInteger(index) && index >= 0 && index < questions.length && !seen.has(index) && seen.add(index));
  }
  function sanitizeDraft(value, now = Date.now()) {
    if (!isRecord(value) || value.submitted === true || !Array.isArray(value.questions) || value.questions.length < 1 || value.questions.length > MAX_QUESTIONS) return null;
    const questions = value.questions.map(sanitizeQuestion);
    if (questions.some(question => !question)) return null;
    const answers = sanitizeAnswers(value.answers, questions);
    if (!answers) return null;
    const startedAt = value.startedAt, end = value.end, currentTime = Number(now);
    if (typeof startedAt !== 'number' || typeof end !== 'number' || !Number.isFinite(startedAt) || !Number.isFinite(end) || !Number.isFinite(currentTime) || startedAt <= 0 || end <= currentTime || end <= startedAt || end - startedAt > MAX_DURATION_MS) return null;
    const currentIndex = Number.isInteger(value.currentIndex) ? Math.min(questions.length - 1, Math.max(0, value.currentIndex)) : 0;
    return { questions, answers, marked: sanitizeMarks(value.marked, questions), end, startedAt, submitted: false, submitting: false, topic: boundedText(value.topic, 200, 'Luyện Olympic'), warned5: value.warned5 === true, warned1: value.warned1 === true, currentIndex };
  }
  const api = Object.freeze({ STORAGE_KEY, MAX_QUESTIONS, MAX_CHOICES, sanitizeQuestion, sanitizeDraft });
  if (typeof window !== 'undefined') window.PrincipiaExamDrafts = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();