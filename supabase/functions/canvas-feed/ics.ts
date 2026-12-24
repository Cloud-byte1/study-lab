// Turns a Canvas calendar feed into a short list of assignments.
export type Ev = { id: string; title: string; course: string; due: string; allDay: boolean; desc: string; url: string; hw: boolean };
const un = (s: string) => s.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");
export function parseIcs(text: string, now = Date.now()): Ev[] {
  const lines = text.replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n"), out: Ev[] = [];
  let e: Record<string, string> | null = null;
  for (const l of lines) {
    if (l === "BEGIN:VEVENT") { e = {}; continue; }
    if (l === "END:VEVENT") {
      if (e?.SUMMARY && e.DTSTART) {
        const d = e.DTSTART.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z)?)?/);
        if (d) {
          const allDay = !d[4], due = allDay ? `${d[1]}-${d[2]}-${d[3]}` : `${d[1]}-${d[2]}-${d[3]}T${d[4]}:${d[5]}:${d[6]}${d[7] ?? ""}`;
          const t = Date.parse(allDay ? due + "T23:59:00Z" : due.endsWith("Z") ? due : due + "Z");
          const s = un(e.SUMMARY).trim(), m = s.match(/^([\s\S]*?)\s*\[([^\]]+)\]\s*$/), url = e.URL ?? "";
          if (t > now - 14 * 864e5 && t < now + 120 * 864e5) out.push({ id: (e.UID ?? s + due).slice(0, 120), title: (m ? m[1] : s).slice(0, 200), course: (m ? m[2] : "").slice(0, 80), due, allDay, desc: un(e.DESCRIPTION ?? "").slice(0, 3000), url: /^https:\/\//.test(url) ? url.slice(0, 400) : "", hw: /assignment/i.test(e.UID ?? "") });
        }
      }
      e = null; continue;
    }
    if (e) { const i = l.search(/[;:]/); if (i > 0) { const k = l.slice(0, i); let q = false, j = i; for (; j < l.length; j++) { if (l[j] === '"') q = !q; else if (l[j] === ":" && !q) break; } e[k] ??= l.slice(j + 1); } }
  }
  return out.sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 150);
}
export function okUrl(s: unknown): URL | null {
  try { const u = new URL(String(s).replace(/^webcal:/i, "https:")); return u.protocol === "https:" && !u.port && !u.username && (/(^|\.)instructure\.com$/.test(u.hostname) || u.hostname === "canvas.fsu.edu") && /^\/feeds\/calendars\/[\w.-]+\.ics$/.test(u.pathname) ? u : null; } catch { return null; }
}
