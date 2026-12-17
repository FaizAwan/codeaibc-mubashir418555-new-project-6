/* Profile page + friends list view */
(function () {
  const $ = window.MS, Store = window.Store;

  function postCard(p, me) {
    const u = Store.user(p.userId);
    return '<article class="post card"><div class="post-head">' + $.avatar(u, 'avatar-md') +
      '<div class="meta"><div class="name">' + $.esc(u ? u.name : 'User') + '</div>' +
      '<div class="post-time">' + $.timeAgo(p.ts) + '</div></div></div>' +
      (p.text ? '<div class="post-text">' + $.richText(p.text) + '</div>' : '') +
      (p.media ? '<div class="post-media">' + $.mediaHTML(p, 'Post') + '</div>' : '') +
      '<div class="post-stats"><span>' + p.likes.length + ' likes</span><span>' +
      p.comments.reduce((n, c) => n + 1 + c.replies.length, 0) + ' comments</span></div></article>';
  }

  $.renderProfile = (root, opts) => {
    const me = $.me;
    const user = opts && opts.userId ? Store.user(opts.userId) : me;
    if (!user) { root.innerHTML = '<p>User not found.</p>'; return; }
    const isMe = user.id === me.id;
    const iFollow = me.following.includes(user.id);
    const posts = Store.posts.filter(p => p.userId === user.id).sort((a, b) => b.ts - a.ts);
    const tab = (opts && opts.tab) || 'posts';

    root.innerHTML =
      '<div class="profile-cover"></div>' +
      '<div class="profile-head"><div class="profile-id">' +
      '<span class="avatar avatar-xl" style="background:' + user.color + '">' + $.initials(user.name) + '</span>' +
      '<div><h1>' + $.esc(user.name) + (user.verified ? $.icon('verified') : '') + '</h1>' +
      '<div class="sub">@' + $.esc(user.username) + ' &middot; ' + user.followers.length + ' followers &middot; ' + user.following.length + ' following</div>' +
      (user.bio ? '<div class="sub">' + $.esc(user.bio) + '</div>' : '') +
      '<div style="margin-top:6px"><span class="badge-confirmed">✔ Mobile confirmed (' + $.esc(user.mobile) + ')</span></div></div>' +
      '<div class="profile-actions">' +
      (isMe ? '<button class="btn btn-primary" id="edit-profile">Edit profile</button><button class="btn btn-ghost" id="logout-btn">Log out</button>'
            : '<button class="btn ' + (iFollow ? 'btn-ghost' : 'btn-primary') + '" id="follow-btn">' + (iFollow ? 'Unfollow' : 'Follow') + '</button>' +
              '<button class="btn btn-ghost" id="msg-btn">Message</button>') +
      '</div></div>' +
      '<nav class="profile-nav">' +
      ['posts', 'friends', 'saved'].filter(t => t !== 'saved' || isMe).map(t =>
        '<button class="' + (tab === t ? 'active' : '') + '" data-tab="' + t + '">' +
        (t === 'posts' ? 'Posts' : t === 'friends' ? 'Friends (' + user.followers.length + ')' : 'Saved') + '</button>').join('') +
      '</nav></div><div id="profile-body"></div>';

    const body = root.querySelector('#profile-body');
    function renderTab() {
      if (tab === 'posts') {
        body.innerHTML = posts.length ? posts.map(p => postCard(p, user)).join('')
          : '<div class="card" style="padding:24px;text-align:center;color:var(--muted)">No posts yet.</div>';
      } else if (tab === 'friends') {
        const list = user.followers.map(id => Store.user(id)).filter(Boolean);
        body.innerHTML = list.length ? '<div class="friends-grid">' + list.map(u =>
          '<div class="friend-card"><div class="fc-avatar" style="background:' + u.color + '">' + $.initials(u.name) + '</div>' +
          '<div class="fc-body"><p>' + $.esc(u.name) + '</p><small>@' + $.esc(u.username) + '</small>' +
          '<button class="btn btn-primary" data-profile="' + u.id + '">View profile</button></div></div>').join('') + '</div>'
          : '<div class="card" style="padding:24px;text-align:center;color:var(--muted)">No followers yet.</div>';
      } else {
        const saved = (user.saved || []).map(id => Store.post(id)).filter(Boolean);
        body.innerHTML = saved.length ? saved.map(p => postCard(p, user)).join('')
          : '<div class="card" style="padding:24px;text-align:center;color:var(--muted)">No saved posts yet.</div>';
      }
    }
    renderTab();

    root.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
      $.go('profile', { userId: user.id, tab: b.dataset.tab });
    }));

    if (isMe) {
      root.querySelector('#edit-profile').addEventListener('click', () => {
        const name = prompt('Your name:', user.name);
        if (name === null) return;
        const bio = prompt('Your bio:', user.bio || '');
        if (bio === null) return;
        Store.updateProfile(user.id, { name, bio });
        $.toast('Profile updated.');
        $.refresh();
      });
      root.querySelector('#logout-btn').addEventListener('click', () => {
        if (confirm('Log out of Mobi Social?')) { Store.logout(); location.href = 'index.html'; }
      });
    } else {
      root.querySelector('#follow-btn').addEventListener('click', () => {
        const on = Store.toggleFollow(me.id, user.id);
        Store.notify(user.id, me.id, 'follow');
        $.toast(on ? 'Following ' + user.name : 'Unfollowed ' + user.name);
        $.refresh();
      });
      root.querySelector('#msg-btn').addEventListener('click', () => $.openChatWith(user.id));
    }
  };

  /* Friends view: all users, follow/unfollow */
  $.renderFriends = root => {
    const me = $.me;
    root.innerHTML = '<h2 style="font-size:22px;margin-bottom:12px">Friends</h2><div class="friends-grid">' +
      Store.users.filter(u => u.id !== me.id).map(u => {
        const iFollow = me.following.includes(u.id);
        return '<div class="friend-card"><div class="fc-avatar" style="background:' + u.color + '">' + $.initials(u.name) + '</div>' +
          '<div class="fc-body"><p>' + $.esc(u.name) + (u.verified ? $.icon('verified') : '') + '</p><small>@' + $.esc(u.username) + ' &middot; ' + u.followers.length + ' followers</small>' +
          '<button class="btn ' + (iFollow ? 'btn-ghost' : 'btn-primary') + '" data-follow="' + u.id + '">' + (iFollow ? 'Unfollow' : 'Follow') + '</button>' +
          '<button class="btn btn-ghost" data-profile="' + u.id + '">View profile</button></div></div>';
      }).join('') + '</div>';

    root.querySelectorAll('[data-follow]').forEach(b => b.addEventListener('click', () => {
      const on = Store.toggleFollow(me.id, b.dataset.follow);
      Store.notify(b.dataset.follow, me.id, 'follow');
      $.toast(on ? 'Following!' : 'Unfollowed.');
      $.refresh();
    }));
  };

  /* Notifications view */
  $.renderNotifications = root => {
    const me = $.me;
    const list = Store.notifications.filter(n => n.to === me.id);
    root.innerHTML = '<h2 style="font-size:22px;margin-bottom:12px">Notifications</h2>' +
      (list.length ? '<div class="card">' + list.map(n => {
        const from = Store.user(n.from);
        let text = '';
        if (n.type === 'like') text = ' liked your post.';
        if (n.type === 'comment') text = ' commented on your post.';
        if (n.type === 'follow') text = ' started following you.';
        if (n.type === 'share') text = ' shared your post.';
        return '<div class="notif-item' + (n.read ? '' : ' unread') + '" data-open="' + (n.ref || '') + '" data-from="' + n.from + '">' +
          $.avatar(from, 'avatar-md') + '<div class="ntext"><strong>' + $.esc(from ? from.name : 'Someone') + '</strong>' + text +
          '<br><time>' + $.timeAgo(n.ts) + '</time></div></div>';
      }).join('') + '</div>' : '<div class="card" style="padding:24px;text-align:center;color:var(--muted)">No notifications yet.</div>');
    root.querySelectorAll('.notif-item').forEach(el => el.addEventListener('click', () => {
      if (el.dataset.from && !el.dataset.open) $.go('profile', { userId: el.dataset.from });
      else $.go('home');
    }));
    Store.markNotifsRead(me.id);
    $.updateBadges();
  };
})();