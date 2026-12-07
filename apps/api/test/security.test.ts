// Security audit (2026-12-07): four promises, each proven from the outside, through the real routes.
// 1. No route serves an item a student may not see: drafts, rejected items, pipeline items Zaid has not
//    released, items of a switched-off subject, and (with SHOW_SAMPLES=0) samples.
// 2. Nothing about money is taken from a wayl webhook: our price, our pass, our entitlement, every time.
// 3. PINs, device cookies, family links and IPs are stored only as hashes (PINs keep one encrypted copy for
//    the buyer's page, by design), checked over every table of the database.
// 4. No paid model is reachable while its switch is off: neither the module switch nor the server setting
//    alone lets a request reach Workers AI or Claude.
import { createHmac } from 'node:crypto';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { PASS_PRICES_IQD, PACK_PRICES_IQD, formatPin } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import type { AiClient } from '../src/ai/client';
import { createPack } from '../src/lib/access';
import type { WaylClient } from '../src/lib/wayl';

const ADMIN = 'security-admin-token-for-tests-01';
const auth = { authorization: `Bearer ${ADMIN}` };
const NOW = Date.UTC(2027, 1, 10, 9);
const deps = { now: () => NOW };
let base: Env;
let dispose: () => Promise<void>;
let ipSeq = 0;
const ip = () => `192.0.2.${++ipSeq}`;

beforeAll(async () => {
  ({ env: base, dispose } = await bootEnv({ seed: true }));
  base = { ...base, ADMIN_TOKEN: ADMIN };
});
afterAll(() => dispose());

// ---------------------------------------------------------------------------------------------------------------
// 1. Unapproved items
// ---------------------------------------------------------------------------------------------------------------

/** Every way an item can be hidden from students. Each one's text carries its own marker. */
const HIDDEN = {
  draft: 'zzhiddendraft',
  rejected: 'zzhiddenrejected',
  unreleased: 'zzhiddenunreleased',
  closedSubject: 'zzhiddenclosedsubject',
  closedGrade: 'zzhiddenclosedgrade',
} as const;
const VISIBLE = 'zzvisibleapproved';

let closedExam = '';
let closedGradeExam = '';
const ids: Record<string, string> = {};

async function addItem(env: Env, o: { id: string; topic: string; paper: string; status: string; marker: string; unreleased?: boolean }) {
  const db = env.DB;
  await db.batch([
    db.prepare(
      `INSERT INTO question (id, paper_id, number, topic_id, text_md, hint_md, marks, difficulty, status, source_kind, source_note, choice_json, created_at, updated_at)
       VALUES (?1, ?2, '1', ?3, ?4, ?5, 2, 1, ?6, 'past-paper', ?7, NULL, 0, 0)`,
    ).bind(o.id, o.paper, o.topic, `سؤال ${o.marker} text`, `تلميح ${o.marker} hint`, o.status, `${o.marker} note`),
    db.prepare("INSERT INTO solution_step (question_id, ord, text_md, marks, check_json, accept_md) VALUES (?1, 1, ?2, 1, NULL, ?3), (?1, 2, ?4, 1, NULL, NULL)")
      .bind(o.id, `${o.marker} step1`, `${o.marker} accept`, `${o.marker} step2`),
    db.prepare("INSERT INTO hint_rung (question_id, rung, kind, text_md) VALUES (?1, 1, 'nudge', ?2), (?1, 2, 'goal', ?3), (?1, 3, 'step', ?4)")
      .bind(o.id, `${o.marker} rung1`, `${o.marker} rung2`, `${o.marker} rung3`),
    db.prepare('INSERT INTO step_mistake (question_id, step_ord, sort, mistake_md, why_md) VALUES (?1, 1, 1, ?2, ?3)').bind(o.id, `${o.marker} mistake`, `${o.marker} why`),
    db.prepare("INSERT INTO step_probe (question_id, step_ord, sort, ask_md, options_json, correct, after_md) VALUES (?1, 1, 1, ?2, ?3, 0, ?4)")
      .bind(o.id, `${o.marker} ask`, JSON.stringify([`${o.marker} a`, `${o.marker} b`]), `${o.marker} after`),
  ]);
  if (o.unreleased) {
    await db.prepare("INSERT INTO pipeline_item (question_id, run_id, run_title, content_hash, verdict, queue_why, review_json, released_at, loaded_at) VALUES (?1, 'sec', 'sec', 'h', 'verified', 'none', '{}', NULL, 0)")
      .bind(o.id).run();
  }
}

async function addPaper(env: Env, id: string, exam: string, year: number, marker: string) {
  await env.DB.prepare('INSERT INTO paper (id, exam_subject_id, year, round, source_url, ingested_at) VALUES (?1, ?2, ?3, 1, ?4, 0)')
    .bind(id, exam, year, `https://example.org/${marker}.pdf`).run();
}

async function addTopic(env: Env, id: string, exam: string) {
  await env.DB.prepare("INSERT INTO topic (id, exam_subject_id, chapter_no, chapter_name, name, sort) VALUES (?1, ?2, 1, 'فصل', 'موضوع', 1)").bind(id, exam).run();
}

/** The student's own notebook points at every hidden item too, as if each was visible once and then withdrawn. */
async function touchAll(env: Env, owner: string) {
  for (const id of Object.values(ids)) {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO attempt (owner, question_id, source, score, max, per_step, created_at) VALUES (?1, ?2, 'self', 0, 2, NULL, ?3)").bind(owner, id, NOW - 3_600_000),
      env.DB.prepare('INSERT OR REPLACE INTO review_card (owner, question_id, box, due_at, lapses, updated_at) VALUES (?1, ?2, 1, ?3, 1, ?3)').bind(owner, id, NOW - 60_000),
    ]);
  }
}

function serves(body: string): string[] {
  return Object.entries(HIDDEN).filter(([, m]) => body.includes(m)).map(([k]) => k);
}

describe('1. no route serves an item a student may not see', () => {
  let env: Env;
  let pinClient: ReturnType<typeof makeClient>;
  let freeClient: ReturnType<typeof makeClient>;
  let familyToken = '';
  let pinOwner = '';

  beforeAll(async () => {
    env = base;
    const g9 = await env.DB.prepare("SELECT id FROM exam_subject WHERE stage = 9 AND id != 'g9-math' ORDER BY id LIMIT 1").first<{ id: string }>();
    closedExam = g9!.id;
    closedGradeExam = 'g6-math';
    await addTopic(env, 'sec-closed-topic', closedExam);
    await addTopic(env, 'sec-g6-topic', closedGradeExam);
    await addPaper(env, 'sec-g9-2023', 'g9-math', 2023, 'zzpaperopen');
    await addPaper(env, 'sec-g9-2022', 'g9-math', 2022, `${HIDDEN.unreleased}-paper`);
    await addPaper(env, 'sec-closed-2023', closedExam, 2023, `${HIDDEN.closedSubject}-paper`);
    await addPaper(env, 'sec-g6-2023', closedGradeExam, 2023, `${HIDDEN.closedGrade}-paper`);

    ids.visible = 'sec-visible';
    ids.draft = 'sec-draft';
    ids.rejected = 'sec-rejected';
    ids.unreleased = 'sec-unreleased';
    ids.closedSubject = 'sec-closed';
    ids.closedGrade = 'sec-g6';
    await addItem(env, { id: ids.visible, topic: 'c1-roots', paper: 'sec-g9-2023', status: 'approved', marker: VISIBLE });
    await addItem(env, { id: ids.draft, topic: 'c1-roots', paper: 'sec-g9-2023', status: 'draft', marker: HIDDEN.draft });
    await addItem(env, { id: ids.rejected, topic: 'c1-roots', paper: 'sec-g9-2023', status: 'rejected', marker: HIDDEN.rejected });
    // Inserted already 'approved' (the approve trigger only guards UPDATE), so the read path alone must hide it.
    await addItem(env, { id: ids.unreleased, topic: 'c1-roots', paper: 'sec-g9-2022', status: 'approved', marker: HIDDEN.unreleased, unreleased: true });
    await addItem(env, { id: ids.closedSubject, topic: 'sec-closed-topic', paper: 'sec-closed-2023', status: 'approved', marker: HIDDEN.closedSubject });
    await addItem(env, { id: ids.closedGrade, topic: 'sec-g6-topic', paper: 'sec-g6-2023', status: 'approved', marker: HIDDEN.closedGrade });
    await env.DB.batch([
      env.DB.prepare('UPDATE exam_subject SET live = 0 WHERE id = ?1').bind(closedExam),
      env.DB.prepare('UPDATE exam_subject SET live = 1 WHERE id = ?1').bind(closedGradeExam),
      env.DB.prepare('UPDATE grade SET live = 0 WHERE stage = 6'),
      env.DB.prepare('UPDATE grade SET live = 1 WHERE stage = 9'),
      env.DB.prepare("UPDATE exam_subject SET live = 1 WHERE id = 'g9-math'"),
    ]);

    // Every module on (the paid ones too, served by the mock), so every route is really asked.
    const admin = makeClient(env, deps, ip());
    const modules = (await admin.call('GET', '/api/admin/switches', undefined, auth)).json.modules as { id: string }[];
    for (const m of modules) expect((await admin.call('POST', '/api/admin/switches', { key: `module:${m.id}`, on: true }, auth)).status).toBe(200);

    const { pins } = await createPack(env, {
      teacherRef: 'sec', size: 25, priceIqd: 1, paid: true, now: NOW,
      entitlements: [{ stage: 9, branch: 'general', examSubjectId: null }, { stage: 6, branch: 'general', examSubjectId: null }, { stage: 12, branch: 'scientific', examSubjectId: null }],
    });
    pinClient = makeClient({ ...env, PHOTO_MARKING: '1', TUTOR_LIVE: '1' }, deps, ip());
    expect((await pinClient.call('POST', '/api/pin/redeem', { pin: formatPin(pins[0]!) })).status).toBe(200);
    pinOwner = `p:${(await pinClient.call('GET', '/api/session')).json.session.pinId ?? ''}`;
    if (pinOwner === 'p:') {
      const row = await env.DB.prepare("SELECT pin_id FROM device ORDER BY first_seen DESC LIMIT 1").first<{ pin_id: string }>();
      pinOwner = `p:${row!.pin_id}`;
    }
    await touchAll(env, pinOwner);
    familyToken = (await pinClient.call('POST', '/api/family/link')).json.token;
    freeClient = makeClient(env, deps, ip());
    await freeClient.call('GET', '/api/session');
  });

  const lists = () => {
    const exams = ['', '?exam=g9-math', `?exam=${closedExam}`, `?exam=${closedGradeExam}`, '?stage=9', '?stage=6'];
    const out: [string, string, unknown?][] = [];
    for (const q of exams) {
      for (const p of ['/api/topics', '/api/questions', '/api/progress', '/api/mistakes', '/api/mock', '/api/map', '/api/map/backtest', '/api/levels', '/api/companion', '/api/offline/pack', '/api/paper/weekly']) {
        out.push(['GET', p + q]);
      }
    }
    for (const e of ['g9-math', closedExam, closedGradeExam]) {
      out.push(['GET', `/api/history/${e}`], ['GET', `/papers/${e}`], ['GET', `/api/learn/subject/${e}`]);
      out.push(['GET', `/api/season/subjects?stage=9&branch=general&exams=${e}`], ['GET', `/api/cards?exams=${e}`]);
    }
    out.push(
      ['GET', '/api/exams'], ['GET', '/api/catalog'], ['GET', '/api/history'], ['GET', '/papers'], ['GET', '/sitemap.xml'],
      ['GET', '/api/learn'], ['GET', '/api/learn/topic/c1-roots'], ['GET', '/api/learn/topic/sec-closed-topic'], ['GET', '/api/share/week'],
      ['GET', `/api/family/card/${familyToken}`], ['GET', `/api/family/review/${familyToken}`], ['GET', '/api/admission'], ['GET', '/api/calendar'],
    );
    for (const id of Object.values(ids)) {
      out.push(
        ['GET', `/api/questions/${id}`], ['GET', `/api/check/${id}`], ['GET', `/api/probes/${id}`], ['GET', `/api/similar/${id}`], ['GET', `/solution/${id}`],
        ['POST', `/api/questions/${id}/hints`, { rung: 1 }], ['POST', `/api/questions/${id}/attempted`],
        ['POST', '/api/check', { questionId: id, answers: [] }],
        ['POST', '/api/tutor', { questionId: id, message: 'ليش؟', history: [] }],
        ['POST', `/api/family/review/${familyToken}/later`, { questionId: id }],
      );
    }
    return out;
  };

  it('the scan reaches real content (the visible control item is served)', async () => {
    const seen = new Set<string>();
    for (const [m, p, b] of lists()) {
      const r = await pinClient.call(m, p, b);
      if (JSON.stringify(r.json ?? '').includes(VISIBLE)) seen.add(p);
    }
    const raw = await pinClient.app.request(`http://localhost/solution/${ids.visible}`, {}, { ...env, PHOTO_MARKING: '1', TUTOR_LIVE: '1' });
    expect(await raw.text()).toContain(VISIBLE);
    // Enough distinct routes show it that a broken scan would fail here, not pass silently below.
    expect(seen.size).toBeGreaterThan(8);
  });

  for (const who of ['PIN holder', 'free visitor'] as const) {
    it(`no hidden item appears anywhere, for a ${who}`, async () => {
      const client = who === 'PIN holder' ? pinClient : freeClient;
      const leaks: string[] = [];
      for (const [m, p, b] of lists()) {
        const res = await client.app.request(`http://localhost${p}`, {
          method: m,
          headers: { 'cf-connecting-ip': '192.0.2.250', cookie: [...client.jar].map(([k, v]) => `${k}=${v}`).join('; '), ...(b ? { 'content-type': 'application/json' } : {}) },
          body: b ? JSON.stringify(b) : undefined,
        }, who === 'PIN holder' ? { ...env, PHOTO_MARKING: '1', TUTOR_LIVE: '1' } : env);
        const text = await res.text();
        for (const k of serves(text)) leaks.push(`${m} ${p} → ${k}`);
      }
      expect(leaks).toEqual([]);
    });
  }

  it('asking for a hidden item by id answers 404, never its content', async () => {
    for (const [k, id] of Object.entries(ids)) {
      if (k === 'visible') continue;
      for (const p of [`/api/questions/${id}`, `/api/check/${id}`, `/api/probes/${id}`, `/solution/${id}`]) {
        expect((await pinClient.call('GET', p)).status, `${p}`).toBe(404);
      }
      expect((await pinClient.call('POST', `/api/questions/${id}/hints`, { rung: 1 })).status).toBe(404);
      expect((await pinClient.call('POST', `/api/questions/${id}/attempted`)).status).toBe(404);
    }
  });

  it('with SHOW_SAMPLES off, samples disappear too', async () => {
    const off = { ...env, SHOW_SAMPLES: '0' } as Env;
    const sample = makeClient(off, deps, ip());
    expect((await sample.call('GET', '/api/questions/s-001')).status).toBe(404);
    expect((await sample.call('GET', '/api/check/s-001')).status).toBe(404);
    const list = await sample.call('GET', '/api/questions?exam=g9-math');
    expect(JSON.stringify(list.json)).not.toContain('"s-001"');
    expect(JSON.stringify((await sample.call('GET', '/api/offline/pack?exam=g9-math')).json)).not.toContain('"s-001"');
  });
});

// ---------------------------------------------------------------------------------------------------------------
// 2. Webhook amounts
// ---------------------------------------------------------------------------------------------------------------

describe('2. no amount or grant comes from a wayl webhook', () => {
  const SECRET = 'security-wayl-webhook-secret-001';
  const links: { referenceId: string; amountIqd: number }[] = [];
  const fakeWayl: WaylClient = { async createLink(i) { links.push(i); return { url: `https://pay.example/${i.referenceId}` }; } };
  let env: Env;
  beforeAll(() => {
    env = { ...base, WAYL_WEBHOOK_SECRET: SECRET, WAYL_API_KEY: 'security-wayl-key' };
  });
  const hook = (body: unknown, secret = SECRET) => {
    const raw = JSON.stringify(body);
    const sig = createHmac('sha256', secret).update(raw).digest('hex');
    return makeClient(env, deps, ip()).call('POST', '/api/webhooks/wayl', new TextEncoder().encode(raw), { 'x-wayl-signature-256': sig, 'content-type': 'application/json' });
  };
  const passStatus = async (ref: string) => (await env.DB.prepare('SELECT status, price_iqd FROM pass WHERE wayl_reference = ?1').bind(ref).first<{ status: string; price_iqd: number }>())!;
  const newPass = async (body: object) => {
    const c = makeClient(env, { ...deps, wayl: () => fakeWayl }, ip());
    const r = await c.call('POST', '/api/passes', body);
    expect(r.status).toBe(200);
    return { c, ref: links.at(-1)!.referenceId, link: r.json.passLink as string };
  };

  it('the price on the payment link and the stored row is ours, whatever the buyer sends', async () => {
    const { ref } = await newPass({ kind: 'subject', examSubjectId: 'g12-sci-math', priceIqd: 1, amountIqd: 1, total: 1 });
    expect(links.at(-1)!.amountIqd).toBe(PASS_PRICES_IQD[12].subject);
    expect((await passStatus(ref)).price_iqd).toBe(PASS_PRICES_IQD[12].subject);
  });

  it('an underpaid, garbled or contradictory amount never opens a pass', async () => {
    const price = PASS_PRICES_IQD[12].branch!;
    for (const extra of [{ total: 1 }, { amount: 1 }, { total: price - 1 }, { total: 'abc' }, { total: '' }, { total: price, amount: 1 }, { amount: { value: price } }, { total: [price] }]) {
      const { ref } = await newPass({ kind: 'branch', stage: 12, branch: 'scientific' });
      const r = await hook({ referenceId: ref, status: 'Complete', ...extra });
      expect(r.json.ignored, JSON.stringify(extra)).toBe('amount_mismatch');
      expect((await passStatus(ref)).status, JSON.stringify(extra)).toBe('pending');
    }
  });

  it('what is granted comes from our pass row, never from the webhook body', async () => {
    const { ref, c, link } = await newPass({ kind: 'subject', examSubjectId: 'g12-sci-math' });
    const r = await hook({
      referenceId: ref, status: 'Complete', total: PASS_PRICES_IQD[12].subject,
      kind: 'branch', stage: 12, branch: 'literary', examSubjectId: null, price_iqd: 1, priceIqd: 1, entitlements: [{ stage: 9, branch: 'general' }],
    });
    expect(r.json).toEqual({ ok: true });
    const page = (await c.call('GET', `/api${link}`)).json;
    expect(page.pass).toMatchObject({ status: 'paid', kind: 'subject', examSubjectId: 'g12-sci-math', priceIqd: PASS_PRICES_IQD[12].subject });
    const pinId = (await env.DB.prepare('SELECT pin_id FROM pass WHERE wayl_reference = ?1').bind(ref).first<{ pin_id: string }>())!.pin_id;
    const ents = (await env.DB.prepare('SELECT stage, branch, exam_subject_id FROM pin_entitlement WHERE pin_id = ?1').bind(pinId).all()).results;
    expect(ents).toEqual([{ stage: 12, branch: 'scientific', exam_subject_id: 'g12-sci-math' }]);
  });

  it('a teacher pack is paid at our price only, and its size and price never change', async () => {
    const c = makeClient(env, { ...deps, wayl: () => fakeWayl }, ip());
    expect((await c.call('POST', '/api/packs', { size: 25, teacherRef: 'x', priceIqd: 1 })).status).toBe(200);
    const ref = links.at(-1)!.referenceId;
    expect(links.at(-1)!.amountIqd).toBe(PACK_PRICES_IQD[25]);
    expect((await hook({ referenceId: ref, status: 'Complete', total: 1 })).json.ignored).toBe('amount_mismatch');
    expect((await hook({ referenceId: ref, status: 'Paid', total: PACK_PRICES_IQD[25], size: 100, price_iqd: 1 })).json).toEqual({ ok: true });
    const pack = await env.DB.prepare('SELECT size, price_iqd, status FROM pack WHERE wayl_reference = ?1').bind(ref).first();
    expect(pack).toEqual({ size: 25, price_iqd: PACK_PRICES_IQD[25], status: 'paid' });
    const pins = await env.DB.prepare("SELECT COUNT(*) AS n FROM pin WHERE pack_id = (SELECT id FROM pack WHERE wayl_reference = ?1) AND status = 'active'").bind(ref).first<{ n: number }>();
    expect(pins!.n).toBe(25);
  });

  it('an unsigned or wrongly signed event changes nothing, and nothing is stored from it', async () => {
    const { ref } = await newPass({ kind: 'subject', examSubjectId: 'g12-sci-math' });
    expect((await hook({ referenceId: ref, status: 'Complete' }, 'not-the-secret-at-all')).status).toBe(401);
    const raw = new TextEncoder().encode(JSON.stringify({ referenceId: ref, status: 'Complete' }));
    expect((await makeClient(env, deps, ip()).call('POST', '/api/webhooks/wayl', raw, { 'content-type': 'application/json' })).status).toBe(401);
    expect((await passStatus(ref)).status).toBe('pending');
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM webhook_event WHERE reference_id = ?1').bind(ref).first<{ n: number }>();
    expect(n!.n).toBe(0);
  });

  it('without the webhook secret the endpoint refuses everything', async () => {
    const raw = new TextEncoder().encode(JSON.stringify({ referenceId: 'x', status: 'Complete' }));
    const r = await makeClient({ ...base, WAYL_WEBHOOK_SECRET: undefined }, deps, ip()).call('POST', '/api/webhooks/wayl', raw, { 'x-wayl-signature-256': 'sha256=00' });
    expect(r.status).toBe(503);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// 3. Hashes only
// ---------------------------------------------------------------------------------------------------------------

describe('3. PINs, devices, family links and IPs are stored only as hashes', () => {
  it('after a busy session, no table holds a PIN, a cookie, a link token or an IP in the clear', async () => {
    const env = { ...base, PHOTO_MARKING: '1', TUTOR_LIVE: '1' } as Env;
    const admin = makeClient(env, deps, ip());
    for (const key of ['bank', 'self_check', 'family', 'referral', 'share_cards', 'photo_marking', 'tutor']) {
      await admin.call('POST', '/api/admin/switches', { key: `module:${key}`, on: true }, auth);
    }
    const { pins, viewToken } = await createPack(env, { teacherRef: 'hash', size: 25, priceIqd: 1, paid: true, now: NOW });
    const IP_A = '198.18.7.77';
    const IP_B = '198.18.9.99';
    const a = makeClient(env, deps, IP_A);
    const b = makeClient(env, deps, IP_B);
    await a.call('GET', '/api/session');
    await b.call('GET', '/api/session');
    const anon = b.jar.get('wz_anon') ?? [...b.jar.values()][0] ?? '';
    expect((await a.call('POST', '/api/pin/redeem', { pin: formatPin(pins[0]!) })).status).toBe(200);
    expect((await a.call('POST', '/api/pin/redeem', { pin: 'WRONG-PIN00' })).status).toBeGreaterThanOrEqual(400);
    const device = a.jar.get('wz_dev')!;
    expect(device?.length).toBeGreaterThan(20);
    await a.call('POST', '/api/check', { questionId: 's-001', answers: [] });
    await b.call('POST', '/api/check', { questionId: 's-001', answers: [] });
    await a.call('POST', '/api/questions/s-001/hints', { rung: 1 });
    await a.call('POST', '/api/tutor', { questionId: 's-001', message: 'ليش؟', history: [] });
    await a.call('POST', '/api/uploads', { contentType: 'image/jpeg', bytes: 1000 });
    const family = (await a.call('POST', '/api/family/link')).json.token as string;
    expect(family?.length).toBeGreaterThan(20);
    await a.call('POST', '/api/referral/code');
    await makeClient(env, deps, ip()).call('POST', '/api/packs', { size: 25, teacherRef: 't' });

    const tables = (await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'").all<{ name: string }>()).results.map((t) => t.name);
    expect(tables).toContain('pin');
    let dump = '';
    for (const t of tables) dump += JSON.stringify((await env.DB.prepare(`SELECT * FROM "${t}"`).all()).results);

    const secrets: Record<string, string> = {
      'PIN (raw)': pins[0]!, 'PIN (as typed)': formatPin(pins[0]!), 'another PIN of the pack': pins[1]!,
      'device cookie': device, 'anonymous cookie': anon, 'family link token': family, 'teacher page token': viewToken,
      'IP of A': IP_A, 'IP of B': IP_B,
    };
    for (const [what, value] of Object.entries(secrets)) {
      expect(value.length, what).toBeGreaterThan(8);
      expect(dump.includes(value), `${what} stored in the clear`).toBe(false);
    }
    // The buyer's copy of each PIN is encrypted (AES-GCM), never the code itself.
    const enc = (await env.DB.prepare('SELECT code_hash, code_enc FROM pin').all<{ code_hash: string; code_enc: string | null }>()).results;
    for (const r of enc) {
      expect(r.code_hash).toMatch(/^[0-9a-f]{64}$/);
      if (r.code_enc) expect(r.code_enc).not.toMatch(/^[0-9A-Z]{10}$/);
    }
    expect((await env.DB.prepare('SELECT token_hash FROM device').all<{ token_hash: string }>()).results.every((d) => /^[0-9a-f]{64}$/.test(d.token_hash))).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// 4. Paid AI behind its switches
// ---------------------------------------------------------------------------------------------------------------

describe('4. no paid model is reachable while its switch is off', () => {
  const calls: string[] = [];
  const fakeWorkersAi = { async run(model: string) { calls.push(`workers-ai ${model}`); return { response: '{"unreadable":true,"steps":[],"summary":""}' }; } };
  const realFetch = globalThis.fetch;
  beforeAll(() => {
    // Any request to a model vendor is recorded and refused, so a leak is caught even if the code catches the error.
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input instanceof Request ? input.url : input);
      if (/anthropic|openai|bigmodel|zhipu|ai\.cloudflare|api\.cloudflare\.com/i.test(url)) {
        calls.push(`fetch ${url}`);
        return new Response('{"error":"blocked in test"}', { status: 500 });
      }
      return realFetch(input as RequestInfo, init);
    }) as typeof fetch;
  });
  afterAll(() => { globalThis.fetch = realFetch; });
  afterEach(() => { calls.length = 0; });

  /** Production wiring (no injected AI, no mock mode): the real picker with a recording Workers AI binding and a Claude key. */
  const prodEnv = (extra: Partial<Env>) => ({ ...base, AI_MODE: undefined, AI: fakeWorkersAi, ANTHROPIC_API_KEY: 'sk-test-not-real', ...extra }) as Env;

  async function pinCaller(env: Env) {
    const { pins } = await createPack(env, { teacherRef: 'ai', size: 25, priceIqd: 1, paid: true, now: NOW });
    const c = makeClient(env, deps, ip());
    expect((await c.call('POST', '/api/pin/redeem', { pin: formatPin(pins[0]!) })).status).toBe(200);
    return c;
  }
  const setSwitch = (env: Env, key: string, on: boolean) => makeClient(env, deps, ip()).call('POST', '/api/admin/switches', { key: `module:${key}`, on }, auth);

  const AI_PATHS: [string, string, unknown?][] = [
    ['POST', '/api/tutor', { questionId: 's-001', message: 'ليش؟', history: [] }],
    ['POST', '/api/mark', { questionId: 's-001', imageKey: 'x' }],
    ['POST', '/api/uploads', { contentType: 'image/jpeg', bytes: 1000 }],
    ['GET', '/api/img/abc'],
  ];
  // The same paths, spelled the ways a router might still match them.
  const SPELLINGS = (p: string) => [p, `${p}/`, p.toUpperCase(), p.replace('/api/', '/api//'), p.replace(/\/([a-z])/g, (_, ch) => `/%${ch.charCodeAt(0).toString(16)}`)];

  for (const [label, envExtra, switchOn] of [
    ['switch off, server setting off', {}, false],
    ['switch on, server setting off', {}, true],
    ['switch off, server setting on', { PHOTO_MARKING: '1', TUTOR_LIVE: '1' }, false],
  ] as const) {
    it(`${label}: every AI path is closed and no model is called`, async () => {
      const env = prodEnv(envExtra);
      for (const k of ['photo_marking', 'tutor']) expect((await setSwitch(env, k, switchOn)).status).toBe(200);
      const c = await pinCaller(env);
      expect((await c.call('GET', '/api/modules')).json.modules).toMatchObject({ photo_marking: false, tutor: false });
      for (const [m, p, b] of AI_PATHS) {
        for (const spelled of SPELLINGS(p)) {
          const r = await c.call(m, spelled, b);
          expect(r.status, `${m} ${spelled}`).not.toBe(200);
          expect([404, 405].includes(r.status) || r.json?.code === 'module_off', `${m} ${spelled} → ${r.status}`).toBe(true);
        }
      }
      expect(calls).toEqual([]);
    });
  }

  it('with every other module on and the AI ones off, no route anywhere calls a model', async () => {
    const env = prodEnv({});
    const admin = makeClient(env, deps, ip());
    const modules = (await admin.call('GET', '/api/admin/switches', undefined, auth)).json.modules as { id: string }[];
    for (const m of modules) await admin.call('POST', '/api/admin/switches', { key: `module:${m.id}`, on: !['photo_marking', 'tutor'].includes(m.id) }, auth);
    const c = await pinCaller(env);
    const familyToken = (await c.call('POST', '/api/family/link')).json.token;
    const every: [string, string, unknown?][] = [
      ['GET', '/api/topics'], ['GET', '/api/questions'], ['GET', '/api/questions/s-001'], ['POST', '/api/questions/s-001/hints', { rung: 1 }],
      ['POST', '/api/questions/s-001/attempted'], ['GET', '/api/check/s-001'], ['POST', '/api/check', { questionId: 's-001', answers: [] }],
      ['GET', '/api/probes/s-001'], ['GET', '/api/similar/s-001'], ['GET', '/api/progress'], ['GET', '/api/mistakes'], ['GET', '/api/mock'],
      ['POST', '/api/mock/submit', { answers: [] }], ['GET', '/api/map'], ['GET', '/api/levels'], ['GET', '/api/companion'], ['GET', '/api/learn'],
      ['GET', '/api/cards'], ['GET', '/api/offline/pack?exam=g9-math'], ['GET', '/api/paper/weekly?exam=g9-math'], ['GET', `/api/family/card/${familyToken}`],
      ['GET', `/api/family/review/${familyToken}`], ['GET', '/api/share/week'], ['GET', '/api/referral'], ['POST', '/api/report', { questionId: 's-001', note: 'x' }],
      ...AI_PATHS,
    ];
    for (const [m, p, b] of every) {
      const r = await c.call(m, p, b);
      expect(r.status, `${m} ${p}`).toBeLessThan(500);
    }
    expect(calls).toEqual([]);
  });

  it('control: with both the switch and the server setting on, the tutor does reach the cheap model', async () => {
    const env = prodEnv({ TUTOR_LIVE: '1' });
    expect((await setSwitch(env, 'tutor', true)).status).toBe(200);
    const c = await pinCaller(env);
    await c.call('POST', '/api/tutor', { questionId: 's-001', message: 'ليش؟', history: [] });
    expect(calls.some((x) => x.startsWith('workers-ai'))).toBe(true);
    expect(calls.some((x) => x.startsWith('fetch'))).toBe(false); // never Claude unless TUTOR_ENGINE=claude
    await setSwitch(env, 'tutor', false);
  });

  it('an injected AI client is never even built while the modules are off', async () => {
    const built = vi.fn((): AiClient => { throw new Error('AI client built while switched off'); });
    const env = prodEnv({});
    for (const k of ['photo_marking', 'tutor']) await setSwitch(env, k, false);
    const { pins } = await createPack(env, { teacherRef: 'ai2', size: 25, priceIqd: 1, paid: true, now: NOW });
    const c = makeClient(env, { ...deps, ai: built }, ip());
    await c.call('POST', '/api/pin/redeem', { pin: formatPin(pins[0]!) });
    for (const [m, p, b] of AI_PATHS) expect((await c.call(m, p, b)).status).toBe(404);
    expect(built).not.toHaveBeenCalled();
  });
});
