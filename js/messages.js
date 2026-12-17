/* Messenger: chat list + chat pane */
(function () {
  const $ = window.MS, Store = window.Store;

  $.renderMessages = (root, opts) => {
    const me = $.me;
    const openWith = opts && opts.with;

    const myChats = Store.chats.filter(c => c.users.includes(me.id))
      .sort((a, b) => {
        const la = a.messages.length ? a.messages[a.messages.length - 1].ts : 0;
        const lb = b.messages.length ? b.messages[b.messages.length - 1].ts : 0;
        return lb - la;
      });

    let activeChat = null;
    if (openWith) activeChat = Store.getChat(me.id, openWith);
    else if (myChats.length) activeChat = myChats[0];

    const other = c => Store.user(c.users.find(id => id !== me.id));

    root.innerHTML = '<h2 style="font-size:22px;margin-bottom:12px">Chats</h2><div class="chat-layout">' +
      '<div class="chat-list"><div class="chat-list-head">Messenger</div>' +
      (myChats.length ? myChats.map(c => {
        const o = other(c);
        const last = c.messages[c.messages.length - 1];
        return '<div class="chat-item' + (activeChat && activeChat.id === c.id ? ' active' : '') + '" data-chat="' + c.id + '">' +
          $.avatar(o, 'avatar-md') + '<div class="info"><strong>' + $.esc(o ? o.name : 'User') + '</strong>' +
          '<p>' + (last ? $.esc(last.text.slice(0, 40)) : 'Say hi!') + '</p></div></div>';
      }).join('') : '<p style="padding:14px;color:var(--muted)">No chats yet. Open a profile and message someone!</p>') +
      '</div><div class="chat-pane" id="chat-pane"></div></div>';

    const pane = root.querySelector('#chat-pane');

    function renderChat(chat) {
      if (!chat) { pane.innerHTML = '<div class="chat-empty">Select a chat to start messaging.</div>'; return; }
      const o = other(chat);
      pane.innerHTML =
        '<div class="chat-head">' + $.avatar(o, 'avatar-sm') + '<a href="#" data-profile="' + o.id + '">' + $.esc(o.name) + '</a></div>' +
        '<div class="chat-msgs" id="chat-msgs">' +
        (chat.messages.length ? chat.messages.map(m =>
          '<div class="msg' + (m.from === me.id ? ' mine' : '') + '">' + $.esc(m.text) + '<time>' + $.timeAgo(m.ts) + '</time></div>'
        ).join('') : '<p style="color:var(--muted);text-align:center;margin:auto">No messages yet. Say hello!</p>') +
        '</div>' +
        '<form class="chat-input" id="chat-form">' +
        '<input type="text" id="chat-text" placeholder="Aa" aria-label="Message" autocomplete="off">' +
        '<button class="btn btn-primary" type="submit">Send</button></form>';
      pane.querySelector('#chat-msgs').scrollTop = 999999;
      pane.querySelector('#chat-form').addEventListener('submit', e => {
        e.preventDefault();
        const input = pane.querySelector('#chat-text');
        const text = input.value.trim();
        if (!text) return;
        Store.sendMessage(chat.id, me.id, text);
        renderChat(chat);
        pane.querySelector('#chat-text').focus();
      });
    }

    renderChat(activeChat);
    root.querySelectorAll('[data-chat]').forEach(el => el.addEventListener('click', () => {
      const c = Store.chats.find(x => x.id === el.dataset.chat);
      root.querySelectorAll('.chat-item').forEach(i => i.classList.remove('active'));
      el.classList.add('active');
      renderChat(c);
    }));
  };

  /* Open a chat with a specific user (used from profile page) */
  $.openChatWith = userId => $.go('messages', { with: userId });
})();