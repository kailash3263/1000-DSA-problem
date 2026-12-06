import { getStore } from "@netlify/blobs";

const sanitize = (code) =>
  (code || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);

export default async (req) => {
  const id = sanitize(req.headers.get("x-code"));
  if (!id) {
    return new Response(JSON.stringify({ error: "Profile code required" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const s = getStore("tracker");
  const k = new URL(req.url).searchParams.get("k") || "state";
  const stateKey = `state/${id}`;
  const subsKey = `subs/${id}`;

  if (req.method === "POST") {
    const body = await req.text();
    if (k === "subs") {
      const a = JSON.parse((await s.get(subsKey)) || "[]");
      const n = JSON.parse(body);
      if (n && n.endpoint && !a.some((x) => x.endpoint === n.endpoint)) {
        a.push(n);
      }
      await s.set(subsKey, JSON.stringify(a));
    } else {
      await s.set(stateKey, body);
    }
    return new Response("ok");
  }

  return new Response((await s.get(stateKey)) || "{}", {
    headers: { "content-type": "application/json" },
  });
};

export const config = { path: "/api" };
