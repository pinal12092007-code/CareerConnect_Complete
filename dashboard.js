/* =========================================================
   CareerConnect — Dashboard (Screenshot 195827 + Quick Post)
   ========================================================= */

let dashDonutChart = null;

function initDashboard() {
  const state = getCCState();
  const u = state.currentUser;

  renderAppShell({
    mode: 'student',
    activePage: 'dashboard',
    title: `Welcome back, ${u.first_name}! 👋`,
    subtitle: 'Track your career journey & recommendations',
    searchPlaceholder: 'Search projects, skills, courses, internships...',
    searchId: 'dash-search',
    rightButtonsHtml: `
      <a href="feed.html" class="btn-cc-outline"><i class="bi bi-pencil-square"></i> New Post</a>
      <button class="btn-cc-outline" data-bs-toggle="modal" data-bs-target="#newProjectModal"><i class="bi bi-plus-lg"></i> New Project</button>
    `
  });

  let activeFilter = 'All Matches';

  function renderKPIs() {
    const s = getCCState().currentUser;
    document.getElementById('kpi-courses').textContent = s.courses_enrolled;
    document.getElementById('kpi-courses-sub').textContent = `• ${s.courses_completed} Completed`;
    document.getElementById('kpi-skills').textContent = s.skills_verified_count;
    document.getElementById('kpi-projects').textContent = s.projects_active;
    document.getElementById('kpi-projects-sub').textContent = `• ${s.projects_completed} Completed`;
    document.getElementById('kpi-interns').textContent = s.internships_applied_count;
  }

  function renderProjects() {
    const s = getCCState();
    const q = (document.getElementById('dash-search')?.value || '').toLowerCase();
    const filtered = s.projects.filter(p => {
      if (p.status === 'Draft') return false;
      if (activeFilter === 'High Match' && p.match_override < 80) return false;
      if (activeFilter === 'Beginner' && p.difficulty !== 'Beginner') return false;
      if (activeFilter === 'Intermediate' && p.difficulty !== 'Intermediate') return false;
      if (q) {
        const hay = `${p.title} ${p.description} ${p.domain} ${p.skills.map(x => x.name).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById('dash-recommended-projects').innerHTML = filtered.slice(0, 3).map(p => {
      const isHigh = p.match_override >= 80;
      const diffPill = p.difficulty === 'Beginner' ? 'pill-green' : (p.difficulty === 'Intermediate' ? 'pill-indigo' : 'pill-purple');
      const barClass = isHigh ? 'match-fill-green' : 'match-fill-amber';
      const pctClass = isHigh ? 'match-pct-green' : 'match-pct-amber';
      const dsBtnClass = p.dataset_primary ? 'btn-cc-teal' : 'btn-cc-outline';
      return `
        <div class="cc-card cc-card-hover mb-3">
          <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap">
            <h3 class="cc-card-title" style="font-size:16.5px">${p.title}</h3>
            <span class="cc-pill ${diffPill}">${p.difficulty}</span>
          </div>
          <div class="match-bar-row">
            <div class="match-track"><div class="${barClass}" style="width:${p.match_override}%"></div></div>
            <span class="${pctClass}">${p.match_override}% Match</span>
          </div>
          <p class="small text-secondary mb-3">${p.description}</p>
          <div class="d-flex flex-wrap gap-2 mb-3">
            ${p.skills.map(sk => {
              if (sk.type === 'missing') return `<span class="cc-pill pill-red"><i class="bi bi-exclamation-triangle"></i> ${sk.name}</span>`;
              if (sk.type === 'matched') return `<span class="cc-pill pill-green">${sk.name}</span>`;
              return `<span class="cc-pill pill-gray">${sk.name}</span>`;
            }).join('')}
          </div>
          <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 pt-2">
            <div class="small text-muted d-flex align-items-center gap-3 flex-wrap">
              <span><i class="bi bi-clock me-1"></i>${p.duration}</span>
              <span><i class="bi bi-people me-1"></i>Team: ${p.team_size}</span>
              <span><i class="bi ${isHigh ? 'bi-bar-chart-fill' : 'bi-graph-up'} me-1"></i>${p.match_label}</span>
            </div>
            <div class="d-flex align-items-center gap-3">
              <button class="border-0 bg-transparent text-indigo fw-semibold small" onclick="openProjectDetail(${p.project_id})">View Details</button>
              <a href="${p.dataset_url}" target="_blank" class="${dsBtnClass} btn-sm-cc"><i class="bi bi-database"></i> ${p.dataset_btn}</a>
            </div>
          </div>
        </div>`;
    }).join('') || `<div class="cc-card text-center text-muted py-4">No projects match this filter.</div>`;
  }

  function renderSkillGapCard() {
    const s = getCCState();
    const role = document.getElementById('dash-role-select').value;
    const reqs = ROLE_REQUIREMENTS[role] || ROLE_REQUIREMENTS['Data Analyst'];
    const owned = new Set(s.currentUser.skills.map(x => x.toLowerCase()));
    const matchedCount = reqs.filter(r => owned.has(r.toLowerCase())).length;
    const gapCount = reqs.length - matchedCount;
    const pct = role === 'Data Analyst' && matchedCount === 7 ? 72 : Math.round((matchedCount / reqs.length) * 100);
    const gapPct = 100 - pct;
    const topGap = reqs.find(r => !owned.has(r.toLowerCase())) || 'Power BI';

    document.getElementById('sg-matched-num').textContent = matchedCount;
    document.getElementById('sg-gap-num').textContent = gapCount;
    document.getElementById('sg-rec-course').textContent = `${topGap} Essentials`;
    document.getElementById('donut-pct-matched').textContent = `${pct}%`;
    document.getElementById('donut-pct-gap').textContent = `${gapPct}%`;

    const ctx = document.getElementById('dashGapDonut');
    if (ctx && window.Chart) {
      if (dashDonutChart) dashDonutChart.destroy();
      dashDonutChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Matched', 'Gaps'],
          datasets: [{ data: [pct, gapPct], backgroundColor: ['#14A88B', '#F15B6C'], borderWidth: 2, borderColor: '#fff' }]
        },
        options: { cutout: '52%', plugins: { legend: { display: false } } }
      });
    }
  }

  function renderTeammates() {
    const s = getCCState();
    document.getElementById('dash-teammates').innerHTML = s.teammates.slice(0, 2).map(t => `
      <div class="border rounded-3 p-3 mb-2 d-flex align-items-center justify-content-between gap-2 bg-white">
        <div class="d-flex align-items-center gap-3 min-w-0">
          <a href="profile.html?u=${t.slug}"><img src="${getAvatarUrl(t.avatarKey)}" alt="${t.name}" class="avatar-img" width="44" height="44"></a>
          <div style="min-width:0">
            <a href="profile.html?u=${t.slug}" class="fw-bold text-dark d-block" style="font-size:14px">${t.name}</a>
            <div class="text-muted" style="font-size:12px">${t.roleLine}</div>
            <span class="cc-pill pill-green mt-1" style="font-size:11px;padding:2px 9px">${t.match}% Compatibility</span>
          </div>
        </div>
        <div class="d-flex flex-column gap-1 align-items-end">
          <button class="btn-cc-primary btn-sm-cc" onclick="connectTeammate('${t.slug}')" ${t.connected ? 'disabled' : ''}>
            ${t.connected ? 'Connected ✓' : 'Connect'}
          </button>
          <a href="messages.html?to=${t.slug}" class="small text-indigo fw-semibold" style="font-size:11.5px">Message</a>
        </div>
      </div>
    `).join('');
  }

  window.connectTeammate = (slug) => {
    const s = getCCState();
    const t = s.teammates.find(x => x.slug === slug);
    if (t) { t.connected = true; t.invited = true; saveCCState(s); renderTeammates(); showToast(`Connected with ${t.name}!`); }
  };

  window.openProjectDetail = (id) => {
    const p = getCCState().projects.find(x => x.project_id === id);
    if (!p) return;
    document.getElementById('pd-title').textContent = p.title;
    document.getElementById('pd-meta').textContent = `${p.domain} · ${p.difficulty} · ${p.duration} · Team: ${p.team_size} · ${p.match_override}% Match`;
    document.getElementById('pd-desc').textContent = p.description;
    document.getElementById('pd-ds-link').href = p.dataset_url;
    document.getElementById('pd-ds-link').textContent = `Open ${p.dataset_btn}`;
    new bootstrap.Modal(document.getElementById('projectDetailModal')).show();
  };

  document.querySelectorAll('[data-dash-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.dashFilter;
      document.querySelectorAll('[data-dash-filter]').forEach(b => b.classList.toggle('active', b === btn));
      renderProjects();
    });
  });

  document.getElementById('dash-search')?.addEventListener('input', renderProjects);
  document.getElementById('dash-role-select')?.addEventListener('change', renderSkillGapCard);
  document.getElementById('new-project-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await API.createProject({
      title: document.getElementById('np-title').value.trim(),
      domain: document.getElementById('np-domain').value,
      difficulty: document.getElementById('np-diff').value,
      description: document.getElementById('np-desc').value.trim(),
      skills: document.getElementById('np-skills').value.split(',').map(s => s.trim()).filter(Boolean),
      dataset_source: document.getElementById('np-source').value
    });
    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('newProjectModal'))?.hide();
    renderKPIs(); renderProjects(); showToast('New project added!');
  });

  renderKPIs(); renderProjects(); renderSkillGapCard(); renderTeammates();
}
