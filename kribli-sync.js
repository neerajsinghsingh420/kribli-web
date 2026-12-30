/* KRIBLI admin  <->  Supabase sync
 * Loaded by admin.html (after supabase-js). Zero MutationObserver, zero click hooks.
 *
 * Flow:  admin edits -> localStorage save (existing code)
 *        -> debounced sync (1 timer) -> upload new photos to Storage -> upsert `products` by SKU
 *        -> storefront (index.html) reads the same `products` table (+ realtime refresh)
 */
(function () {
  'use strict';
  if (window.__krSync) return;
  window.__krSync = true;

  const SUPABASE_URL = 'https://krhewsmeeljgrckpbvlo.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_ypen0RxV4Sdn3rU2p0jiIQ_3OnnJtnY';
  const BUCKET = 'product-images';
  const ADMIN_KEY = 'kribli_admin_os_final_v1';
  const HASH_KEY = 'kribli_sync_hashes_v1';
  const MAX_SIDE = 1400;            // photos are resized before upload (fast storefront)

  // admin category  -> storefront category
  const CAT_TO_STORE = {
    'Rings': 'Rings', 'Bracelets & Bangles': 'Bracelets', 'Necklaces & Chains': 'Necklaces',
    'Earrings': 'Earrings', 'Men Edit': 'Men'
  };
  // storefront category -> admin category
  const CAT_TO_ADMIN = {
    'Rings': 'Rings', 'Bracelets': 'Bracelets & Bangles', 'Necklaces': 'Necklaces & Chains',
    'Earrings': 'Earrings', 'Men': 'Men Edit', 'Couple Bands': 'Couple Bands'
  };
  // admin sub-category -> storefront sub-category (names must match MEGA_MENU_DATA styles in index.html)
  const SUB_TO_STORE = {
    'Statement Rings': 'Statement Nail Rings', 'Nail Rings': 'Statement Nail Rings',
    'Cuff Bracelets': 'Cuff Bangles', 'Bangles (Inch)': 'Cuff Bangles',
    'Pendants': 'Minimal Pendants', 'Studs & Tops': 'Studs', 'Jhumkas': 'Statement Drops',
    'Signet Rings': 'Dual-Tone Rings', 'Cuban Chains': 'Men Chains', 'Men Cuffs': 'Kadas & Cuffs'
  };

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: true, storage: sessionStorage, autoRefreshToken: true }
  });

  let session = null, pulled = false, busy = false, again = false, timer = null;
  const known = new Set();                         // SKUs that exist in Supabase (for removal detection)
  let hashes = {};
  try { hashes = JSON.parse(localStorage.getItem(HASH_KEY) || '{}') || {}; } catch (_) { hashes = {}; }

  const getDb = () => (typeof db !== 'undefined' && db) ? db : (window.db || null);
  const _origSet = Storage.prototype.setItem;
  const saveHashes = () => { try { _origSet.call(localStorage, HASH_KEY, JSON.stringify(hashes)); } catch (_) {} };
  const persistAdminDb = () => { try { const d = getDb(); if (d) _origSet.call(localStorage, ADMIN_KEY, JSON.stringify(d)); } catch (_) {} };

  /* ---------------- tiny status bar ---------------- */
  const bar = document.createElement('div');
  bar.id = 'kr-sync-bar';
  bar.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:99999;background:#0b1010;color:#f5f2e8;border:1px solid #d4af5a66;border-radius:12px;padding:10px 12px;font:12px/1.4 system-ui,sans-serif;max-width:340px;box-shadow:0 8px 30px #000a';
  bar.innerHTML =
    '<div id="kr-sync-msg" style="margin-bottom:6px">Supabase: connecting…</div>' +
    '<div id="kr-sync-login" style="display:none;gap:6px;flex-wrap:wrap">' +
      '<input id="kr-sync-email" type="email" placeholder="admin email" autocomplete="username" style="flex:1 1 100%;padding:6px;border-radius:6px;border:1px solid #555;background:#111;color:#fff">' +
      '<input id="kr-sync-pass" type="password" placeholder="password" autocomplete="current-password" style="flex:1 1 100%;padding:6px;border-radius:6px;border:1px solid #555;background:#111;color:#fff">' +
      '<button id="kr-sync-login-btn" type="button" style="padding:6px 12px;border-radius:6px;border:0;background:#d4af5a;color:#000;font-weight:600;cursor:pointer">Login</button>' +
    '</div>' +
    '<div id="kr-sync-actions" style="display:none;gap:6px;flex-wrap:wrap">' +
      '<button id="kr-sync-pull" type="button" style="padding:5px 10px;border-radius:6px;border:1px solid #d4af5a;background:transparent;color:#d4af5a;cursor:pointer">Pull from Supabase</button>' +
      '<button id="kr-sync-push" type="button" style="padding:5px 10px;border-radius:6px;border:1px solid #d4af5a;background:transparent;color:#d4af5a;cursor:pointer">Push all</button>' +
      '<button id="kr-sync-out" type="button" style="padding:5px 10px;border-radius:6px;border:1px solid #555;background:transparent;color:#bbb;cursor:pointer">Logout</button>' +
    '</div>';
  document.body.appendChild(bar);
  const $ = (id) => document.getElementById(id);
  function status(text, isErr) { const m = $('kr-sync-msg'); if (m) { m.textContent = text; m.style.color = isErr ? '#fca5a5' : '#f5f2e8'; } }
  function showUi() {
    $('kr-sync-login').style.display = session ? 'none' : 'flex';
    $('kr-sync-actions').style.display = session ? 'flex' : 'none';
  }

  /* ---------------- mapping ---------------- */
  function photosOf(p) {
    const a = Array.isArray(p.photos) ? p.photos : (Array.isArray(p.images) ? p.images : []);
    return a.map(x => typeof x === 'string' ? x : (x && (x.url || x.src || x.data)) || '')
            .filter(x => typeof x === 'string' && x.trim());
  }
  function toRow(p) {
    let category = CAT_TO_STORE[p.cat] || p.cat || 'Rings';
    let sub = SUB_TO_STORE[p.sub] || p.sub || '';
    if (/^couple/i.test(p.sub || '')) { category = 'Couple Bands'; sub = 'Matching Bands'; }
    const photos = photosOf(p).filter(x => !x.startsWith('data:'));        // data: URLs are uploaded first
    const stock = Math.max(0, Number(p.stock) || 0);
    return {
      sku: String(p.sku).trim().toUpperCase(),
      name: p.name,
      category, sub_category: sub,
      price: Number(p.price) || 0,
      mrp: Number(p.mrp) || Number(p.price) || 0,
      stock,
      sizes: p.sizes || [], colors: p.colors || [],
      image_url: photos[0] || null,
      images: photos,
      is_active: stock > 0 && photos.length > 0 && Number(p.price) > 0,   // bina listing website par nahi
      archived: false
    };
  }
  function fromRow(r, local) {
    let cat = CAT_TO_ADMIN[r.category] || r.category || 'Rings';
    let sub = r.sub_category || 'General';
    
    const imgs = (Array.isArray(r.images) && r.images.length) ? r.images : (r.image_url ? [r.image_url] : []);
    return {
      ...(local || {}),
      sku: r.sku, name: r.name, cat, sub,
      price: Number(r.price) || 0, mrp: Number(r.mrp) || Number(r.price) || 0,
      stock: (r.stock === null || r.stock === undefined) ? 1 : Number(r.stock),
      lowThreshold: (local && local.lowThreshold) || 5,
      sizes: Array.isArray(r.sizes) && r.sizes.length ? r.sizes : ((local && local.sizes) || ['Adjustable']),
      colors: Array.isArray(r.colors) && r.colors.length ? r.colors : ((local && local.colors) || ['Gold']),
      blocked: (local && local.blocked) || [],
      photos: imgs,
      date: (local && local.date) || String(r.created_at || '').slice(0, 10)
    };
  }
  const hashRow = (row) => JSON.stringify(row);

  /* ---------------- photo upload ---------------- */
  function resizeToBlob(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => b ? resolve(b) : reject(new Error('image encode failed')), 'image/jpeg', 0.86);
      };
      img.onerror = () => reject(new Error('image decode failed'));
      img.src = dataUrl;
    });
  }
  async function uploadPending(p) {
    if (!Array.isArray(p.photos)) return false;
    let changed = false;
    for (let i = 0; i < p.photos.length; i++) {
      const v = p.photos[i];
      if (typeof v !== 'string' || !v.startsWith('data:')) continue;
      const blob = await resizeToBlob(v);
      const path = String(p.sku).toUpperCase() + '/' + Date.now() + '-' + i + '.jpg';
      const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: 'image/jpeg', upsert: false });
      if (error) throw new Error('photo upload: ' + error.message);
      p.photos[i] = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      changed = true;
    }
    return changed;
  }

  /* ---------------- pull ---------------- */
  async function pull() {
    status('Pulling products…');
    const { data, error } = await sb.from('products').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    const store = getDb(); if (!store) throw new Error('admin store not ready');
    const local = new Map((store.products || []).map(p => [String(p.sku).toUpperCase(), p]));
    const merged = [], fixes = [];
    known.clear();
    (data || []).forEach(r => {
      if (r.archived) return;
      let sku = r.sku;
      if (!sku) { sku = 'KR-' + String(r.id).replace(/-/g, '').slice(0, 6).toUpperCase(); fixes.push({ id: r.id, sku }); }
      r.sku = String(sku).toUpperCase();
      known.add(r.sku);
      merged.push(fromRow(r, local.get(r.sku)));
      local.delete(r.sku);
    });
    const localOnly = Array.from(local.values());               // created offline / not pushed yet: keep
    store.products = merged.concat(localOnly);
    for (const f of fixes) await sb.from('products').update({ sku: f.sku }).eq('id', f.id);
    // remote is the baseline: only locally-changed SKUs are pushed from now on
    hashes = {};
    merged.forEach(p => { hashes[p.sku] = hashRow(toRow(p)); });
    saveHashes(); persistAdminDb();
    pulled = true;
    if (typeof render === 'function') render();
    status('Pulled ' + merged.length + ' products' + (localOnly.length ? ' (+' + localOnly.length + ' local-only, will sync)' : ''));
    if (localOnly.length) schedule();
  }

  /* ---------------- push ---------------- */
  async function syncNow() {
    if (busy) { again = true; return; }
    busy = true;
    try {
      if (!session) { status('Please sign in — until then, changes are saved locally only.'); return; }
      if (!pulled) return;
      const store = getDb(); if (!store || !Array.isArray(store.products)) return;
      const rows = []; let uploaded = false;
      for (const p of store.products) {
        if (!p || !p.sku || !p.name) continue;
        if (await uploadPending(p)) uploaded = true;
        const row = toRow(p), h = hashRow(row);
        if (hashes[row.sku] !== h) rows.push({ row, h });
      }
      const current = new Set(store.products.filter(p => p && p.sku).map(p => String(p.sku).toUpperCase()));
      const removed = Array.from(known).filter(s => !current.has(s));
      if (!rows.length && !removed.length) { if (uploaded) persistAdminDb(); status('Synced ✓ (no changes)'); return; }
      status('Syncing…');
      if (rows.length) {
        const { error } = await sb.from('products').upsert(rows.map(r => r.row), { onConflict: 'sku' });
        if (error) throw error;
        rows.forEach(r => { hashes[r.row.sku] = r.h; known.add(r.row.sku); });
      }
      if (removed.length) {
        const { error } = await sb.from('products').update({ is_active: false, archived: true }).in('sku', removed);
        if (error) throw error;
        removed.forEach(s => { known.delete(s); delete hashes[s]; });
      }
      saveHashes(); if (uploaded) persistAdminDb();
      status('Synced ✓ ' + rows.length + ' updated' + (removed.length ? ', ' + removed.length + ' removed' : '') + ' — ' + new Date().toLocaleTimeString());
    } catch (e) {
      status('Sync error: ' + (e && e.message ? e.message : e), true);
    } finally {
      busy = false;
      if (again) { again = false; schedule(); }
    }
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(syncNow, 1200); }

  // Every existing admin save goes through localStorage.setItem(ADMIN_KEY, …) -> just schedule one debounced sync.
  Storage.prototype.setItem = function (k) {
    try { return _origSet.apply(this, arguments); }
    finally { if (k === ADMIN_KEY && this === window.localStorage) schedule(); }
  };

  /* ---------------- auth ---------------- */
  async function onSession(s) {
    session = s || null; showUi();
    if (!session) { pulled = false; status('Supabase: please sign in with your admin email and password.'); return; }
    try { await pull(); } catch (e) { status('Pull error: ' + (e.message || e), true); }
  }
  $('kr-sync-login-btn').onclick = async () => {
    const email = $('kr-sync-email').value.trim(), password = $('kr-sync-pass').value;
    status('Logging in…');
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return status('Login failed: ' + error.message, true);
    $('kr-sync-pass').value = '';
    onSession(data.session);
  };
  $('kr-sync-out').onclick = async () => { await sb.auth.signOut(); onSession(null); };
  $('kr-sync-pull').onclick = () => pull().catch(e => status('Pull error: ' + (e.message || e), true));
  $('kr-sync-push').onclick = () => { hashes = {}; syncNow(); };

  sb.auth.getSession().then(({ data }) => onSession(data && data.session));
  window.krSync = { pull, push: () => { hashes = {}; return syncNow(); }, _toRow: toRow, _fromRow: fromRow };
})();
