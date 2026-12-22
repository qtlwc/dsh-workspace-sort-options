const ROUTE_PATH = '/api/plugins/workspace-sort/timestamps';
const MAX_CONCURRENCY = 4;

/**
 * Update prompt/response timestamps from one SessionEvent.
 * - lastPromptAt: matches DSH's sessionListMetadata rule (user/message with source.kind === 'user').
 * - lastResponseAt: latest assistant/message event timestamp.
 */
export function foldEventTimestamps(state, event) {
  if (!event || typeof event !== 'object') return state;
  const time = event.time;
  if (typeof time !== 'number' || !Number.isFinite(time) || time < 0) return state;

  let lastPromptAt = state.lastPromptAt;
  let lastResponseAt = state.lastResponseAt;
  let changed = false;

  if (
    event.type === 'user/message' &&
    event.data &&
    typeof event.data === 'object' &&
    event.data.source &&
    event.data.source.kind === 'user'
  ) {
    if (lastPromptAt === null || time > lastPromptAt) {
      lastPromptAt = time;
      changed = true;
    }
  } else if (event.type === 'assistant/message') {
    if (lastResponseAt === null || time > lastResponseAt) {
      lastResponseAt = time;
      changed = true;
    }
  }

  return changed ? { lastPromptAt, lastResponseAt } : state;
}

/**
 * Fold an array of SessionEvents into { lastPromptAt, lastResponseAt }.
 */
export function extractTimestamps(events, seed) {
  let state = seed
    ? {
        lastPromptAt: typeof seed.lastPromptAt === 'number' && Number.isFinite(seed.lastPromptAt) ? seed.lastPromptAt : null,
        lastResponseAt: typeof seed.lastResponseAt === 'number' && Number.isFinite(seed.lastResponseAt) ? seed.lastResponseAt : null,
      }
    : { lastPromptAt: null, lastResponseAt: null };
  if (!Array.isArray(events)) return state;
  for (let i = 0; i < events.length; i += 1) {
    state = foldEventTimestamps(state, events[i]);
  }
  return state;
}

function isTopLevelRecord(header) {
  if (!header || typeof header !== 'object') return false;
  return header.origin !== 'subagent' && header.origin !== 'side';
}

function sameRevision(a, b) {
  if (Object.is(a, b)) return true;
  if (a === undefined || b === undefined || a === null || b === null) return false;
  if (typeof a === 'object' && typeof b === 'object') {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  return false;
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export const __test__ = {
  foldEventTimestamps,
  extractTimestamps,
  isTopLevelRecord,
  sameRevision,
};

export function apply(ctx) {
  ctx.inject(['webServer', 'sessionQuery', 'sessions'], (subCtx) => {
    const cache = new Map();
    let inFlight = null;
    let disposed = false;

    async function readLiveTimestamps(session) {
      const id = session.id;
      const currentSeq = typeof session.seq === 'number' && Number.isFinite(session.seq) ? session.seq : 0;
      const prev = cache.get(id);
      if (prev && prev.isLive && prev.liveSeq === currentSeq) {
        return { lastPromptAt: prev.lastPromptAt, lastResponseAt: prev.lastResponseAt };
      }

      if (prev && prev.isLive && typeof prev.liveSeq === 'number' && prev.liveSeq >= 0 && prev.liveSeq < currentSeq) {
        const delta = await session.readEvents(prev.liveSeq, currentSeq);
        const next = extractTimestamps(delta, prev);
        cache.set(id, {
          isLive: true,
          liveSeq: currentSeq,
          lastPromptAt: next.lastPromptAt,
          lastResponseAt: next.lastResponseAt,
        });
        return next;
      }

      const events = await session.readEvents(0, currentSeq);
      const next = extractTimestamps(events, null);
      cache.set(id, {
        isLive: true,
        liveSeq: currentSeq,
        lastPromptAt: next.lastPromptAt,
        lastResponseAt: next.lastResponseAt,
      });
      return next;
    }

    async function readColdTimestamps(sessionId) {
      const persistence = subCtx.get('sessionPersistence');
      const prev = cache.get(sessionId);

      if (persistence && typeof persistence.stat === 'function' && typeof persistence.open === 'function') {
        const stat = await persistence.stat(sessionId);
        if (!stat) {
          return { lastPromptAt: null, lastResponseAt: null };
        }
        const hasStatCount = typeof stat.eventCount === 'number' && Number.isFinite(stat.eventCount);
        const hasStatSize = typeof stat.sizeBytes === 'number' && Number.isFinite(stat.sizeBytes);

        if (
          prev &&
          !prev.isLive &&
          sameRevision(prev.revision, stat.revision) &&
          (!hasStatCount || prev.eventCount === stat.eventCount) &&
          (!hasStatSize || prev.sizeBytes === stat.sizeBytes)
        ) {
          return { lastPromptAt: prev.lastPromptAt, lastResponseAt: prev.lastResponseAt };
        }

        const handle = await persistence.open(sessionId, 'read');
        try {
          const canIncremental =
            prev &&
            !prev.isLive &&
            hasStatCount &&
            typeof prev.eventCount === 'number' &&
            prev.eventCount > 0 &&
            stat.eventCount > prev.eventCount &&
            (!hasStatSize || typeof prev.sizeBytes !== 'number' || stat.sizeBytes >= prev.sizeBytes);

          const offset = canIncremental ? prev.eventCount : 0;
          const seed = canIncremental ? prev : null;
          const read = await handle.read(offset);
          const events = read && Array.isArray(read.events) ? read.events : [];
          const next = extractTimestamps(events, seed);
          cache.set(sessionId, {
            isLive: false,
            revision: stat.revision,
            eventCount: offset + events.length,
            sizeBytes: hasStatSize ? stat.sizeBytes : undefined,
            lastPromptAt: next.lastPromptAt,
            lastResponseAt: next.lastResponseAt,
          });
          return next;
        } finally {
          try {
            await handle.close();
          } catch {
            // Ignore close errors after read completion.
          }
        }
      }

      // Fallback when sessionPersistence is not mounted.
      if (prev && !prev.isLive) {
        return { lastPromptAt: prev.lastPromptAt, lastResponseAt: prev.lastResponseAt };
      }
      const log = await subCtx.sessionQuery.readSession(sessionId);
      const next = extractTimestamps(log && log.events, null);
      cache.set(sessionId, {
        isLive: false,
        revision: undefined,
        eventCount: Array.isArray(log && log.events) ? log.events.length : 0,
        sizeBytes: undefined,
        lastPromptAt: next.lastPromptAt,
        lastResponseAt: next.lastResponseAt,
      });
      return next;
    }

    async function collectAllTimestamps() {
      const records = await subCtx.sessionQuery.listSessions();
      const visibleRecords = records.filter((rec) => rec && isTopLevelRecord(rec.header));
      const seenIds = new Set();
      const timestamps = {};

      let cursor = 0;
      const workerCount = Math.min(MAX_CONCURRENCY, visibleRecords.length);
      const workers = [];

      async function runWorker() {
        while (!disposed) {
          const idx = cursor;
          cursor += 1;
          if (idx >= visibleRecords.length) break;
          const rec = visibleRecords[idx];
          const id = rec.header.id;
          seenIds.add(id);
          try {
            const live = subCtx.sessions.get(id);
            const value = live ? await readLiveTimestamps(live) : await readColdTimestamps(id);
            timestamps[id] = value;
          } catch (err) {
            const fallback = cache.get(id);
            timestamps[id] = fallback
              ? { lastPromptAt: fallback.lastPromptAt, lastResponseAt: fallback.lastResponseAt }
              : { lastPromptAt: null, lastResponseAt: null };
            const logger = subCtx.logger;
            if (logger && typeof logger.warn === 'function') {
              logger.warn(`workspace-sort-options: failed to read timestamps for ${id}: ${String(err)}`);
            }
          }
        }
      }

      for (let i = 0; i < workerCount; i += 1) {
        workers.push(runWorker());
      }
      await Promise.all(workers);

      for (const key of cache.keys()) {
        if (!seenIds.has(key)) cache.delete(key);
      }

      return {
        ok: true,
        timestamps,
        serverTime: Date.now(),
      };
    }

    function getOrCompute() {
      if (inFlight) return inFlight;
      const p = collectAllTimestamps().finally(() => {
        if (inFlight === p) inFlight = null;
      });
      inFlight = p;
      return p;
    }

    subCtx.on('session/event', (session, event) => {
      if (!session || !isTopLevelRecord(session.header)) return;
      const prev = cache.get(session.id);
      if (!prev || !prev.isLive) return;
      const next = foldEventTimestamps(prev, event);
      const seq = typeof session.seq === 'number' && Number.isFinite(session.seq) ? session.seq : prev.liveSeq;
      if (next !== prev || seq !== prev.liveSeq) {
        cache.set(session.id, {
          isLive: true,
          liveSeq: seq,
          lastPromptAt: next.lastPromptAt,
          lastResponseAt: next.lastResponseAt,
        });
      }
    });

    subCtx.effect(() => {
      const disposeRoute = subCtx.webServer.register({
        kind: 'exact',
        path: ROUTE_PATH,
        auth: 'required',
        async resource(request) {
          if (request.method !== 'GET' && request.method !== 'HEAD') {
            return new Response(null, { status: 405, headers: { allow: 'GET, HEAD', 'cache-control': 'no-store' } });
          }
          try {
            const payload = await getOrCompute();
            if (request.method === 'HEAD') {
              return new Response(null, {
                status: 200,
                headers: {
                  'content-type': 'application/json; charset=utf-8',
                  'cache-control': 'no-store',
                },
              });
            }
            return jsonResponse(payload, 200);
          } catch (err) {
            return jsonResponse({ ok: false, error: String(err) }, 500);
          }
        },
      });
      return () => {
        disposed = true;
        disposeRoute();
      };
    }, 'workspace-sort-options: timestamps route');
  });
}
