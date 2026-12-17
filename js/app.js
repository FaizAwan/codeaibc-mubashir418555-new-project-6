/* App shell: session, routing, navigation */
(function () {
  const $ = window.MS, Store = window.Store;
  const root = document.getElementById('view-root');

  /* Guard: must be logged in */
  const sess = Store.getSession();
  if (!sess || !Store.user(sess.userId)) { location.href = 'index.html'; return; }
  $.me = Store.user(sess.userId);

  let current = { view: 'home', opts: {} };

  function render() {
    const v = current.view;
    if (v === 'home') $.renderFeed(root);
    else if (v === 'explore') $.renderExplore(root, current.opts);
    else if (v === 'friends') $.renderFriends(root);
    else if (v === 'messages') $.renderMessages(root, current.opts);
    else if (v === 'notifications') $.renderNotifications(root);
    else if (v === 'profile') $.renderProfile(root, current.opts);
    document.querySelectorAll('.tab, .mtab').forEach(t => t.classList.toggle('active', t.dataset.view === v));
    window.scrollTo(0, 0);
  }

  $.go = (view, opts) => { current = { view, opts: opts || {} }; render(); };
  $.refresh = () => { $.me = Store.user($.me.id); render(); };

  $.updateBadges = () => {
    const n = Store.unreadCount($.me.id);
    ['notif-badge', 'notif-badge-m'].forEach(id => {
      const el = document.getElementById(id);
      el.hidden = n === 0; el.textContent = n;
    });
  };

  /* Avatars in nav */
  const av = $.me.name[0].toUpperCase();
  document.getElementById('tab-avatar').textContent = av;
  document.getElementById('mtab-avatar').textContent = av;
  document.getElementById('tab-avatar').style.background = $.me.color;
  document.getElementById('mtab-avatar').style.background = $.me.color;

  /* Tab navigation */
  document.querySelectorAll('.tab, .mtab').forEach(t => t.addEventListener('click', e => {
    e.preventDefault();
    $.go(t.dataset.view);
  }));
  document.getElementById('logo-home').addEventListener('click', e => { e.preventDefault(); $.go('home'); });

  /* Profile links inside views (delegated at document level) */
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-profile]');
    if (p) { e.preventDefault(); $.go('profile', { userId: p.dataset.profile }); return; }
    const vl = e.target.closest('[data-view-link]');
    if (vl) { e.preventDefault(); $.go(vl.dataset.viewLink); }
  });

  /* Global search goes to explore */
  document.getElementById('global-search').addEventListener('keydown', e => {
    if (e.key === 'Enter') $.go('explore', { q: e.target.value });
  });

  render();
  $.updateBadges();
})();