// Simulated-data generator STUB. Fake data only; no real people, faces or footage.
// Replace the event types / rules once the official requirements are known.
let n = 0;
const TYPES = ['camera-event', 'attendance-log', 'security-alert', 'footage-access'];
const ZONES = ['Zone A', 'Zone B', 'Zone C'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function nextEvent(config = {}) {
  n += 1;
  return {
    id: n,
    ts: new Date().toISOString().slice(11, 19),
    type: pick(TYPES),
    zone: pick(ZONES),
    subject: 'Person-' + String(1000 + Math.floor(Math.random() * 9000)), // fake pseudonym
    config, // placeholder: decision-variable values will influence generation later
  };
}
export function resetGenerator() { n = 0; }
