// Reads the signed-in person's Canvas calendar feed. Only Canvas feed addresses are allowed, and nothing is stored here.
import { okUrl, parseIcs } from "./ics.ts";
const H = { "Access-Control-Allow-Origin": "https://cloud-byte1.github.io", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST", "Content-Type": "application/json" };
const out = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: H });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  if (req.method !== "POST") return out({ error: "Use POST." }, 405);
  const auth = req.headers.get("Authorization") ?? "";
  const who = await fetch(Deno.env.get("SUPABASE_URL") + "/auth/v1/user", { headers: { Authorization: auth, apikey: Deno.env.get("SUPABASE_ANON_KEY") ?? "" } });
  const user = who.ok ? await who.json() : null;
  if (!user?.id) return out({ error: "Sign in first." }, 401);
  const u = okUrl((await req.json().catch(() => ({}))).url);
  if (!u) return out({ error: "That is not a Canvas calendar feed link. It should end in .ics." }, 400);
  try {
    const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(20000) });
    if (!r.ok) return out({ error: "Canvas did not accept that link. Copy the Calendar Feed link again." }, 502);
    const t = await r.text();
    if (!t.startsWith("BEGIN:VCALENDAR") || t.length > 8e6) return out({ error: "That link did not return a calendar." }, 502);
    return out({ events: parseIcs(t) });
  } catch { return out({ error: "Canvas took too long to answer. Try again." }, 504); }
});
