/* Home feed: stories, composer, posts with likes/comments/share/save */
(function () {
  const $ = window.MS;
  const Store = window.Store;

  function storiesHTML(me) {
    const live = Store.stories.filter(s => Date.now() - s.ts < Store.DAY);
    const seen = new Set(live.map(s => s.userId));
    const others = Store.users.filter(u => u.id !== me.id && seen.has(u.id));
    let h = '<div class="stories-row" role="list" aria-label="Stories">';
    h += '<button class="story-card new-story" id="new-story" aria-label="Create a story">' +
         '<span class="plus">+</span>Create story</button>';
    others.forEach(u => {
      const s = live.find(x => x.userId === u.id);
      h += '<div class="story-card" role="listitem" style="background:' + s.bg + '" data-story="' + s.id + '">' +
           '<span class="ring">' + $.avatar(u, 'avatar-md') + '</span>' + $.esc(s.label) + '</div>';
    });
    return h + '</div>';
  }

  function commentHTML(c, post, me) {
    const u = Store.user(c.userId);
    let h = '<div class="comment" data-cid="' + c.id + '">' + $.avatar(u, 'avatar-sm') +
      '<div><div class="comment-bubble"><span class="cname">' + $.esc(u ? u.name : 'User') + '</span><p>' + $.richText(c.text) + '</p></div>' +
      '<button class="reply-btn" data-reply="' + c.id + '" data-post="' + post.id + '">Reply</button> ' +
      '<span style="font-size:12px;color:var(--muted)">' + $.timeAgo(c.ts) + '</span></div></div>';
    c.replies.forEach(r => {
      const ru = Store.user(r.userId);
      h += '<div class="reply">' + $.avatar(ru, 'avatar-sm') +
        '<div><div class="comment-bubble"><span class="cname">' + $.esc(ru ? ru.name : 'User') + '</span><p>' + $.richText(r.text) + '</p></div>' +
        '<span style="font-size:12px;color:var(--muted)">' + $.timeAgo(r.ts) + '</span></div></div>';
    });
    return h;
  }

  function postHTML(p, me) {
    const u = Store.user(p.userId);
    const liked = p.likes.includes(me.id);
    const saved = (me.saved || []).includes(p.id);
    const cCount = p.comments.reduce((n, c) => n + 1 + c.replies.length, 0);
    let h = '<article class="post card" data-post="' + p.id + '">' +
      '<div class="post-head">' + $.avatar(u, 'avatar-md') +
      '<div class="meta"><div class="name"><a href="#" data-profile="' + p.userId + '">' + $.esc(u ? u.name : 'User') + '</a>' +
      (u && u.verified ? $.icon('verified') : '') + '</div>' +
      '<div class="post-time">' + $.timeAgo(p.ts) + ' &middot; ' + (p.shares ? p.shares + ' shares &middot; ' : '') + 'Public</div></div>' +
      (p.userId === me.id ? '<button class="icon-btn" data-delete="' + p.id + '" aria-label="Delete post">&times;</button>' : '') +
      '</div>';
    if (p.text) h += '<div class="post-text">' + $.richText(p.text) + '</div>';
    if (p.media) h += '<div class="post-media">' + $.mediaHTML(p, 'Post') + '</div>';
    h += '<div class="post-stats"><span>' + (p.likes.length ? p.likes.length + (p.likes.length === 1 ? ' Like' : ' Likes') : '') + '</span>' +
      '<span>' + (cCount ? cCount + ' comments' : '') + '</span></div>' +
      '<div class="post-actions">' +
      '<button data-like="' + p.id + '" class="' + (liked ? 'liked' : '') + '">' + $.icon('like') + (liked ? 'Liked' : 'Like') + '</button>' +
      '<button data-comment="' + p.id + '">' + $.icon('comment') + 'Comment</button>' +
      '<button data-share="' + p.id + '">' + $.icon('share') + 'Share</button>' +
      '<button data-save="' + p.id + '" class="' + (saved ? 'liked' : '') + '">' + $.icon('save') + (saved ? 'Saved' : 'Save') + '</button>' +
      '</div>';
    h += '<div class="comments" id="comments-' + p.id + '" hidden>';
    p.comments.forEach(c => { h += commentHTML(c, p, me); });
    h += '<form class="comment-form" data-cform="' + p.id + '">' + $.avatar(me, 'avatar-sm') +
      '<input type="text" placeholder="Write a comment..." aria-label="Write a comment"><button class="btn btn-primary" type="submit">Send</button></form></div>';
    return h + '</article>';
  }

  function rightSidebar(me) {
    const notFollowing = Store.users.filter(u => u.id !== me.id && !me.following.includes(u.id)).slice(0, 5);
    let h = '<aside class="widget card"><h3>Suggested for you</h3>';
    if (!notFollowing.length) h += '<p style="color:var(--muted)">You follow everyone already!</p>';
    notFollowing.forEach(u => {
      h += '<div class="suggest-row">' + $.avatar(u, 'avatar-md') +
        '<div class="info"><a href="#" data-profile="' + u.id + '"><strong>' + $.esc(u.name) + '</strong></a><small>' + u.followers.length + ' followers</small></div>' +
        '<button class="btn btn-ghost" data-follow="' + u.id + '">Follow</button></div>';
    });
    h += '</aside><aside class="widget card"><h3>Your shortcuts</h3>' +
      '<div class="suggest-row"><span class="avatar avatar-md" style="background:#42B72A">★</span><div class="info"><a href="#" data-view-link="explore">Explore &amp; trending</a><small>Find new people and posts</small></div></div>' +
      '<div class="suggest-row"><span class="avatar avatar-md" style="background:#E41E3F">✉</span><div class="info"><a href="#" data-view-link="messages">Messenger</a><small>Chat with friends</small></div></div>' +
      '</aside>';
    return h;
  }

  $.renderFeed = root => {
    const me = $.me;
    const posts = Store.posts.slice().sort((a, b) => b.ts - a.ts);
    root.innerHTML = '<div class="view-grid"><div>' +
      storiesHTML(me) +
      '<div class="composer card" id="composer">' +
        '<div class="composer-top">' + $.avatar(me, 'avatar-md') +
        '<input type="text" id="composer-open" placeholder="What\'s on your mind, ' + $.esc(me.name.split(' ')[0]) + '?"></div>' +
        '<div class="composer-full" id="composer-full" hidden>' +
          '<textarea id="composer-text" placeholder="What\'s on your mind?" aria-label="Post text"></textarea>' +
          '<div class="media-preview" id="composer-preview" hidden></div>' +
          '<div class="composer-footer">' +
            '<label class="btn btn-ghost" style="cursor:pointer">' + $.icon('photo') + 'Photo<input type="file" id="file-photo" accept="image/*" hidden></label>' +
            '<label class="btn btn-ghost" style="cursor:pointer">' + $.icon('video') + 'Video<input type="file" id="file-video" accept="video/*" hidden></label>' +
            '<button type="button" class="btn btn-ghost" id="btn-feeling">' + $.icon('feeling') + 'Feeling</button>' +
            '<button type="button" class="btn btn-primary" id="btn-post">Post</button>' +
          '</div></div>' +
        '<div class="composer-actions" id="composer-actions">' +
          '<button data-open="photo">' + $.icon('video') + 'Live video</button>' +
          '<button data-open="photo">' + $.icon('photo') + 'Photo</button>' +
          '<button data-open="feeling">' + $.icon('feeling') + 'Feeling/activity</button>' +
        '</div></div>' +
      (posts.length ? posts.map(p => postHTML(p, me)).join('') : '<div class="card" style="padding:24px;text-align:center;color:var(--muted)">No posts yet — be the first to post!</div>') +
      '</div><div>' + rightSidebar(me) + '</div></div>';

    /* Composer interactions */
    let media = null, mediaType = 'text';
    const full = root.querySelector('#composer-full'), preview = root.querySelector('#composer-preview');
    const openComposer = () => { full.hidden = false; root.querySelector('#composer-text').focus(); };
    root.querySelector('#composer-open').addEventListener('click', openComposer);
    root.querySelectorAll('#composer-actions button').forEach(b => b.addEventListener('click', openComposer));

    root.querySelector('#file-photo').addEventListener('change', e => setMedia(e, 'photo'));
    root.querySelector('#file-video').addEventListener('change', e => setMedia(e, 'video'));
    function setMedia(e, type) {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 2 * 1024 * 1024) { $.toast('File too large (max 2 MB for browser storage).'); return; }
      const r = new FileReader();
      r.onload = () => {
        media = r.result; mediaType = type;
        preview.hidden = false;
        preview.innerHTML = (type === 'photo' ? '<img src="' + media + '" alt="Selected photo">' : '<video src="' + media + '" controls></video>') +
          '<button class="remove-media" id="remove-media" aria-label="Remove media">&times;</button>';
        preview.querySelector('#remove-media').onclick = () => { media = null; preview.hidden = true; };
      };
      r.readAsDataURL(f);
    }

    root.querySelector('#btn-feeling').addEventListener('click', () => {
      const t = root.querySelector('#composer-text');
      t.value = (t.value ? t.value + ' ' : '') + '— feeling happy 😊';
      openComposer();
    });

    root.querySelector('#btn-post').addEventListener('click', () => {
      const text = root.querySelector('#composer-text').value.trim();
      if (!text && !media) { $.toast('Write something or add a photo/video first.'); return; }
      Store.addPost(me.id, media ? mediaType : 'text', text, media);
      $.toast('Post published!');
      $.refresh();
    });

    /* New story */
    root.querySelector('#new-story').addEventListener('click', () => {
      const label = prompt('What is your story about? (visible for 24 hours)');
      if (label && label.trim()) {
        Store.addStory(me.id, label.trim());
        $.toast('Story added — visible for 24 hours.');
        $.refresh();
      }
    });

    /* View a story */
    root.querySelectorAll('[data-story]').forEach(el => el.addEventListener('click', () => {
      const s = Store.stories.find(x => x.id === el.dataset.story);
      if (s) alert('Story by ' + (Store.user(s.userId) || {}).name + ': "' + s.label + '" — posted ' + $.timeAgo(s.ts) + ' ago, disappears after 24 hours.');
    }));

    /* Post interactions (delegated) */
    root.addEventListener('click', e => {
      const t = e.target.closest('button, a');
      if (!t) return;
      if (t.dataset.like) {
        const liked = Store.toggleLike(t.dataset.like, me.id);
        if (liked) Store.notify(Store.post(t.dataset.like).userId, me.id, 'like', t.dataset.like);
        $.refresh();
      } else if (t.dataset.comment) {
        const box = root.querySelector('#comments-' + t.dataset.comment);
        box.hidden = !box.hidden;
        if (!box.hidden) box.querySelector('input').focus();
      } else if (t.dataset.share) {
        Store.sharePost(t.dataset.share);
        Store.notify(Store.post(t.dataset.share).userId, me.id, 'share', t.dataset.share);
        $.toast('Post shared!');
        $.refresh();
      } else if (t.dataset.save) {
        const saved = Store.toggleSave(t.dataset.save, me.id);
        $.toast(saved ? 'Post saved.' : 'Removed from saved.');
        $.refresh();
      } else if (t.dataset.delete) {
        if (confirm('Delete this post permanently?')) { Store.deletePost(t.dataset.delete); $.refresh(); }
      } else if (t.dataset.follow) {
        const on = Store.toggleFollow(me.id, t.dataset.follow);
        Store.notify(t.dataset.follow, me.id, 'follow');
        $.toast(on ? 'Following!' : 'Unfollowed.');
        $.refresh();
      } else if (t.dataset.reply) {
        const box = root.querySelector('#comments-' + t.dataset.post);
        const input = box.querySelector('input');
        input.value = '@' + ' ';
        input.dataset.replyTo = t.dataset.reply;
        input.focus();
      }
    });

    /* Comment forms */
    root.querySelectorAll('[data-cform]').forEach(form => form.addEventListener('submit', e => {
      e.preventDefault();
      const pid = form.dataset.cform;
      const input = form.querySelector('input');
      const text = input.value.trim();
      if (!text) return;
      const c = Store.addComment(pid, me.id, text, input.dataset.replyTo || null);
      Store.notify(Store.post(pid).userId, me.id, 'comment', pid);
      input.value = ''; delete input.dataset.replyTo;
      $.refresh();
      const box = root.querySelector('#comments-' + pid);
      if (box) box.hidden = false;
    }));
  };
})();