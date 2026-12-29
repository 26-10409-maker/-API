/**
 * K-WEATHER LAB — Cloudflare Worker proxy
 *
 * Required Worker secret:
 *   KMA_API_KEY
 *
 * Required Worker variable:
 *   ALLOWED_ORIGIN = https://<your-github-pages-host>/<repo-path>
 *
 * Endpoint:
 *   GET /api/surface?station=143
 */
const KMA_ENDPOINT = "https://apihub.kma.go.kr/api/typ01/url/kma_sfctm2.php";
const ALLOWED_STATIONS = new Set(["108", "143", "159", "112", "156", "133", "184"]);

function corsHeaders(origin, env) {
  const allowed = env.ALLOWED_ORIGIN || "";
  const headers = {
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  };
  if (origin && allowed && origin === allowed) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin, env);

    if (request.method === "OPTIONS") {
      if (!headers["Access-Control-Allow-Origin"]) {
        return new Response(null, { status: 403, headers });
      }
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    if (request.method !== "GET") return json({ ok: false, error: "Method not allowed" }, 405, headers);
    if (url.pathname !== "/api/surface") return json({ ok: false, error: "Not found" }, 404, headers);
    if (!headers["Access-Control-Allow-Origin"]) {
      return json({ ok: false, error: "Origin not allowed. Configure ALLOWED_ORIGIN to your GitHub Pages origin." }, 403, headers);
    }
    if (!env.KMA_API_KEY) return json({ ok: false, error: "KMA_API_KEY secret is not configured." }, 500, headers);

    const station = url.searchParams.get("station") || "108";
    if (!ALLOWED_STATIONS.has(station)) {
      return json({ ok: false, error: "Unsupported station." }, 400, headers);
    }

    const upstream = new URL(KMA_ENDPOINT);
    upstream.searchParams.set("stn", station);
    upstream.searchParams.set("help", "0");
    upstream.searchParams.set("disp", "1");
    upstream.searchParams.set("authKey", env.KMA_API_KEY);

    try {
      const response = await fetch(upstream.toString(), {
        method: "GET",
        headers: { "Accept": "application/json" },
        cf: { cacheTtl: 0, cacheEverything: false }
      });
      const body = await response.text();

      if (!response.ok) {
        return json({ ok: false, error: "KMA API returned HTTP " + response.status }, 502, headers);
      }

      let parsed;
      try {
        parsed = JSON.parse(body.replace(/^\uFEFF/, "").trim());
      } catch {
        return json({ ok: false, error: "KMA response was not valid JSON. Check API access and response format." }, 502, headers);
      }

      return json({ ok: true, station, data: parsed, receivedAt: new Date().toISOString() }, 200, headers);
    } catch {
      return json({ ok: false, error: "Could not reach KMA API from the Worker." }, 502, headers);
    }
  }
};
