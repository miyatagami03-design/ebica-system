// 予約表の「AIチェック」用の中継（Cloudflare Workers）
// アプリ → この中継 → Google（Gemini）。APIキーは Cloudflare のシークレット GEMINI_KEY にだけ置く（アプリやGitHubには置かない）
const ALLOW_ORIGINS = ['https://miyatagami03-design.github.io'];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = ALLOW_ORIGINS.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': allowed ? origin : ALLOW_ORIGINS[0],
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    // ブラウザで開いたとき：動いているか・キーが入っているかだけ表示
    if (req.method === 'GET') {
      return new Response(env.GEMINI_KEY ? 'OK：AIチェックの中継は動いています' : 'キー（GEMINI_KEY）がまだ入っていません',
        { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    if (req.method === 'OPTIONS') return new Response(null, { status: allowed ? 204 : 403, headers: cors });
    if (req.method !== 'POST' || !allowed) return json({ error: { message: 'FORBIDDEN' } }, 403, cors);
    if (!env.GEMINI_KEY) return json({ error: { message: 'NO_KEY' } }, 500, cors);

    const model = new URL(req.url).searchParams.get('model') || 'gemini-flash-latest';
    if (!/^gemini-[\w.\-]+$/.test(model)) return json({ error: { message: 'BAD_MODEL' } }, 400, cors);
    const body = await req.text();
    if (body.length > 500000) return json({ error: { message: 'TOO_LARGE' } }, 413, cors);

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
      body,
    });
    return new Response(res.body, { status: res.status, headers: { ...cors, 'Content-Type': 'application/json' } });
  },
};

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { ...headers, 'Content-Type': 'application/json' } });
}
