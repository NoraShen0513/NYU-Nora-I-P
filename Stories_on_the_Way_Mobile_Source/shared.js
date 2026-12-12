/* Storage adapter: demo works without any backend.
 * Optional Supabase sharing uses the public configuration in content.js.
 * Never put a secret / service-role key in these files. */
window.StoryStore = (() => {
  const memory = [];
  let dbPromise;
  function openDB() {
    if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('No IndexedDB'));
      const req = indexedDB.open('stories-mobile-v1', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('posts', { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }
  async function localList() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const req = db.transaction('posts').objectStore('posts').getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    } catch { return memory.slice(); }
  }
  async function localSave(post) {
    try {
      const db = await openDB();
      await new Promise((resolve, reject) => {
        const tx = db.transaction('posts', 'readwrite');
        tx.objectStore('posts').put(post);
        tx.oncomplete = resolve;
        tx.onerror = tx.onabort = () => reject(tx.error);
      });
      return { ...post, persisted: true };
    } catch {
      const i = memory.findIndex(p => p.id === post.id);
      if (i >= 0) memory[i] = post; else memory.push(post);
      return { ...post, persisted: false };
    }
  }
  const settings = () => STORY_DATA.supabase;
  function isShared() {
    const c = settings();
    return Boolean(c.url && c.publishableKey && /^https:\/\//.test(c.url) &&
      c.publishableKey.startsWith('sb_publishable_'));
  }
  function headers(extra = {}) {
    const key = settings().publishableKey;
    return { apikey: key, ...extra };
  }
  async function request(path, options = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(settings().url.replace(/\/$/, '') + path,
        { ...options, headers: headers(options.headers), signal: controller.signal });
      if (!res.ok) throw new Error(`Shared album request failed (${res.status})`);
      return res;
    } finally { clearTimeout(timeout); }
  }
  function publicURL(path) {
    return settings().url.replace(/\/$/, '') + '/storage/v1/object/public/' +
      encodeURIComponent(settings().bucket) + '/' + path.split('/').map(encodeURIComponent).join('/');
  }
  async function upload(data, id, type) {
    if (!data) return null;
    const blob = await (await fetch(data)).blob();
    if (blob.size > 6 * 1024 * 1024) throw new Error('Media exceeds 6 MB');
    const ext = type === 'image' ? 'jpg' : blob.type.includes('mp4') ? 'm4a' : blob.type.includes('mpeg') ? 'mp3' : blob.type.includes('ogg') ? 'ogg' : 'webm';
    const path = `uploads/${id}/${type}.${ext}`;
    await request('/storage/v1/object/' + encodeURIComponent(settings().bucket) + '/' + path,
      { method: 'POST', headers: { 'Content-Type': blob.type || 'application/octet-stream', 'x-upsert': 'false' }, body: blob });
    return path;
  }
  async function publish(post) {
    if (!isShared() || post.simulated || !post.consent) return localSave({ ...post, scope: 'local' });
    // Cache successful uploads on this object, so retrying a row insert does not re-upload files.
    post.paths = post.paths || {};
    if (post.image && !post.paths.image) post.paths.image = await upload(post.image, post.id, 'image');
    if (post.audio && !post.paths.audio) post.paths.audio = await upload(post.audio, post.id, 'audio');
    const row = { id: post.id, qid: post.qid, role_id:post.roleId || null, station_id:post.stationId || 'tandon', caption: post.text,
      image_path: post.paths.image || null, audio_path: post.paths.audio || null };
    await request('/rest/v1/discoveries', { method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=minimal' }, body: JSON.stringify(row) });
    const shared = { ...post, scope: 'shared', persisted: true,
      image: row.image_path ? publicURL(row.image_path) : '', audio: row.audio_path ? publicURL(row.audio_path) : '' };
    // Keep a local receipt even if the network is unavailable on the next visit.
    await localSave(shared);
    return shared;
  }
  async function list() {
    const local = await localList();
    if (!isShared()) return { posts: local, shared: false, offline: false };
    try {
      const rows=[];let previousFirst='';
      for(let offset=0;;offset+=100){
        const res=await request('/rest/v1/discoveries?select=id,qid,role_id,station_id,caption,image_path,audio_path,created_at&order=created_at.desc,id.desc&limit=100&offset='+offset);
        const page=await res.json();if(!Array.isArray(page))throw Error('Invalid collection');
        if(page.length&&page[0].id===previousFirst)throw Error('Repeated collection page');
        if(page.length)previousFirst=page[0].id;rows.push(...page);if(page.length<100)break;
      }
      const remote = rows.map(r => ({ id: r.id, qid: r.qid, roleId:r.role_id, stationId:r.station_id, text: r.caption,
        image: r.image_path ? publicURL(r.image_path) : '', audio: r.audio_path ? publicURL(r.audio_path) : '',
        createdAt: r.created_at, scope: 'shared', simulated: false, persisted: true }));
      const ids = new Set(remote.map(p => p.id));
      return { posts: [...remote, ...local.filter(p => !ids.has(p.id))], shared: true, offline: false };
    } catch { return { posts: local, shared: true, offline: true }; }
  }
  async function clearLocal() {
    memory.length = 0;
    if (!window.indexedDB) return;
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('posts', 'readwrite');
      tx.objectStore('posts').clear();
      tx.oncomplete = resolve;
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  }
  return { isShared, publish, list, localSave, clearLocal };
})();
