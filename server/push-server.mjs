import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as webpush from 'web-push';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '.bloomday-push-state.json');
const PORT = Number(process.env.PUSH_PORT || 5174);

function loadState() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch {
    // ignore corrupt state
  }
  const vapidKeys = webpush.generateVAPIDKeys();
  const initial = {
    vapidKeys,
    subscriptions: [],
    schedules: [
      {
        id: 'daily-morning-checkin',
        enabled: true,
        title: 'Good Morning from Pip!',
        body: 'Time to plant today’s tasks & purposes and update last night’s sleep in Health.',
        time: '07:30',
        frequency: 'daily',
        route: 'today',
      },
    ],
    firedLog: {},
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
  return initial;
}

const state = loadState();

function saveState() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2));
  } catch (err) {
    console.error('Failed saving push state:', err);
  }
}

webpush.setVapidDetails(
  'mailto:companion@bloomday.local',
  state.vapidKeys.publicKey,
  state.vapidKeys.privateKey
);

function shouldScheduleFireNow(schedule, now) {
  if (!schedule || !schedule.enabled) return null;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const currentHHMM = `${hh}:${mm}`;

  const timesToCheck = [schedule.time];
  if (schedule.frequency === 'twice-daily' && schedule.secondTime) {
    timesToCheck.push(schedule.secondTime);
  }

  if (!timesToCheck.includes(currentHHMM)) return null;

  const yyyy = now.getFullYear();
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayISO = `${yyyy}-${mo}-${dd}`;
  const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
  const dayOfMonth = now.getDate(); // 1..31

  const freq = schedule.frequency || 'daily';

  if (freq === 'once') {
    if (schedule.targetDate && schedule.targetDate !== todayISO) return null;
  } else if (freq === 'weekly' || freq === 'twice-weekly' || freq === 'custom-days') {
    const allowedDays = Array.isArray(schedule.weekDays) ? schedule.weekDays : [1];
    if (!allowedDays.includes(dayOfWeek)) return null;
  } else if (freq === 'monthly') {
    const targetDom = Number(schedule.dayOfMonth || 1);
    if (dayOfMonth !== targetDom) return null;
  } else if (freq === 'custom-interval') {
    const interval = Math.max(1, Number(schedule.intervalDays || 2));
    const anchor = schedule.anchorDate ? new Date(`${schedule.anchorDate}T00:00:00`) : new Date(`${todayISO}T00:00:00`);
    const todayMidnight = new Date(`${todayISO}T00:00:00`);
    const diffDays = Math.round((todayMidnight.getTime() - anchor.getTime()) / 86400000);
    if (diffDays < 0 || diffDays % interval !== 0) return null;
  } else if (freq === 'as-needed') {
    return null;
  }

  return `${schedule.id}@${todayISO}@${currentHHMM}`;
}

async function broadcastPush(payload) {
  const deadEndpoints = new Set();
  await Promise.all(
    state.subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(sub, JSON.stringify(payload));
      } catch (err) {
        if (err && (err.statusCode === 404 || err.statusCode === 410)) {
          deadEndpoints.add(sub.endpoint);
        }
      }
    })
  );

  if (deadEndpoints.size > 0) {
    state.subscriptions = state.subscriptions.filter((s) => !deadEndpoints.has(s.endpoint));
    saveState();
  }
}

// Check schedules every 15 seconds in the background (even when browser tab is closed!)
setInterval(() => {
  const now = new Date();
  let dirty = false;

  for (const sched of state.schedules) {
    const fireKey = shouldScheduleFireNow(sched, now);
    if (fireKey && !state.firedLog[fireKey]) {
      state.firedLog[fireKey] = Date.now();
      dirty = true;
      broadcastPush({
        title: sched.title || 'Bloomday Reminder',
        body: sched.body || 'Gentle check-in from Pip!',
        tag: fireKey,
        route: sched.route || 'today',
        requireInteraction: true,
      });
    }
  }

  // Prune firedLog entries older than 3 days
  const cutoff = Date.now() - 3 * 86400000;
  for (const [k, ts] of Object.entries(state.firedLog)) {
    if (ts < cutoff) {
      delete state.firedLog[k];
      dirty = true;
    }
  }

  if (dirty) saveState();
}, 15000);

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2_000_000) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = req.url || '/';

  if (req.method === 'GET' && url.startsWith('/api/push/vapid-public-key')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        publicKey: state.vapidKeys.publicKey,
        subscribedCount: state.subscriptions.length,
        scheduleCount: state.schedules.length,
      })
    );
    return;
  }

  if (req.method === 'POST' && url.startsWith('/api/push/subscribe')) {
    try {
      const body = await readJsonBody(req);
      if (body.subscription && body.subscription.endpoint) {
        const exists = state.subscriptions.some(
          (s) => s.endpoint === body.subscription.endpoint
        );
        if (!exists) {
          state.subscriptions.push(body.subscription);
          saveState();
        }
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, count: state.subscriptions.length }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: String(e) }));
    }
    return;
  }

  if (req.method === 'POST' && url.startsWith('/api/push/sync-schedules')) {
    try {
      const body = await readJsonBody(req);
      if (Array.isArray(body.schedules)) {
        state.schedules = body.schedules;
        saveState();
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, count: state.schedules.length }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: String(e) }));
    }
    return;
  }

  if (req.method === 'POST' && url.startsWith('/api/push/test')) {
    try {
      const body = await readJsonBody(req);
      const delayMs = Math.max(0, Math.min(30000, Number(body.delaySeconds || 0) * 1000));
      setTimeout(() => {
        broadcastPush({
          title: body.title || 'Pip · Background Push Test!',
          body:
            body.body ||
            'Your reminders work even when the Bloomday tab is closed! 7:30 AM, meds & task alarms are active.',
          tag: `bloom-test-${Date.now()}`,
          route: body.route || 'today',
          requireInteraction: false,
        });
      }, delayMs);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, scheduledInMs: delayMs }));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: String(e) }));
    }
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Bloomday Web Push Background Server running on http://127.0.0.1:${PORT}`);
});
