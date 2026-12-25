/* =========================================================
   CareerConnect — Community Feed (Posts) & Direct Messaging
   ========================================================= */

/* ---------- 1. COMMUNITY FEED (feed.html) ---------- */
function initFeedPage() {
  const role = localStorage.getItem('cc_role') === 'admin' ? 'admin' : 'student';
  const state = getCCState();
  const meName = role === 'admin' ? state.adminProfile.name : state.currentUser.name;
  const meAvatar = getAvatarUrl(role === 'admin' ? 'meera_admin' : state.currentUser.avatarKey);
  const meHeadline = role === 'admin'
    ? `${state.adminProfile.designation} · Verified Faculty Admin`
    : state.currentUser.headline;

  renderAppShell({
    mode: role,
    activePage: 'feed',
    title: 'Community Feed',
    subtitle: 'Share project updates, achievements, questions & connect with peers',
    searchPlaceholder: 'Search posts, hashtags, people...',
    searchId: 'feed-search',
    rightButtonsHtml: `
      <a href="messages.html" class="btn-cc-outline"><i class="bi bi-chat-dots"></i> Messages</a>
      <button class="btn-cc-primary" onclick="document.getElementById('post-content-input').focus()"><i class="bi bi-plus-lg"></i> New Post</button>
    `
  });

  document.getElementById('composer-avatar').src = meAvatar;
  document.getElementById('composer-name').textContent = meName;

  let activeCat = 'All';
  let uploadedImageData = '';

  document.getElementById('post-image-file')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      uploadedImageData = reader.result;
      const prev = document.getElementById('post-image-preview');
      prev.src = uploadedImageData;
      prev.classList.remove('d-none');
      document.getElementById('remove-post-img').classList.remove('d-none');
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('remove-post-img')?.addEventListener('click', () => {
    uploadedImageData = '';
    document.getElementById('post-image-preview').classList.add('d-none');
    document.getElementById('remove-post-img').classList.add('d-none');
    document.getElementById('post-image-file').value = '';
  });

  function renderPosts() {
    const s = getCCState();
    const q = (document.getElementById('feed-search')?.value || '').toLowerCase();
    const list = s.posts.filter(p => {
      if (activeCat !== 'All' && p.category !== activeCat) return false;
      if (q) {
        const hay = `${p.author} ${p.content} ${p.category} ${(p.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById('feed-posts-list').innerHTML = list.map(p => {
      const catCls = p.category === 'Announcement' ? 'pill-indigo'
        : (p.category === 'Achievement' ? 'pill-green'
        : (p.category === 'Question' ? 'pill-amber' : 'pill-teal'));
      const isMine = p.author === meName;
      const profileLink = p.author_slug === 'meera-kulkarni' ? 'faculty.html' : `profile.html?u=${p.author_slug}`;

      return `
        <article class="post-card">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
            <div class="d-flex align-items-center gap-3">
              <a href="${profileLink}">
                <img src="${getAvatarUrl(p.avatarKey)}" alt="${p.author}" class="avatar-img" width="44" height="44">
              </a>
              <div>
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  <a href="${profileLink}" class="fw-bold text-dark" style="font-size:14.5px">${p.author}</a>
                  <span class="cc-pill ${catCls}" style="font-size:11px;padding:2px 9px">${p.category}</span>
                </div>
                <div class="text-muted" style="font-size:12px">${p.headline} · ${p.time}</div>
              </div>
            </div>
            <div class="d-flex align-items-center gap-1">
              ${!isMine ? `<a href="messages.html?to=${p.author_slug}" class="btn-cc-outline btn-sm-cc" title="Message ${p.author}"><i class="bi bi-chat-dots"></i> Message</a>` : ''}
              ${isMine ? `<button class="icon-action-btn danger" onclick="deletePost(${p.post_id})" title="Delete post"><i class="bi bi-trash"></i></button>` : ''}
            </div>
          </div>

          <p class="mb-2" style="white-space:pre-line;font-size:14px;color:#1E293B">${p.content}</p>
          ${p.link ? `<div class="mb-2"><a href="${p.link}" target="${p.link.startsWith('http') ? '_blank' : '_self'}" class="small fw-semibold text-indigo"><i class="bi bi-link-45deg"></i> ${p.link}</a></div>` : ''}
          ${p.image ? `<img src="${p.image}" alt="Post attachment" class="post-media-img">` : ''}

          <div class="d-flex flex-wrap gap-1 mt-3 mb-3">
            ${(p.tags || []).map(t => `<span class="cc-pill pill-gray" style="font-size:11.5px">#${t.replace(/^#/, '')}</span>`).join('')}
          </div>

          <div class="d-flex align-items-center justify-content-between pt-2 border-top flex-wrap gap-2">
            <div class="d-flex align-items-center gap-1">
              <button class="post-action-btn ${p.liked ? 'liked' : ''}" onclick="toggleLikePost(${p.post_id})">
                <i class="bi ${p.liked ? 'bi-hand-thumbs-up-fill' : 'bi-hand-thumbs-up'}"></i> Like (${p.likes})
              </button>
              <button class="post-action-btn" onclick="toggleCommentsBox(${p.post_id})">
                <i class="bi bi-chat"></i> Comment (${p.comments.length})
              </button>
              <button class="post-action-btn" onclick="copyText(window.location.href + '#post-${p.post_id}', 'Post link copied!')">
                <i class="bi bi-share"></i> Share
              </button>
            </div>
          </div>

          <div id="comments-wrap-${p.post_id}" class="mt-3 pt-3 border-top ${p.comments.length ? '' : 'd-none'}">
            ${p.comments.map(c => `
              <div class="bg-light rounded-3 px-3 py-2 mb-2">
                <div class="d-flex justify-content-between"><strong style="font-size:12.5px">${c.author}</strong><span class="text-muted" style="font-size:11px">${c.time}</span></div>
                <div class="small text-secondary">${c.text}</div>
              </div>
            `).join('')}
            <form class="d-flex gap-2 mt-2" onsubmit="addComment(event, ${p.post_id})">
              <input type="text" id="comment-input-${p.post_id}" class="cc-input py-1" placeholder="Write a comment..." required>
              <button type="submit" class="btn-cc-primary btn-sm-cc">Reply</button>
            </form>
          </div>
        </article>`;
    }).join('') || `<div class="cc-card text-center text-muted py-4">No posts match this filter yet. Be the first to post!</div>`;
  }

  document.getElementById('create-post-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const content = document.getElementById('post-content-input').value.trim();
    if (!content) return;
    const category = document.getElementById('post-category-select').value;
    const rawTags = document.getElementById('post-tags-input').value.trim();
    const link = document.getElementById('post-link-input').value.trim();
    const tags = rawTags ? rawTags.split(',').map(x => x.trim()).filter(Boolean) : [category.replace(/\s+/g, '')];

    const s = getCCState();
    s.posts.unshift({
      post_id: Date.now(),
      author: meName,
      author_slug: role === 'admin' ? 'meera-kulkarni' : s.currentUser.slug,
      avatarKey: role === 'admin' ? 'meera_admin' : s.currentUser.avatarKey,
      headline: meHeadline,
      time: 'Just now',
      category,
      content,
      tags,
      link,
      image: uploadedImageData,
      likes: 0,
      liked: false,
      comments: []
    });
    saveCCState(s);
    e.target.reset();
    uploadedImageData = '';
    document.getElementById('post-image-preview').classList.add('d-none');
    document.getElementById('remove-post-img').classList.add('d-none');
    renderPosts();
    showToast('Your post is live on the Community Feed!');
  });

  window.toggleLikePost = (id) => {
    const s = getCCState();
    const p = s.posts.find(x => x.post_id === id);
    if (!p) return;
    p.liked = !p.liked;
    p.likes += p.liked ? 1 : -1;
    saveCCState(s);
    renderPosts();
  };

  window.toggleCommentsBox = (id) => {
    const box = document.getElementById(`comments-wrap-${id}`);
    box?.classList.toggle('d-none');
    document.getElementById(`comment-input-${id}`)?.focus();
  };

  window.addComment = (e, id) => {
    e.preventDefault();
    const input = document.getElementById(`comment-input-${id}`);
    const text = input.value.trim();
    if (!text) return;
    const s = getCCState();
    const p = s.posts.find(x => x.post_id === id);
    if (p) {
      p.comments.push({ author: meName, time: 'Just now', text });
      saveCCState(s);
      renderPosts();
      showToast('Comment posted');
    }
  };

  window.deletePost = (id) => {
    const s = getCCState();
    s.posts = s.posts.filter(x => x.post_id !== id);
    saveCCState(s);
    renderPosts();
    showToast('Post deleted');
  };

  document.querySelectorAll('[data-feed-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.feedCat;
      document.querySelectorAll('[data-feed-cat]').forEach(b => b.classList.toggle('active', b === btn));
      renderPosts();
    });
  });

  document.getElementById('feed-search')?.addEventListener('input', renderPosts);
  renderPosts();
}

/* ---------- 2. DIRECT MESSAGING (WhatsApp Click-to-Open Flow) ---------- */
function initMessagesPage() {
  const role = localStorage.getItem('cc_role') === 'admin' ? 'admin' : 'student';

  renderAppShell({
    mode: role,
    activePage: 'messages',
    title: 'Messages',
    subtitle: 'Click a person to open chat with teammates, peers & faculty',
    rightButtonsHtml: `
      <a href="collaborate.html" class="btn-cc-outline"><i class="bi bi-people"></i> Find Teammates</a>
      <button class="btn-cc-primary" data-bs-toggle="modal" data-bs-target="#newChatModal"><i class="bi bi-pencil-square"></i> New Message</button>
    `
  });

  const params = new URLSearchParams(window.location.search);
  const requestedSlug = params.get('to');
  const stateInit = getCCState();

  // If navigated via ?to=slug (e.g. clicking "Message" on a profile), ensure conversation exists
  if (requestedSlug && !stateInit.conversations[requestedSlug]) {
    const prof = stateInit.publicProfiles[requestedSlug];
    stateInit.conversations[requestedSlug] = {
      slug: requestedSlug,
      name: prof ? prof.name : requestedSlug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      role: prof ? prof.subtitle : 'CareerConnect Member',
      avatarKey: prof ? prof.avatarKey : 'sneha',
      online: true,
      unread: 0,
      messages: []
    };
    saveCCState(stateInit);
  }

  // WhatsApp behavior: start with NO chat open unless ?to=slug was explicitly requested
  let activeSlug = requestedSlug || null;

  function updateSidebarMsgBadge() {
    const s = getCCState();
    const totalUnread = Object.values(s.conversations).reduce((sum, c) => sum + (c.unread || 0), 0);
    const badge = document.getElementById('sidebar-msg-badge');
    if (badge) {
      badge.textContent = totalUnread;
      badge.style.display = totalUnread > 0 ? 'inline-flex' : 'none';
    }
  }

  function renderThreads() {
    const s = getCCState();
    const q = (document.getElementById('chat-search')?.value || '').toLowerCase();
    const threads = Object.values(s.conversations).filter(c =>
      c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q)
    );

    document.getElementById('chat-threads').innerHTML = threads.map(c => {
      const last = c.messages[c.messages.length - 1];
      return `
        <div class="chat-thread-item ${c.slug === activeSlug ? 'active' : ''}" onclick="selectConversation('${c.slug}')">
          <span class="avatar-wrap ${c.online ? 'avatar-online' : ''}">
            <img src="${getAvatarUrl(c.avatarKey)}" alt="${c.name}" class="avatar-img" width="44" height="44">
          </span>
          <div class="flex-grow-1" style="min-width:0">
            <div class="d-flex justify-content-between align-items-center gap-2">
              <span class="fw-semibold small text-truncate">${c.name}</span>
              <span class="text-muted flex-shrink-0" style="font-size:11px">${last ? last.time : ''}</span>
            </div>
            <div class="d-flex justify-content-between align-items-center gap-2 mt-1">
              <span class="text-muted text-truncate" style="font-size:12px">${last ? last.text : 'Tap to start chatting'}</span>
              ${c.unread > 0 ? `<span class="nav-badge-indigo flex-shrink-0">${c.unread}</span>` : ''}
            </div>
          </div>
        </div>`;
    }).join('') || `<div class="p-4 text-center text-muted small">No conversations found.</div>`;
  }

  function renderActiveChat() {
    const shell = document.getElementById('chat-shell');
    const emptyState = document.getElementById('chat-empty-state');
    const activePane = document.getElementById('chat-active-pane');

    if (!activeSlug) {
      shell?.classList.remove('chat-open');
      emptyState?.classList.remove('d-none');
      activePane?.classList.add('d-none');
      return;
    }

    const s = getCCState();
    const conv = s.conversations[activeSlug];
    if (!conv) {
      activeSlug = null;
      shell?.classList.remove('chat-open');
      emptyState?.classList.remove('d-none');
      activePane?.classList.add('d-none');
      return;
    }

    shell?.classList.add('chat-open');
    emptyState?.classList.add('d-none');
    activePane?.classList.remove('d-none');

    if (conv.unread > 0) {
      conv.unread = 0;
      saveCCState(s);
      updateSidebarMsgBadge();
      renderThreads();
    }

    document.getElementById('chat-active-avatar').src = getAvatarUrl(conv.avatarKey);
    document.getElementById('chat-active-name').textContent = conv.name;
    document.getElementById('chat-active-role').textContent = conv.online ? `${conv.role} · Online` : conv.role;
    document.getElementById('chat-profile-link').href = conv.slug === 'meera-kulkarni' ? 'faculty.html' : `profile.html?u=${conv.slug}`;

    const box = document.getElementById('chat-messages-box');
    box.innerHTML = conv.messages.map(m => `
      <div class="msg-row ${m.sender}">
        <div class="msg-bubble">${m.text}</div>
        <div class="msg-time">${m.time}</div>
      </div>
    `).join('') || `<div class="text-center text-muted small my-auto">Say hi to <strong>${conv.name}</strong> to start collaborating!</div>`;
    box.scrollTop = box.scrollHeight;
  }

  window.selectConversation = (slug) => {
    activeSlug = slug;
    renderThreads();
    renderActiveChat();
    if (window.innerWidth > 991.98) {
      document.getElementById('chat-input')?.focus();
    }
  };

  document.getElementById('chat-back-btn')?.addEventListener('click', () => {
    activeSlug = null;
    if (window.location.search) {
      window.history.replaceState({}, '', 'messages.html');
    }
    renderThreads();
    renderActiveChat();
  });

  document.getElementById('chat-send-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!activeSlug) return;
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;

    const s = getCCState();
    const conv = s.conversations[activeSlug];
    if (!conv) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    conv.messages.push({ sender: 'me', text, time: nowTime });
    saveCCState(s);
    input.value = '';
    renderThreads();
    renderActiveChat();

    const targetSlug = activeSlug;
    setTimeout(() => {
      const st = getCCState();
      const target = st.conversations[targetSlug];
      if (!target) return;
      const replies = [
        'Got it! Sounds great — let’s sync up on CareerConnect.',
        'Thanks for messaging! I will check the details and reply shortly.',
        'Awesome! Let’s share our GitHub branch and finalize this together.'
      ];
      target.messages.push({
        sender: 'them',
        text: replies[target.messages.length % replies.length],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      if (targetSlug !== activeSlug) target.unread = (target.unread || 0) + 1;
      saveCCState(st);
      renderThreads();
      if (targetSlug === activeSlug) renderActiveChat();
      updateSidebarMsgBadge();
    }, 900);
  });

  document.getElementById('new-chat-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const sel = document.getElementById('nc-recipient').value;
    const msg = document.getElementById('nc-message').value.trim();
    const s = getCCState();
    if (!s.conversations[sel]) {
      const p = s.publicProfiles[sel];
      s.conversations[sel] = {
        slug: sel, name: p?.name || sel, role: p?.subtitle || 'Student',
        avatarKey: p?.avatarKey || 'sneha', online: true, unread: 0, messages: []
      };
    }
    if (msg) {
      s.conversations[sel].messages.push({
        sender: 'me', text: msg,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    }
    saveCCState(s);
    activeSlug = sel;
    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('newChatModal'))?.hide();
    renderThreads();
    renderActiveChat();
    showToast('Message sent!');
  });

  document.getElementById('chat-search')?.addEventListener('input', renderThreads);
  renderThreads();
  renderActiveChat();
}
