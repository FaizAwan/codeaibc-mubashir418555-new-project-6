/* Mobi Social data layer — everything is persisted in localStorage. */
(function () {
  const KEY = 'mobisocial_v1';
  const DAY = 24 * 60 * 60 * 1000;

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function seed() {
    const now = Date.now();
    const users = [
      { id: 'u_sheru', name: 'Sheru Bhai', username: 'sheru', mobile: '+923001234567', password: '123456', country: 'Pakistan', color: '#E91E63', bio: 'Karachi ka sher. Businessman.', followers: ['u_ayan', 'u_haseeb', 'u_zain'], following: ['u_ayan', 'u_haseeb'], verified: true, saved: [] },
      { id: 'u_ayan', name: 'Ayan Khan', username: 'ayan', mobile: '+923217654321', password: '123456', country: 'Pakistan', color: '#4CAF50', bio: 'Cricket lover. Lahore.', followers: ['u_sheru', 'u_haseeb'], following: ['u_sheru', 'u_haseeb'], verified: true, saved: [] },
      { id: 'u_haseeb', name: 'Haseeb Ahmed', username: 'haseeb', mobile: '+923331112233', password: '123456', country: 'Pakistan', color: '#FF9800', bio: 'Software engineer. Tea first.', followers: ['u_sheru', 'u_ayan'], following: ['u_sheru', 'u_ayan'], verified: true, saved: [] },
      { id: 'u_zain', name: 'Zain Ali', username: 'zain', mobile: '+923455556677', password: '123456', country: 'Pakistan', color: '#9C27B0', bio: 'Photographer.', followers: ['u_sheru'], following: ['u_sheru', 'u_ayan'], verified: false, saved: [] }
    ];
    const posts = [
      { id: 'p1', userId: 'u_sheru', type: 'text', text: 'Sab ka salam ho! Aaj dukaan pe mast rush tha. #SheruBhai #Karachi', media: null, likes: ['u_ayan', 'u_haseeb'], comments: [{ id: 'c1', userId: 'u_ayan', text: 'Sheru bhai top!', ts: now - 5 * 3600e3, replies: [{ id: 'c2', userId: 'u_sheru', text: 'Shukriya bhai', ts: now - 4 * 3600e3 }] }], shares: 3, ts: now - 6 * 3600e3 },
      { id: 'p2', userId: 'u_ayan', type: 'photo', text: 'Evening cricket at the ground. What a match! #cricket', media: 'grad:cricket', likes: ['u_sheru', 'u_haseeb', 'u_zain'], comments: [], shares: 1, ts: now - 9 * 3600e3 },
      { id: 'p3', userId: 'u_haseeb', type: 'text', text: 'Just deployed my first full-stack app today. Hard work pays off! #coding #developer', media: null, likes: ['u_ayan'], comments: [{ id: 'c3', userId: 'u_sheru', text: 'Well done mere bhai!', ts: now - 2 * 3600e3, replies: [] }], shares: 0, ts: now - 3 * 3600e3 },
      { id: 'p4', userId: 'u_zain', type: 'photo', text: 'Golden hour shot from Margalla hills. #photography #islamabad', media: 'grad:hills', likes: ['u_sheru', 'u_haseeb'], comments: [], shares: 2, ts: now - 20 * 3600e3 }
    ];
    const stories = [
      { id: 's1', userId: 'u_ayan', ts: now - 2 * 3600e3, bg: 'linear-gradient(135deg,#4CAF50,#81C784)', label: 'At the match' },
      { id: 's2', userId: 'u_haseeb', ts: now - 5 * 3600e3, bg: 'linear-gradient(135deg,#FF9800,#FFCC80)', label: 'Late night coding' },
      { id: 's3', userId: 'u_zain', ts: now - 8 * 3600e3, bg: 'linear-gradient(135deg,#9C27B0,#CE93D8)', label: 'Golden hour' }
    ];
    const chats = [
      { id: 'ch1', users: ['u_sheru', 'u_ayan'], messages: [
        { id: 'm1', from: 'u_ayan', text: 'Sheru bhai, kal match aa rahe ho?', ts: now - 26 * 3600e3 },
        { id: 'm2', from: 'u_sheru', text: 'InshaAllah zaroor!', ts: now - 25 * 3600e3 }
      ]},
      { id: 'ch2', users: ['u_sheru', 'u_haseeb'], messages: [
        { id: 'm3', from: 'u_haseeb', text: 'Bhai, naya project bana diya hai!', ts: now - 4 * 3600e3 }
      ]}
    ];
    const notifications = [
      { id: 'n1', to: 'u_sheru', from: 'u_ayan', type: 'follow', ref: null, ts: now - 30 * 3600e3, read: true },
      { id: 'n2', to: 'u_sheru', from: 'u_haseeb', type: 'like', ref: 'p1', ts: now - 5 * 3600e3, read: false }
    ];
    return { users, posts, stories, chats, notifications, session: null };
  }

  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); }
  catch (e) { db = seed(); }
  if (!db.users) db = seed();

  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }

  /* Remove stories older than 24 hours */
  function cleanStories() {
    const before = db.stories.length;
    db.stories = db.stories.filter(s => Date.now() - s.ts < DAY);
    if (db.stories.length !== before) save();
  }
  cleanStories();

  /* Normalise a mobile number to +92 form. Accepts 0300..., 92..., +92..., spaces/dashes. */
  function normalizeMobile(raw) {
    let d = String(raw || '').replace(/[\s\-()]/g, '');
    if (/^0\d{10}$/.test(d)) d = '+92' + d.slice(1);
    else if (/^92\d{10}$/.test(d)) d = '+' + d;
    return d;
  }
  function isValidMobile(raw) {
    const d = String(raw || '').replace(/[\s\-()]/g, '');
    return /^(\+?92|0)\d{10}$/.test(d);
  }

  /* Find a user by username (with/without @, any case) or mobile number. */
  function findUserByLogin(login) {
    const q = String(login || '').trim();
    if (!q) return null;
    const uname = q.replace(/^@/, '').toLowerCase();
    const mob = normalizeMobile(q);
    return db.users.find(u => u.username.toLowerCase() === uname || u.mobile === mob) || null;
  }

  const API = {
    get users() { return db.users; },
    get posts() { return db.posts; },
    get stories() { return db.stories; },
    get chats() { return db.chats; },
    get notifications() { return db.notifications; },
    uid, save, normalizeMobile, isValidMobile, findUserByLogin, DAY,

    user(id) { return db.users.find(u => u.id === id) || null; },
    post(id) { return db.posts.find(p => p.id === id) || null; },

    signup(name, username, password, country, mobile) {
      username = username.trim();
      if (!name.trim()) return { error: 'Please enter your full name.' };
      if (!/^[A-Za-z0-9._]{3,20}$/.test(username)) return { error: 'Username must be 3-20 letters, numbers, dot or underscore.' };
      if (db.users.some(u => u.username.toLowerCase() === username.toLowerCase())) return { error: 'This username is already taken.' };
      if (db.users.some(u => u.mobile === mobile)) return { error: 'This mobile number is already registered.' };
      if (password.length < 6) return { error: 'Password must be at least 6 characters.' };
      const colors = ['#1877F2', '#E91E63', '#4CAF50', '#FF9800', '#9C27B0', '#00BCD4'];
      const u = {
        id: 'u_' + uid(), name: name.trim(), username: username.toLowerCase(),
        mobile, password, country, color: colors[db.users.length % colors.length],
        bio: '', followers: [], following: [], verified: true, saved: []
      };
      db.users.push(u); save();
      return { user: u };
    },

    login(login, password) {
      const u = findUserByLogin(login);
      if (!u) return { error: 'No account found with that username or mobile number.' };
      if (u.password !== password) return { error: 'Wrong password. Please try again.' };
      return { user: u };
    },

    setSession(userId, remember) {
      db.session = { userId, remember, login: (API.user(userId) || {}).username || '' };
      save();
    },
    getSession() { return db.session; },
    logout() { db.session = null; save(); },

    addPost(userId, type, text, media) {
      const p = { id: 'p_' + uid(), userId, type, text: text.trim(), media, likes: [], comments: [], shares: 0, ts: Date.now() };
      db.posts.unshift(p); save(); return p;
    },
    toggleLike(postId, userId) {
      const p = API.post(postId); if (!p) return null;
      const i = p.likes.indexOf(userId);
      const liked = i === -1;
      if (liked) p.likes.push(userId); else p.likes.splice(i, 1);
      save(); return liked;
    },
    addComment(postId, userId, text, parentId) {
      const p = API.post(postId); if (!p) return null;
      const c = { id: 'c_' + uid(), userId, text: text.trim(), ts: Date.now(), replies: [] };
      if (parentId) {
        const parent = p.comments.find(x => x.id === parentId);
        if (parent) parent.replies.push(c);
      } else p.comments.push(c);
      save(); return c;
    },
    sharePost(postId) { const p = API.post(postId); if (p) { p.shares++; save(); } return p; },
    toggleSave(postId, userId) {
      const u = API.user(userId); if (!u) return false;
      u.saved = u.saved || [];
      const i = u.saved.indexOf(postId);
      if (i === -1) { u.saved.push(postId); save(); return true; }
      u.saved.splice(i, 1); save(); return false;
    },
    deletePost(postId) { db.posts = db.posts.filter(p => p.id !== postId); save(); },

    addStory(userId, label, bg) {
      const s = { id: 's_' + uid(), userId, ts: Date.now(), bg: bg || 'linear-gradient(135deg,#1877F2,#7EC8FF)', label: label || 'My story' };
      db.stories.push(s); save(); return s;
    },

    toggleFollow(aId, bId) {
      const a = API.user(aId), b = API.user(bId); if (!a || !b || a.id === b.id) return false;
      const fi = b.followers.indexOf(aId), gi = a.following.indexOf(bId);
      const following = fi === -1;
      if (following) { b.followers.push(aId); a.following.push(bId); }
      else { b.followers.splice(fi, 1); a.following.splice(gi, 1); }
      save(); return following;
    },

    getChat(aId, bId) {
      let c = db.chats.find(ch => ch.users.includes(aId) && ch.users.includes(bId));
      if (!c) { c = { id: 'ch_' + uid(), users: [aId, bId], messages: [] }; db.chats.push(c); save(); }
      return c;
    },
    sendMessage(chatId, fromId, text) {
      const c = db.chats.find(x => x.id === chatId); if (!c) return;
      c.messages.push({ id: 'm_' + uid(), from: fromId, text: text.trim(), ts: Date.now() });
      save();
    },

    notify(to, from, type, ref) {
      if (to === from) return;
      db.notifications.unshift({ id: 'n_' + uid(), to, from, type, ref: ref || null, ts: Date.now(), read: false });
      save();
    },
    markNotifsRead(userId) { db.notifications.forEach(n => { if (n.to === userId) n.read = true; }); save(); },
    unreadCount(userId) { return db.notifications.filter(n => n.to === userId && !n.read).length; },

    updateProfile(userId, patch) {
      const u = API.user(userId); if (!u) return;
      if (patch.name !== undefined) u.name = patch.name.trim() || u.name;
      if (patch.bio !== undefined) u.bio = patch.bio;
      if (patch.color !== undefined) u.color = patch.color;
      save();
    }
  };
  window.Store = API;
})();