import webpush from "web-push";
import { getStore } from "@netlify/blobs";

export default async () => {
  const s = getStore("tracker");
  webpush.setVapidDetails(
    "mailto:you@example.com",
    process.env.VAPID_PUBLIC,
    process.env.VAPID_PRIVATE
  );

  const { blobs } = await s.list({ prefix: "subs/" });
  await Promise.all(
    blobs.map(async ({ key }) => {
      const id = key.slice("subs/".length);
      if (!id) return;

      const [subsRaw, stateRaw] = await Promise.all([
        s.get(key),
        s.get(`state/${id}`),
      ]);

      const subs = JSON.parse(subsRaw || "[]");
      if (!Array.isArray(subs) || !subs.length) return;

      const st = JSON.parse(stateRaw || "{}");
      const entries = Object.values(st.st || {});
      const n = entries.filter((x) => x.s === "done").length;
      const stuck = entries.filter((x) => x.s === "stuck").length;
      const day = new Date().getUTCDay();

      const b =
        day === 0
          ? `Weekend practice check-in: ${n} solved so far. Tackle one problem today!`
          : `${n} solved${stuck ? ` · ${stuck} stuck` : ""}. Last: ${st.last || "-"}. Solve one problem now.`;

      const payload = JSON.stringify({ t: "1000+ DSA Problem Solver", b });
      await Promise.all(
        subs.map((x) => webpush.sendNotification(x, payload).catch(() => {}))
      );
    })
  );
};

export const config = { schedule: "30 3,13 * * *" };
