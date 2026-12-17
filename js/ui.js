/* Shared UI helpers for app.html */
(function () {
  const $ = window.MS = window.MS || {};

  $.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  $.timeAgo = ts => {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return 'Just now';
    if (s < 3600) return Math.floor(s / 60) + 'm';
    if (s < 86400) return Math.floor(s / 3600) + 'h';
    return Math.floor(s / 86400) + 'd';
  };

  $.initials = name => name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

  $.avatar = (user, cls) => '<span class="avatar ' + cls + '" style="background:' + (user ? user.color : '#888') + '">' + $.esc(user ? user.name : '?') + '</span>';

  /* Render text with #hashtags highlighted */
  $.richText = text => $.esc(text).replace(/#([A-Za-z0-9_]+)/g, '<span class="hashtag">#$1</span>');

  /* Media: data URLs from uploads, or seeded gradient placeholders */
  $.mediaHTML = (post, tag) => {
    const m = post.media;
    if (!m) return '';
    if (post.type === 'photo') {
      if (m.startsWith('data:')) return '<img src="' + m + '" alt="' + tag + ' photo">';
      return '<div class="thumb" style="aspect-ratio:1;background:linear-gradient(135deg,#1877F2,#7EC8FF);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:20px">' + $.esc(m.replace('grad:', '')) + '</div>';
    }
    if (post.type === 'video') {
      if (m.startsWith('data:')) return '<video src="' + m + '" controls preload="metadata"></video>';
      return '<div class="thumb" style="aspect-ratio:1;background:#222;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700">Video</div>';
    }
    return '';
  };

  $.toast = msg => {
    const root = document.getElementById('toast-root');
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    root.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  };

  const ICONS = {
    like: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M2 20h2V9H2v11zm19.8-9.2c0-1-.8-1.8-1.8-1.8h-5.6l.9-4.1v-.3c0-.4-.2-.8-.4-1.1L13.9 2 7.6 8.3c-.4.4-.6.9-.6 1.4V18c0 1.1.9 2 2 2h7.4c.8 0 1.5-.5 1.8-1.2l2.9-6.8c.1-.2.1-.4.1-.6v-1.6z"/></svg>',
    comment: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2z"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M18 16.1c-.8 0-1.5.3-2 .8l-7-4.1c0-.3.1-.5.1-.8s0-.5-.1-.8l7-4c.5.5 1.2.8 2 .8a3 3 0 100-6 3 3 0 00-3 3c0 .3 0 .5.1.8l-7 4c-.5-.5-1.2-.8-2-.8a3 3 0 100 6c.8 0 1.5-.3 2-.8l7 4.1c0 .2-.1.4-.1.7a3 3 0 103-3z"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17 3H7a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2z"/></svg>',
    video: '<svg viewBox="0 0 24 24"><path fill="#F3425F" d="M17 10.5V7a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h12a1 1 0 001-1v-3.5l4 4v-11l-4 4z"/></svg>',
    photo: '<svg viewBox="0 0 24 24"><path fill="#45BD62" d="M21 19V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/></svg>',
    feeling: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#F7B928"/><circle cx="9" cy="10" r="1.5" fill="#5E4C0B"/><circle cx="15" cy="10" r="1.5" fill="#5E4C0B"/><path d="M7 14c1.5 2.5 3.5 3.5 5 3.5s3.5-1 5-3.5" stroke="#5E4C0B" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    verified: '<svg class="verified" viewBox="0 0 24 24"><path d="M12 2l2.4 2 3.1-.4 1.1 2.9 2.9 1.1-.4 3.1 2 2.4-2 2.4.4 3.1-2.9 1.1-1.1 2.9-3.1-.4-2.4 2-2.4-2-3.1.4-1.1-2.9-2.9-1.1.4-3.1-2-2.4 2-2.4-.4-3.1 2.9-1.1 1.1-2.9 3.1.4zM10.5 14.5l-2.8-2.8 1.1-1.1 1.7 1.7 4.6-4.6 1.1 1.1z"/></svg>'
  };
  $.icon = name => ICONS[name] || '';
})();