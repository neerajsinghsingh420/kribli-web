/* Banners, category posters aur slogan: photo Storage me upload, phir website par publish */
(function () {
  const note = t => { const c = document.getElementById('krbSyncText'); if (c) c.textContent = t; };
  async function upload(data, folder) {
    const img = new Image(); img.src = data; await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.85));
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.webp`;
    const bucket = window.krbSb.storage.from('product-images');
    const { error } = await bucket.upload(path, blob, { contentType: blob.type });
    if (error) throw error;
    return bucket.getPublicUrl(path).data.publicUrl;
  }
  async function publish() {
    try {
      const cms = db.cms; if (!cms || !window.krbSb) return;
      note('Website par publish ho raha hai…');
      const heroes = cms.heroBanners || [], cats = cms.categoryPosters || [];
      for (const x of [...heroes, ...cats])
        if (String(x.image).startsWith('data:')) x.image = await upload(x.image, 'cms');
      saveDB();
      const rows = [];
      if (heroes.length) rows.push({ key: 'hero_slides', value: heroes.map((b, i) => ({
        tag: `CAMPAIGN ${i + 1} • KRIBLI`, title: b.slogan || 'CRAFTED TO SHINE', subtitle: b.sub || '',
        cta: b.cta || 'SHOP NOW', image_url: b.image || '' })) });
      const thumbs = {};
      cats.forEach(p => { if (p.image) thumbs[p.category === 'Men Edit' ? 'Men' : p.category] = p.image; });
      rows.push({ key: 'cat_thumbs', value: thumbs });
      const strip = String(cms.promoStrip || '').trim(), [left, ...rest] = strip.split(' · ');
      if (strip) rows.push({ key: 'header_slogans', value: { left, right: rest.join(' · ') } });
      const { data, error } = await window.krbSb.from('site_settings').upsert(rows, { onConflict: 'key' }).select('key');
      if (error) throw error;
      if (!data.length) throw new Error('Permission nahi (supabase-fix.sql chalayein)');
      note('Website updated ✓');
    } catch (e) { note('Publish failed: ' + e.message); alert('Publish failed: ' + e.message); }
  }
  let timer;
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-hb-save],[data-cp-save],#cmsSavePromoBtn,.k-rm-slide')) return;
    clearTimeout(timer); timer = setTimeout(publish, 1500);
  }, true);
})();
