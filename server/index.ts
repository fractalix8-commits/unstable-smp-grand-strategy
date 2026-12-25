import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { advanceCampaign, campaignFingerprint, createInitialCampaign, type CampaignState } from '../src/engine/campaign.js';

type ApiUser = { id: string };
type AuthContext = { client: SupabaseClient; user: ApiUser };

const port = Number(process.env.API_PORT ?? 4000);
const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY;
const allowedOrigin = process.env.ALLOWED_ORIGIN ?? '*';

function send(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > 1_000_000) throw new Error('Request body exceeds 1 MB');
    chunks.push(buffer);
  }
  if (chunks.length === 0) return {};
  const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Expected a JSON object');
  return parsed as Record<string, unknown>;
}

function createUserClient(token: string): SupabaseClient {
  if (!supabaseUrl || !supabaseAnonKey) throw new Error('Supabase environment is not configured');
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${token}` } }
  });
}

async function authenticate(req: IncomingMessage): Promise<AuthContext | null> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  const client = createUserClient(token);
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) return null;
  return { client, user: { id: data.user.id } };
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  res.setHeader('access-control-allow-origin', allowedOrigin);
  res.setHeader('access-control-allow-headers', 'authorization,content-type');
  res.setHeader('access-control-allow-methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  if (req.method === 'GET' && url.pathname === '/health') {
    send(res, 200, { ok: true, service: 'unstable-smp-api', supabaseConfigured: Boolean(supabaseUrl && supabaseAnonKey) });
    return;
  }
  if (!url.pathname.startsWith('/api/')) {
    send(res, 404, { error: 'Route not found' });
    return;
  }
  if (!supabaseUrl || !supabaseAnonKey) {
    send(res, 503, { error: 'Supabase is not configured. No persistent data has been written.' });
    return;
  }

  let auth: AuthContext | null;
  try {
    auth = await authenticate(req);
  } catch {
    send(res, 401, { error: 'Authentication failed' });
    return;
  }
  if (!auth) {
    send(res, 401, { error: 'A valid Supabase access token is required' });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/saves') {
    const { data, error } = await auth.client
      .from('saves')
      .select('id,name,seed,world_tick,paused,simulation_speed,state_version,created_at,updated_at')
      .order('updated_at', { ascending: false });
    if (error) return send(res, 400, { error: error.message });
    send(res, 200, { saves: data ?? [] });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/saves') {
    let body: Record<string, unknown>;
    try { body = await readJson(req); } catch (error) {
      send(res, 400, { error: error instanceof Error ? error.message : 'Invalid JSON' });
      return;
    }
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
    const seed = Number.isSafeInteger(body.seed) ? Number(body.seed) : 20240421;
    if (!name) return send(res, 400, { error: 'A save name is required' });
    const initialState = createInitialCampaign(seed);
    const { data, error } = await auth.client.rpc('create_save_with_snapshot', {
      p_name: name,
      p_seed: seed,
      p_state: initialState,
      p_state_hash: campaignFingerprint(initialState)
    });
    if (error) return send(res, 400, { error: error.message });
    send(res, 201, { save: data, snapshotCreated: true });
    return;
  }

  const saveMatch = url.pathname.match(/^\/api\/saves\/([0-9a-f-]{36})$/i);
  if (req.method === 'GET' && saveMatch) {
    const saveId = saveMatch[1];
    const { data: save, error: saveError } = await auth.client
      .from('saves').select('id,name,seed,world_tick,paused,simulation_speed,state_version,created_at,updated_at')
      .eq('id', saveId).maybeSingle();
    if (saveError) return send(res, 400, { error: saveError.message });
    if (!save) return send(res, 404, { error: 'Save not found' });
    const { data: snapshot, error: snapshotError } = await auth.client
      .from('world_snapshots').select('world_tick,state_version,state,state_hash,created_at')
      .eq('save_id', saveId).order('world_tick', { ascending: false }).limit(1).maybeSingle();
    if (snapshotError) return send(res, 400, { error: snapshotError.message });
    send(res, 200, { save, snapshot: snapshot ?? null });
    return;
  }

  const advanceMatch = url.pathname.match(/^\/api\/saves\/([0-9a-f-]{36})\/advance$/i);
  if (req.method === 'POST' && advanceMatch) {
    let body: Record<string, unknown>;
    try { body = await readJson(req); } catch (error) {
      send(res, 400, { error: error instanceof Error ? error.message : 'Invalid JSON' });
      return;
    }
    const saveId = advanceMatch[1];
    const { data: save, error: saveError } = await auth.client
      .from('saves').select('id,world_tick').eq('id', saveId).maybeSingle();
    if (saveError) return send(res, 400, { error: saveError.message });
    if (!save) return send(res, 404, { error: 'Save not found' });
    const expectedTick = Number.isSafeInteger(body.expectedTick) ? Number(body.expectedTick) : save.world_tick;
    if (expectedTick !== save.world_tick) {
      return send(res, 409, { error: 'Stale world tick', currentWorldTick: save.world_tick });
    }
    const { data: snapshot, error: snapshotError } = await auth.client
      .from('world_snapshots').select('state').eq('save_id', saveId)
      .order('world_tick', { ascending: false }).limit(1).maybeSingle();
    if (snapshotError) return send(res, 400, { error: snapshotError.message });
    if (!snapshot?.state) return send(res, 409, { error: 'Save has no initial snapshot' });
    const nextCampaign = advanceCampaign(snapshot.state as CampaignState);
    const newTick = save.world_tick + 1;
    const events = [
      ...nextCampaign.game.events.filter(event => event.tick === newTick).map(event => ({
        event_type: 'day_advance', title: event.title, description: event.description
      })),
      ...nextCampaign.world.events.filter(event => event.tick === newTick).map(event => ({
        event_type: 'autonomous_world', title: event.title, description: event.description
      }))
    ];
    const { data, error } = await auth.client.rpc('advance_save_with_snapshot', {
      p_save_id: saveId,
      p_expected_tick: save.world_tick,
      p_new_tick: newTick,
      p_state: nextCampaign,
      p_state_hash: campaignFingerprint(nextCampaign),
      p_events: events
    });
    if (error) {
      const status = error.message.includes('STALE_WORLD_TICK') ? 409 : 400;
      return send(res, status, { error: error.message });
    }
    send(res, 200, { result: data, state: nextCampaign });
    return;
  }

  const orderMatch = url.pathname.match(/^\/api\/saves\/([0-9a-f-]{36})\/orders$/i);
  if (req.method === 'POST' && orderMatch) {
    let body: Record<string, unknown>;
    try { body = await readJson(req); } catch (error) {
      send(res, 400, { error: error instanceof Error ? error.message : 'Invalid JSON' });
      return;
    }
    const orderType = typeof body.orderType === 'string' ? body.orderType.trim().slice(0, 80) : '';
    if (!orderType || !body.payload || typeof body.payload !== 'object' || Array.isArray(body.payload)) {
      return send(res, 400, { error: 'orderType and an object payload are required' });
    }
    const { data: targetSave, error: saveError } = await auth.client
      .from('saves').select('world_tick').eq('id', orderMatch[1]).maybeSingle();
    if (saveError) return send(res, 400, { error: saveError.message });
    if (!targetSave) return send(res, 404, { error: 'Save not found' });
    const requestedTick = Number.isSafeInteger(body.worldTick) ? Number(body.worldTick) : targetSave.world_tick;
    if (requestedTick !== targetSave.world_tick) {
      return send(res, 409, { error: 'Order is based on a stale world tick', currentWorldTick: targetSave.world_tick });
    }
    const { data, error } = await auth.client.from('player_orders').insert({
      save_id: orderMatch[1],
      issued_by: auth.user.id,
      world_tick: requestedTick,
      order_type: orderType,
      payload: body.payload
    }).select('id,save_id,world_tick,order_type,payload,status,created_at').single();
    if (error) return send(res, 400, { error: error.message });
    send(res, 202, { order: data, message: 'Order recorded as pending; execution requires the simulation worker.' });
    return;
  }

  send(res, 404, { error: 'Route not found' });
}

const server = createServer((req, res) => {
  void handle(req, res).catch(() => send(res, 500, { error: 'Internal server error' }));
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Unstable SMP API listening on port ${port}`);
});
