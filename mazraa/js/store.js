'use strict';
/* حفظ البيانات على الجهاز
   The data has two homes on the device: localStorage, written at once, and IndexedDB, which is roomier and also keeps the
   state at the end of each of the last days. On opening, the newer of the two wins, so losing one home loses nothing.
   A third home is optional: a folder on the disk that the user picks, where a backup file is rewritten after every change.
   Updates of the program never touch any of these. If a new version needs the data reshaped, UPGRADE (version.js) does it,
   after a copy of the data as it was has been set aside. */
const Store = (() => {
  const NS = APP.ns, K = { db: NS === 'mazraa' ? 'mazraa-db-v1' : NS + '-db', rev: NS + '-rev', meta: NS + '-meta' }, KEEP_DAYS = 14, KEEP_MARKS = 8, KEEP_FILES = 30;
  let idb = null, dir = null, chain = Promise.resolve(), dirTimer = 0;
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
  const meta = () => { try { return JSON.parse(ls.get(K.meta) || '{}') || {}; } catch (e) { return {}; } }, setMeta = o => ls.set(K.meta, JSON.stringify(Object.assign(meta(), o)));
  const open = () => new Promise(res => { try { const rq = indexedDB.open(NS + '-store', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('kv'); rq.onsuccess = () => res(rq.result); rq.onerror = rq.onblocked = () => res(null); } catch (e) { res(null); } });
  const run = (mode, fn) => new Promise(res => { if (!idb) return res(undefined); try { const t = idb.transaction('kv', mode), rq = fn(t.objectStore('kv')); if (mode === 'readonly') { rq.onsuccess = () => res(rq.result); rq.onerror = () => res(undefined); } else { t.oncomplete = () => res(true); t.onerror = t.onabort = () => res(false); } } catch (e) { res(undefined); } });
  const kv = { get: k => run('readonly', s => s.get(k)), put: (k, v) => run('readwrite', s => s.put(v, k)), del: k => run('readwrite', s => s.delete(k)), keys: () => run('readonly', s => s.getAllKeys()) };
  const valid = d => !!d && Array.isArray(d.docs) && Array.isArray(d.accounts) && !!d.set && typeof d.set === 'object';
  const parse = s => { try { const d = JSON.parse(s); return valid(d) ? d : null; } catch (e) { return null; } };
  /* a backup file: the data with a small label in front. Older files that are the bare data are still read. */
  const wrap = json => `{"app":"mazraa","ver":"${VERSION}","at":"${new Date().toISOString()}","db":${json}}`, pack = DB => wrap(JSON.stringify(DB));
  const unpack = text => { try { const o = JSON.parse(text); return o && o.app === 'mazraa' && valid(o.db) ? o.db : valid(o) ? o : null; } catch (e) { return null; } };

  async function init() { idb = await open(); dir = (await kv.get('dir')) || null; if (NS !== 'mazraa' && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
  async function load() { const a = parse(ls.get(K.db)), rec = await kv.get('db'), b = rec ? parse(rec.json) : null; return a && b ? ((b.rev || 0) > (a.rev || 0) ? b : a) : a || b; }
  function save(DB) { DB.rev = Math.max(DB.rev || 0, +(ls.get(K.rev) || 0)) + 1; DB.at = Date.now(); const json = JSON.stringify(DB), rev = DB.rev, at = DB.at, n = DB.docs.length, day = TODAY, ok = ls.set(K.db, json);
    if (!ok) ls.del(K.db); ls.set(K.rev, String(rev));
    chain = chain.then(async () => { await kv.put('db', { rev, json, at }); await kv.put('snap:' + day, { rev, json, at, n }); await prune(); });
    clearTimeout(dirTimer); dirTimer = setTimeout(() => writeDir(wrap(json), day), 2000); return ok || !!idb; }
  const flush = () => chain;
  /* another window of the program has saved since this one read the data */
  const fresh = DB => +(ls.get(K.rev) || 0) <= (DB.rev || 0);
  async function prune() { const ks = ((await kv.keys()) || []).map(String), days = ks.filter(k => k.startsWith('snap:')).sort(), marks = ks.filter(k => k.startsWith('mark:')).sort(); for (const k of days.slice(0, Math.max(0, days.length - KEEP_DAYS))) await kv.del(k); for (const k of marks.slice(0, Math.max(0, marks.length - KEEP_MARKS))) await kv.del(k); }
  /* a copy set aside before something that replaces the data: a restore, a wipe, an upgrade */
  async function mark(label, DB) { const at = Date.now(); await chain; await kv.put('mark:' + at, { rev: DB.rev || 0, json: JSON.stringify(DB), at, n: DB.docs.length, label }); await prune(); }
  async function copies() { const ks = ((await kv.keys()) || []).map(String).filter(k => /^(snap|mark):/.test(k)), out = []; for (const k of ks) { const r = await kv.get(k); if (r) out.push({ k, at: r.at, n: r.n || 0, label: r.label || '', day: k.startsWith('snap:') ? k.slice(5) : '' }); } return out.sort((a, b) => b.at - a.at); }
  const copy = async k => { const r = await kv.get(k); return r ? parse(r.json) : null; };

  /* reshape saved data for this version of the program. Returns 'same', 'upgraded' or 'newer' (made by a later version). */
  function upgrade(db) { const from = db.v || 1; if (from > SCHEMA) return 'newer'; for (let v = from + 1; v <= SCHEMA; v++) { UPGRADE[v](db); db.v = v; } return from < SCHEMA ? 'upgraded' : 'same'; }
  /* fill in anything a newer version expects to find, without touching what is there */
  function tidy(db) { db.v = db.v || 1; db.seq = db.seq || 0; db.nos = db.nos || {}; for (const k of ['parties', 'items', 'fields', 'herds']) if (!Array.isArray(db[k])) db[k] = [];
    db.set = Object.assign({ farm: '', balePrice: 16, cutDays: 35, fatDays: 90, gest: 150, tmode: 'market' }, db.set);
    const have = new Set(db.accounts.map(a => a.c)); let added = false; Engine.ACC0.forEach(a => { if (!have.has(a.c)) { db.accounts.push(Object.assign({}, a)); added = true; } }); if (added) db.accounts.sort((a, b) => a.c < b.c ? -1 : 1); return db; }

  /* the folder on the disk */
  const canDir = () => typeof window.showDirectoryPicker === 'function';
  async function dirState() { if (!dir) return 'none'; try { return await dir.queryPermission({ mode: 'readwrite' }); } catch (e) { return 'denied'; } }
  async function pickDir(h) { dir = h || await window.showDirectoryPicker({ mode: 'readwrite', id: 'mazraa-backup' }); await kv.put('dir', dir); setMeta({ dirName: dir.name || '', dirErr: '' }); return dir.name || ''; }
  async function allowDir() { if (!dir) return false; try { return (await dir.requestPermission({ mode: 'readwrite' })) === 'granted'; } catch (e) { return false; } }
  async function dropDir() { dir = null; await kv.del('dir'); setMeta({ dirName: '', dirAt: 0, dirErr: '' }); }
  async function writeDir(text, day) { if (!dir || (await dirState()) !== 'granted') return false;
    try { const put = async name => { const fh = await dir.getFileHandle(name, { create: true }), w = await fh.createWritable(); await w.write(text); await w.close(); };
      await put('mazraa-latest.json'); await put('mazraa-' + day + '.json');
      const old = []; for await (const name of dir.keys()) if (/^mazraa-\d{4}-\d\d-\d\d\.json$/.test(name)) old.push(name); old.sort(); for (const name of old.slice(0, Math.max(0, old.length - KEEP_FILES))) await dir.removeEntry(name);
      setMeta({ dirAt: Date.now(), dirErr: '' }); return true; } catch (e) { setMeta({ dirErr: String((e && e.message) || e) }); return false; } }
  const writeDirNow = DB => { clearTimeout(dirTimer); return writeDir(pack(DB), TODAY); };
  return { K, kv, init, load, save, flush, fresh, meta, setMeta, mark, copies, copy, pack, unpack, upgrade, tidy, canDir, dirState, pickDir, allowDir, dropDir, writeDirNow };
})();
