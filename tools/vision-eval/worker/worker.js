// Temporary test runner: every minute it takes a few jobs from KV, fetches the photo from GitHub,
// asks one Workers AI vision model to mark it, and stores the raw answer in KV. No public URL.
const B64 = (buf) => {
  const b = new Uint8Array(buf); let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(s);
};
async function runJob(env, cfg, job) {
  const it = cfg.items[job.id];
  const img = await fetch(cfg.base + job.id + '.jpg');
  const data = 'data:image/jpeg;base64,' + B64(await img.arrayBuffer());
  const t0 = Date.now();
  const input = {
    messages: [
      { role: 'system', content: cfg.system },
      { role: 'user', content: [{ type: 'text', text: it.reference + '\n\n' + cfg.ask }, { type: 'image_url', image_url: { url: data } }] },
    ],
    max_tokens: job.max_tokens || 1500,
    temperature: 0,
    ...(job.extra || {}),
  };
  let out, err = null;
  try { out = await env.AI.run(job.model, input); } catch (e) { err = String(e).slice(0, 800); }
  await env.KV.put(`res:${job.tag || job.model}:${job.id}`, JSON.stringify({ job, ms: Date.now() - t0, out, err, at: new Date().toISOString() }));
}
export default {
  async scheduled(_ev, env, ctx) {
    const cfg = await (await fetch(env.CFG_URL, { cf: { cacheTtl: 0 } })).json();
    let jobs = (await env.KV.get('jobs', 'json')) || [];
    if (!cfg || !jobs.length) return;
    const take = jobs.slice(0, cfg.batch || 4);
    await env.KV.put('jobs', JSON.stringify(jobs.slice(take.length)));
    await Promise.all(take.map((j) => runJob(env, cfg, j)));
  },
};
