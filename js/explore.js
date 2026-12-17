/* Explore page: search, trending hashtags, Videos/Photos filter */
(function () {
  const $ = window.MS, Store = window.Store;

  $.renderExplore = (root, opts) => {
    opts = opts || {};
    const me = $.me;
    const filter = opts.filter || 'all';
    const q = (opts.q || '').trim().toLowerCase();

    /* Trending hashtags from real posts */
    const counts = {};
    Store.posts.forEach(p => (p.text.match(/#[A-Za-z0-9_]+/g) || []).forEach(tag => { counts[tag] = (counts[tag] || 0) + 1; }));
    const trending = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);

    let posts = Store.posts.slice().sort((a, b) => b.ts - a.ts);
    if (filter === 'photos') posts = posts.filter(p => p.type === 'photo');
    if (filter === 'videos') posts = posts.filter(p => p.type === 'video');
    if (q) posts = posts.filter(p =>
      p.text.toLowerCase().includes(q) ||
      (Store.user(p.userId) || {}).name.toLowerCase().includes(q) ||
      ((Store.user(p.userId) || {}).username || '').includes(q));

    /* Also search people */
    const people = q ? Store.users.filter(u =>
      u.id !== me.id && (u.name.toLowerCase().includes(q) || u.username.includes(q))) : [];

    root.innerHTML =
      '<h2 style="font-size:22px;margin-bottom:12px">Explore</h2>' +
      '<div class="search-box card" style="max-width:480px;position:relative;margin-bottom:14px">' +
      '<input id="explore-search" type="search" placeholder="Search posts and people" value="' + $.esc(opts.q || '') + '" aria-label="Search posts and people" style="width:100%;padding:10px 14px;border:none;border-radius:8px">' +
      '</div>' +
      '<div class="trending-tags">' +
      trending.map(t => '<a href="#" data-tag="' + $.esc(t[0]) + '">' + $.esc(t[0]) + ' &middot; ' + t[1] + ' posts</a>').join('') +
      '</div>' +
      '<div class="filter-tabs" role="tablist">' +
      ['all', 'photos', 'videos'].map(f =>
        '<button class="' + (filter === f ? 'active' : '') + '" data-filter="' + f + '">' +
        (f === 'all' ? 'All posts' : f === 'photos' ? 'Photos' : 'Videos') + '</button>').join('') +
      '</div>' +
      (people.length ? '<h3 style="margin-bottom:10px">People</h3><div class="friends-grid" style="margin-bottom:18px">' +
        people.map(u => '<div class="friend-card"><div class="fc-avatar" style="background:' + u.color + '">' + $.initials(u.name) + '</div>' +
          '<div class="fc-body"><p>' + $.esc(u.name) + '</p><small>@' + $.esc(u.username) + '</small>' +
          '<button class="btn btn-primary" data-profile="' + u.id + '">View profile</button></div></div>').join('') +
        '</div>' : '') +
      '<h3 style="margin-bottom:10px">' + (filter === 'all' ? 'Posts' : filter === 'photos' ? 'Photo posts' : 'Video posts') + '</h3>' +
      '<div class="explore-grid">' +
      (posts.length ? posts.map(p => {
        const u = Store.user(p.userId);
        return '<div class="explore-card" data-open-post="' + p.id + '">' +
          '<div class="thumb">' + $.mediaHTML(p, 'Post') + (p.type === 'video' ? '<span style="position:absolute;background:rgba(0,0,0,.6);color:#fff;padding:2px 8px;border-radius:4px;font-size:12px">Video</span>' : '') + '</div>' +
          '<div class="ec-body"><strong>' + $.esc(u ? u.name : 'User') + '</strong><br><span style="color:var(--muted)">' +
          $.esc(p.text.slice(0, 60)) + (p.text.length > 60 ? '…' : '') + '</span></div></div>';
      }).join('') : '<p style="color:var(--muted)">No results found.</p>') +
      '</div>';

    const search = root.querySelector('#explore-search');
    let timer;
    search.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => $.go('explore', { filter, q: search.value }), 250);
    });
    root.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => $.go('explore', { filter: b.dataset.filter, q })));
    root.querySelectorAll('[data-tag]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      search.value = a.dataset.tag;
      $.go('explore', { filter, q: a.dataset.tag });
    }));
    root.querySelectorAll('[data-open-post]').forEach(c => c.addEventListener('click', () => $.go('home')));
  };
})();