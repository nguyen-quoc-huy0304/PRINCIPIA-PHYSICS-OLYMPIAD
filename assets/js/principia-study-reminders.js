/* PRINCIPIA — daily study reminders; timers run only while the site is open. */
(function () {
  'use strict';
  const STORAGE_KEY = 'principia_study_reminders_v1';
  const DEFAULTS = Object.freeze({ enabled: false, time: '19:00', lastSentDate: '' });
  const TITLE = 'PRINCIPIA · Nhắc học';
  const BODY = 'Đến giờ ôn tập. Hãy xem lại thẻ đến hạn hoặc hoàn thành một thử thách khoa học.';

  function parseTime(value) {
    if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) return null;
    const parts = value.split(':').map(Number), hours = parts[0], minutes = parts[1];
    return hours <= 23 && minutes <= 59 ? Object.freeze({ hours, minutes }) : null;
  }
  function dateKey(date) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }
  function nextReminderAt(now, time) {
    const parsed = parseTime(time), current = now instanceof Date ? new Date(now.getTime()) : new Date(now);
    if (!parsed || !Number.isFinite(current.getTime())) return null;
    const target = new Date(current.getFullYear(), current.getMonth(), current.getDate(), parsed.hours, parsed.minutes, 0, 0);
    if (target <= current) target.setDate(target.getDate() + 1);
    return target;
  }
  function sanitize(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { ...DEFAULTS };
    return { enabled: value.enabled === true, time: parseTime(value.time) ? value.time : DEFAULTS.time,
      lastSentDate: typeof value.lastSentDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.lastSentDate) ? value.lastSentDate : '' };
  }
  function createManager(options = {}) {
    const storage = options.storage || null, notifications = options.NotificationApi || null;
    const now = options.now || Date.now, setTimer = options.setTimer || setTimeout, clearTimer = options.clearTimer || clearTimeout;
    let settings, timer = null;
    try { settings = sanitize(JSON.parse(storage?.getItem(STORAGE_KEY) || '{}')); } catch (_) { settings = { ...DEFAULTS }; }
    const permission = () => { try { return notifications ? String(notifications.permission || 'default') : 'unsupported'; } catch (_) { return 'unavailable'; } };
    function persist(next) {
      settings = sanitize(next); let persisted = false;
      try { if (storage) { storage.setItem(STORAGE_KEY, JSON.stringify(settings)); persisted = true; } }
      catch (error) { console.warn('[PRINCIPIA] Study reminder storage:', error); }
      return Object.freeze({ ok: true, persisted });
    }
    function getSettings() { return Object.freeze({ ...settings }); }
    function clear() { if (timer === null) return; try { clearTimer(timer); } catch (error) { console.warn('[PRINCIPIA] Reminder timer cleanup:', error); } timer = null; }
    function scheduleTarget(target) {
      const delay = Math.max(0, target.getTime() - Number(now()));
      try { timer = setTimer(() => { timer = null; fire(target); }, Math.min(delay, 2147483647)); return true; }
      catch (error) { console.warn('[PRINCIPIA] Study reminder timer:', error); timer = null; return false; }
    }
    function scheduleNext() {
      clear(); if (!settings.enabled || permission() !== 'granted') return false;
      const target = nextReminderAt(Number(now()), settings.time); return target ? scheduleTarget(target) : false;
    }
    function fire(target) {
      const current = new Date(Number(now())); if (!Number.isFinite(current.getTime())) return false;
      if (!settings.enabled) return scheduleNext(); if (target && current < target) return scheduleTarget(target);
      if (settings.lastSentDate === dateKey(current) || permission() !== 'granted') return scheduleNext();
      try {
        const notice = new notifications(TITLE, { body: BODY, tag: 'principia-daily-study-reminder', renotify: false });
        if (notice) notice.onclick = () => { try { notice.close?.(); if (typeof window !== 'undefined') window.focus?.(); } catch (_) {} };
        persist({ ...settings, lastSentDate: dateKey(current) }); scheduleNext(); return true;
      } catch (error) { console.warn('[PRINCIPIA] Study reminder delivery:', error); scheduleNext(); return false; }
    }
    function update(patch = {}) {
      const time = patch.time === undefined ? settings.time : patch.time;
      if (!parseTime(time)) return Object.freeze({ ok: false, reason: 'invalid-time' });
      const enabled = patch.enabled === undefined ? settings.enabled : patch.enabled === true;
      if (enabled && permission() !== 'granted') return Object.freeze({ ok: false, reason: 'permission' });
      const saved = persist({ ...settings, time, enabled }); scheduleNext(); return saved;
    }
    async function requestPermission() {
      if (!notifications || typeof notifications.requestPermission !== 'function') return permission();
      try { const result = await notifications.requestPermission(); if (settings.enabled) scheduleNext(); return String(result || permission()); }
      catch (error) { console.warn('[PRINCIPIA] Notification permission:', error); return 'unavailable'; }
    }
    return Object.freeze({ getSettings, update, requestPermission, start: scheduleNext, stop: clear, permission,
      nextReminderAt: () => nextReminderAt(Number(now()), settings.time) });
  }
  const NotificationApi = typeof window !== 'undefined' && 'Notification' in window ? window.Notification : null;
  const storage = (() => { try { return typeof window !== 'undefined' ? window.localStorage : null; } catch (_) { return null; } })();
  const manager = createManager({ storage, NotificationApi }); manager.start();
  const api = Object.freeze({ getSettings: manager.getSettings, update: manager.update, requestPermission: manager.requestPermission,
    start: manager.start, stop: manager.stop, permission: manager.permission, parseTime, nextReminderAt });
  if (typeof window !== 'undefined') window.PrincipiaStudyReminders = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = Object.freeze({ createManager, parseTime, nextReminderAt, sanitize, STORAGE_KEY });
})();