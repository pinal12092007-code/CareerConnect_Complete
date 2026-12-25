/* =========================================================
   CareerConnect — All 6 Student Hubs + LinkedIn Portfolio Features
   ========================================================= */

/* ---------- 1. LEARNING HUB ---------- */
function initLearningHub() {
  renderAppShell({
    mode: 'student',
    activePage: 'learning',
    title: 'Learning Hub',
    subtitle: 'Explore courses, domain paths & certifications',
    searchPlaceholder: 'Search courses, tutorials, skills...',
    searchId: 'lh-search'
  });

  let domainTab = 'All Domains';
  let levelFilter = 'All';

  function renderContinueBanner() {
    const cc = getCCState().continueCourse;
    document.getElementById('cl-title').textContent = cc.title;
    document.getElementById('cl-pct').textContent = `${cc.progress}% Complete`;
    document.getElementById('cl-bar').style.width = `${cc.progress}%`;
    document.getElementById('cl-next').textContent = cc.progress >= 100
      ? 'Course completed! Certificate unlocked.'
      : `Next up: ${cc.next_up}`;
    document.getElementById('cl-btn').textContent = cc.progress >= 100 ? 'Completed ✓' : 'Resume Course';
  }

  function renderCourses() {
    const s = getCCState();
    const q = (document.getElementById('lh-search')?.value || '').toLowerCase();
    const list = s.courses.filter(c => {
      if (c.course_id === 1) return false; // Shown in top Continue Learning banner
      if (domainTab !== 'All Domains' && c.domain !== domainTab) return false;
      if (levelFilter !== 'All' && c.level !== levelFilter) return false;
      if (q && !(c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q))) return false;
      return true;
    });

    document.getElementById('lh-courses-grid').innerHTML = list.map(c => {
      const badgeCls = c.level === 'Beginner' ? 'pill-green' : (c.level === 'Intermediate' ? 'pill-indigo' : 'pill-purple');
      let footerHtml = '';
      if (c.progress >= 100) {
        footerHtml = `<div class="d-flex justify-content-between align-items-center pt-2"><span class="cc-pill pill-green"><i class="bi bi-check-circle-fill"></i> Completed</span><button class="border-0 bg-transparent text-indigo fw-semibold small" onclick="advanceCourse(${c.course_id})">Review</button></div>`;
      } else if (c.progress > 0) {
        footerHtml = `<div class="d-flex align-items-center justify-content-between gap-3 pt-2"><div class="flex-grow-1"><div class="small fw-semibold mb-1">${c.progress}% Complete</div><div class="match-track" style="height:7px"><div class="match-fill-teal" style="width:${c.progress}%"></div></div></div><button class="btn-cc-primary btn-sm-cc" onclick="advanceCourse(${c.course_id})">Continue</button></div>`;
      } else {
        footerHtml = `<div class="d-flex justify-content-end pt-2"><button class="btn-cc-outline btn-sm-cc text-indigo" onclick="advanceCourse(${c.course_id})">Start Course</button></div>`;
      }
      return `
        <div class="col-md-6">
          <div class="cc-card cc-card-hover h-100 d-flex flex-column justify-content-between">
            <div>
              <span class="cc-pill ${badgeCls} mb-2">${c.level}</span>
              <h3 class="cc-card-title mb-1" style="font-size:16px">${c.title}</h3>
              <div class="small text-muted mb-2"><i class="bi bi-clock me-1"></i>${c.duration} · <i class="bi bi-award me-1"></i>${c.format}</div>
              <p class="small text-secondary mb-3">${c.description}</p>
            </div>
            ${footerHtml}
          </div>
        </div>`;
    }).join('') || `<div class="col-12"><div class="cc-card text-center text-muted">No courses match your filter.</div></div>`;

    document.getElementById('lh-certs-list').innerHTML = s.certifications.slice(0, 2).map(cert => `
      <div class="border rounded-3 p-3 mb-2 d-flex justify-content-between align-items-center">
        <div><div class="fw-semibold small">${cert.title}</div><div class="text-muted" style="font-size:12px">${cert.date}</div></div>
        <span class="cc-pill pill-green"><i class="bi bi-check-circle-fill"></i> Verified</span>
      </div>
    `).join('');
  }

  window.advanceCourse = (id) => {
    const s = getCCState();
    const c = s.courses.find(x => x.course_id === id);
    if (!c) return;
    if (c.progress >= 100) return showToast(`Opening review notes for ${c.title}`);
    c.progress = Math.min(100, c.progress === 0 ? 25 : c.progress + 25);
    saveCCState(s); renderCourses(); showToast(`${c.title}: ${c.progress}% complete!`);
  };

  document.getElementById('cl-btn')?.addEventListener('click', () => {
    const s = getCCState();
    s.continueCourse.progress = Math.min(100, s.continueCourse.progress + 15);
    saveCCState(s); renderContinueBanner(); showToast(`Power BI Essentials: ${s.continueCourse.progress}% complete!`);
  });
  document.querySelectorAll('[data-lh-domain]').forEach(btn => {
    btn.addEventListener('click', () => { domainTab = btn.dataset.lhDomain; document.querySelectorAll('[data-lh-domain]').forEach(b => b.classList.toggle('active', b === btn)); renderCourses(); });
  });
  document.querySelectorAll('[data-lh-level]').forEach(btn => {
    btn.addEventListener('click', () => { levelFilter = levelFilter === btn.dataset.lhLevel ? 'All' : btn.dataset.lhLevel; document.querySelectorAll('[data-lh-level]').forEach(b => b.classList.toggle('active', b.dataset.lhLevel === levelFilter)); renderCourses(); });
  });
  document.getElementById('lh-search')?.addEventListener('input', renderCourses);
  renderContinueBanner(); renderCourses();
}

/* ---------- 2. SKILL DEVELOPMENT ---------- */
let sdDonutChart = null;
let sdLineChart = null;

function initSkillsHub() {
  renderAppShell({
    mode: 'student',
    activePage: 'skills',
    title: 'Skill Development',
    subtitle: 'Track your technical skills, take assessments & close career gaps',
    searchPlaceholder: 'Search skills, assessments, roles...',
    searchId: 'sd-search',
    rightButtonsHtml: `<button class="btn-cc-primary" data-bs-toggle="modal" data-bs-target="#addSkillModal"><i class="bi bi-plus-lg"></i> Add Skill</button>`
  });

  function render() {
    const s = getCCState();
    const role = document.getElementById('sd-role-select').value;
    const reqs = ROLE_REQUIREMENTS[role] || ROLE_REQUIREMENTS['Data Analyst'];
    const owned = new Set(s.currentUser.skills.map(x => x.toLowerCase()));
    const matched = reqs.filter(r => owned.has(r.toLowerCase()));
    const missing = reqs.filter(r => !owned.has(r.toLowerCase()));
    const pct = role === 'Data Analyst' && matched.length === 7 ? 72 : Math.round((matched.length / reqs.length) * 100);

    document.getElementById('sd-ready-pct').textContent = `${pct}% Role Ready`;
    document.getElementById('sd-ready-bar').style.width = `${pct}%`;
    document.getElementById('sd-ready-sub').textContent = `${matched.length} of ${reqs.length} required skills acquired for ${role}`;
    document.getElementById('sd-matched-label').textContent = `Matched Skills (${matched.length})`;
    document.getElementById('sd-missing-label').textContent = `Missing Skills (${missing.length})`;
    document.getElementById('sd-matched-pills').innerHTML = matched.map(m => `<span class="cc-pill pill-green"><i class="bi bi-check2"></i> ${m}</span>`).join('');
    document.getElementById('sd-missing-pills').innerHTML = missing.map(m => `<span class="cc-pill pill-red"><i class="bi bi-exclamation-triangle"></i> ${m}</span>`).join('') || `<span class="cc-pill pill-green">No gaps remaining!</span>`;

    const q = (document.getElementById('sd-search')?.value || '').toLowerCase();
    const profList = s.currentUser.skill_profile.filter(sp => sp.name.toLowerCase().includes(q));
    document.getElementById('sd-profile-rows').innerHTML = profList.map(sp => {
      const levelPill = sp.level === 'Beginner' ? 'pill-gray' : 'pill-indigo';
      const barCls = sp.pct < 50 ? 'match-fill-amber' : 'match-fill-indigo';
      const statusPill = sp.status === 'Verified' ? `<span class="cc-pill pill-green"><i class="bi bi-check2"></i> Verified</span>` : `<span class="cc-pill pill-amber">In Progress</span>`;
      return `
        <div class="row align-items-center g-2 py-2">
          <div class="col-md-4 d-flex align-items-center gap-2"><span class="fw-semibold">${sp.name}</span><span class="cc-pill ${levelPill}" style="font-size:11px;padding:2px 8px">${sp.level}</span></div>
          <div class="col-md-5"><div class="match-track" style="height:8px"><div class="${barCls}" style="width:${sp.pct}%"></div></div></div>
          <div class="col-md-3 d-flex align-items-center justify-content-end gap-2"><span class="fw-semibold small">${sp.pct}%</span>${statusPill}</div>
        </div>`;
    }).join('');

    document.getElementById('sd-donut-pct').textContent = `${pct}%`;
    document.getElementById('sd-leg-matched').textContent = `${matched.length} Matched Skills`;
    document.getElementById('sd-leg-matched-pct').textContent = `${pct}%`;
    document.getElementById('sd-leg-gap').textContent = `${missing.length} Skill Gaps`;
    document.getElementById('sd-leg-gap-pct').textContent = `${100 - pct}%`;
    document.getElementById('sd-top-gap').textContent = `Top Gap: ${missing[0] || 'None'} ${missing[0] === 'Power BI' ? '(Business Intelligence)' : ''}`;

    if (window.Chart) {
      if (sdDonutChart) sdDonutChart.destroy();
      sdDonutChart = new Chart(document.getElementById('sdRoleDonut'), {
        type: 'doughnut',
        data: { labels: ['Matched', 'Gaps'], datasets: [{ data: [pct, 100 - pct], backgroundColor: ['#14A88B', '#F15B6C'], borderWidth: 2, borderColor: '#fff' }] },
        options: { cutout: '66%', plugins: { legend: { display: false } } }
      });
      if (sdLineChart) sdLineChart.destroy();
      sdLineChart = new Chart(document.getElementById('sdGrowthLine'), {
        type: 'line',
        data: { labels: ['Sep', 'Oct', 'Nov', 'Dec'], datasets: [{ data: [12, 14, 17, s.currentUser.skills_verified_count], borderColor: '#4F46E5', backgroundColor: 'rgba(79,70,229,0.12)', fill: true, tension: 0.35, pointRadius: 4, pointBackgroundColor: '#4F46E5' }] },
        options: { plugins: { legend: { display: false } }, scales: { y: { display: false, min: 8 }, x: { grid: { display: false } } } }
      });
    }
  }

  document.getElementById('add-skill-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('new-skill-name').value.trim();
    const level = document.getElementById('new-skill-level-select').value;
    const pct = Number(document.getElementById('new-skill-pct').value);
    if (!name) return;
    const s = getCCState();
    if (!s.currentUser.skills.includes(name)) { s.currentUser.skills.push(name); s.currentUser.skills_verified_count += 1; }
    const ex = s.currentUser.skill_profile.find(x => x.name.toLowerCase() === name.toLowerCase());
    if (ex) { ex.pct = pct; ex.level = level; ex.status = pct >= 60 ? 'Verified' : 'In Progress'; }
    else { s.currentUser.skill_profile.push({ name, level, pct, status: pct >= 60 ? 'Verified' : 'In Progress' }); }
    saveCCState(s); e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('addSkillModal'))?.hide();
    render(); showToast(`Added ${name} (${pct}%)!`);
  });

  document.getElementById('quiz-submit-btn')?.addEventListener('click', () => {
    const ans = document.querySelector('input[name="sqlQuiz"]:checked')?.value;
    if (!ans) return showToast('Select an answer first');
    if (ans === 'INDEX') {
      const s = getCCState();
      const sql = s.currentUser.skill_profile.find(x => x.name === 'SQL');
      if (sql) sql.pct = Math.min(100, sql.pct + 5);
      saveCCState(s); render(); showToast('Correct! SQL score boosted +5%');
    } else {
      showToast('Tip: A B-Tree INDEX speeds up WHERE and JOIN queries.');
    }
    bootstrap.Modal.getInstance(document.getElementById('quizModal'))?.hide();
  });

  document.getElementById('sd-role-select')?.addEventListener('change', render);
  document.getElementById('sd-search')?.addEventListener('input', render);
  render();
}

/* ---------- 3. PROJECT HUB ---------- */
function initProjectsHub() {
  renderAppShell({
    mode: 'student',
    activePage: 'projects',
    title: 'Project Hub',
    subtitle: 'Discover skill-matched projects, verified datasets & peer feedback',
    searchPlaceholder: 'Search projects, datasets, skills...',
    searchId: 'ph-search',
    rightButtonsHtml: `<button class="btn-cc-primary" data-bs-toggle="modal" data-bs-target="#submitProjectModal"><i class="bi bi-plus-lg"></i> Submit Project</button>`
  });

  let domainTab = 'All Projects';
  let subFilter = 'Recommended';

  function render() {
    const s = getCCState();
    const q = (document.getElementById('ph-search')?.value || '').toLowerCase();
    let list = s.projects.filter(p => {
      if (p.status === 'Draft') return false;
      if (domainTab !== 'All Projects' && p.domain !== domainTab) return false;
      if (subFilter !== 'Recommended' && p.difficulty !== subFilter) return false;
      if (q && !`${p.title} ${p.description} ${p.dataset_source} ${p.skills.map(x => x.name).join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (subFilter === 'Recommended') list = [...list].sort((a, b) => b.match_override - a.match_override);

    document.getElementById('ph-projects-list').innerHTML = list.map(p => {
      const isHigh = p.match_override >= 80;
      const diffCls = p.difficulty === 'Beginner' ? 'pill-green' : (p.difficulty === 'Intermediate' ? 'pill-indigo' : 'pill-purple');
      const barCls = isHigh ? 'match-fill-green' : 'match-fill-amber';
      const pctCls = isHigh ? 'match-pct-green' : 'match-pct-amber';
      const btnCls = p.dataset_primary ? 'btn-cc-teal' : 'btn-cc-outline';
      return `
        <div class="cc-card cc-card-hover mb-3">
          <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap">
            <h3 class="cc-card-title" style="font-size:16.5px">${p.title}</h3>
            <div class="d-flex align-items-center gap-2">
              <span class="cc-pill ${diffCls}">${p.difficulty}</span>
              <button class="upvote-pill ${p.upvoted ? 'voted' : ''}" onclick="toggleUpvote(${p.project_id})">▲ ${p.upvotes}</button>
            </div>
          </div>
          <div class="match-bar-row"><div class="match-track"><div class="${barCls}" style="width:${p.match_override}%"></div></div><span class="${pctCls}">${p.match_override}% Match</span></div>
          <p class="small text-secondary mb-3">${p.description}</p>
          <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex flex-wrap align-items-center gap-2">
              ${p.skills.slice(0, 3).map(sk => sk.type === 'missing' ? `<span class="cc-pill pill-red"><i class="bi bi-exclamation-triangle"></i> ${sk.name}</span>` : `<span class="cc-pill pill-green">${sk.name}</span>`).join('')}
              <span class="small text-muted ms-1"><i class="bi bi-clock me-1"></i>${p.duration} · <i class="bi bi-people me-1"></i>Team: ${p.team_size}</span>
            </div>
            <div class="d-flex align-items-center gap-3">
              <button class="border-0 bg-transparent text-indigo fw-semibold small" onclick="openPhDetail(${p.project_id})">View Details</button>
              <a href="${p.dataset_url}" target="_blank" class="${btnCls} btn-sm-cc"><i class="bi ${p.dataset_source === 'Hugging Face' ? 'bi-cloud' : 'bi-database'}"></i> ${p.dataset_btn_short || p.dataset_btn}</a>
            </div>
          </div>
        </div>`;
    }).join('') || `<div class="cc-card text-center text-muted py-4">No projects found.</div>`;
  }

  window.toggleUpvote = (id) => {
    const s = getCCState();
    const p = s.projects.find(x => x.project_id === id);
    if (!p) return;
    p.upvoted = !p.upvoted; p.upvotes += p.upvoted ? 1 : -1;
    saveCCState(s); render();
  };
  window.openPhDetail = (id) => {
    const p = getCCState().projects.find(x => x.project_id === id);
    if (!p) return;
    document.getElementById('pd-title').textContent = p.title;
    document.getElementById('pd-meta').textContent = `${p.domain} · ${p.difficulty} · ${p.duration} · ${p.match_override}% Match`;
    document.getElementById('pd-desc').textContent = p.description;
    document.getElementById('pd-ds-link').href = p.dataset_url;
    new bootstrap.Modal(document.getElementById('projectDetailModal')).show();
  };

  document.querySelectorAll('[data-ph-domain]').forEach(btn => {
    btn.addEventListener('click', () => { domainTab = btn.dataset.phDomain; document.querySelectorAll('[data-ph-domain]').forEach(b => b.classList.toggle('active', b === btn)); render(); });
  });
  document.querySelectorAll('[data-ph-sub]').forEach(btn => {
    btn.addEventListener('click', () => { subFilter = btn.dataset.phSub; document.querySelectorAll('[data-ph-sub]').forEach(b => b.classList.toggle('active', b === btn)); render(); });
  });
  document.getElementById('submit-project-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await API.createProject({
      title: document.getElementById('sp-title').value.trim(),
      domain: document.getElementById('sp-domain').value,
      difficulty: document.getElementById('sp-diff').value,
      description: document.getElementById('sp-desc').value.trim(),
      skills: document.getElementById('sp-skills').value.split(',').map(x => x.trim()).filter(Boolean),
      dataset_source: document.getElementById('sp-source').value
    });
    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('submitProjectModal'))?.hide();
    render(); showToast('Project submitted!');
  });
  document.getElementById('ph-search')?.addEventListener('input', render);
  render();
}

/* ---------- 4. COLLABORATION HUB ---------- */
function initCollaborateHub() {
  renderAppShell({
    mode: 'student',
    activePage: 'collaborate',
    title: 'Collaboration Hub',
    subtitle: 'Find complementary teammates, build project teams & manage requests',
    searchPlaceholder: 'Search students, skills, or teams...',
    searchId: 'ch-search',
    rightButtonsHtml: `<button class="btn-cc-primary" data-bs-toggle="modal" data-bs-target="#createTeamModal"><i class="bi bi-plus-lg"></i> Create Team</button>`
  });

  let skillFilter = 'All';

  function render() {
    const s = getCCState();
    const q = (document.getElementById('ch-search')?.value || '').toLowerCase();
    const list = s.teammates.filter(t => {
      if (skillFilter !== 'All' && !(t.skills.join(' ').toLowerCase().includes(skillFilter.toLowerCase()) || t.complementary.toLowerCase().includes(skillFilter.toLowerCase()))) return false;
      if (q && !(t.name.toLowerCase().includes(q) || t.skills.join(' ').toLowerCase().includes(q))) return false;
      return true;
    });

    document.getElementById('ch-teammates-grid').innerHTML = list.map(t => `
      <div class="col-md-6">
        <div class="cc-card cc-card-hover h-100 d-flex flex-column justify-content-between">
          <div>
            <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
              <img src="${getAvatarUrl(t.avatarKey)}" alt="${t.name}" class="avatar-img" width="52" height="52">
              <div class="text-end d-flex flex-column align-items-end gap-1">
                <span class="cc-pill ${t.match >= 80 ? 'pill-green' : 'pill-amber'}">${t.match}% Match</span>
                ${t.complementary ? `<span class="cc-pill pill-teal" style="font-size:11px">${t.complementary}</span>` : ''}
              </div>
            </div>
            <h4 class="fw-bold mb-0" style="font-size:16px">${t.name}</h4>
            <div class="small text-muted mb-3">${t.subLine}</div>
            <div class="d-flex flex-wrap gap-1 mb-3">${t.skills.map(sk => `<span class="cc-pill pill-gray" style="font-size:11.5px">${sk}</span>`).join('')}</div>
          </div>
          <div class="d-flex justify-content-between align-items-center pt-2 gap-2">
            <a href="profile.html?u=${t.slug}" class="text-indigo fw-semibold small">View Profile</a>
            <div class="d-flex gap-2">
              <a href="messages.html?to=${t.slug}" class="btn-cc-outline btn-sm-cc"><i class="bi bi-chat-dots"></i> Message</a>
              ${t.invited
                ? `<button class="btn-cc-outline btn-sm-cc text-muted" disabled><i class="bi bi-check-circle"></i> Sent</button>`
                : `<button class="btn-cc-primary btn-sm-cc" onclick="sendTeamInvite('${t.slug}')">Invite</button>`
              }
            </div>
          </div>
        </div>
      </div>
    `).join('') || `<div class="col-12"><div class="cc-card text-center text-muted">No matching teammates.</div></div>`;

    document.getElementById('ch-active-teams').innerHTML = s.activeTeams.map(tm => `
      <div class="border rounded-3 p-3 mb-3 bg-white">
        <div class="d-flex justify-content-between align-items-center mb-1"><div class="fw-bold small">${tm.name}</div>${tm.ready ? `<span class="cc-pill pill-green" style="font-size:11px">Ready</span>` : ''}</div>
        <div class="text-muted mb-2" style="font-size:12px">${tm.membersCount}</div>
        ${!tm.ready ? `<div class="small fw-semibold mb-1">${tm.coverage}% Skill Coverage</div><div class="match-track mb-2" style="height:7px"><div class="match-fill-teal" style="width:${tm.coverage}%"></div></div>` : ''}
        <div class="d-flex justify-content-between align-items-center mt-2">
          <div class="avatar-stack">${tm.avatars.map(k => `<img src="${getAvatarUrl(k)}" alt="member">`).join('')}</div>
          ${!tm.ready ? `<button class="btn-cc-outline btn-sm-cc" onclick="showToast('Managing ${tm.name}')">Manage Team</button>` : ''}
        </div>
      </div>
    `).join('');

    const pendingReqs = s.collabRequests.filter(r => r.status === 'Pending');
    document.getElementById('ch-req-title').textContent = `Collaboration Requests (${pendingReqs.length})`;
    document.getElementById('ch-requests-list').innerHTML = pendingReqs.map(r => `
      <div class="border rounded-3 p-3 mb-2 bg-white">
        <div class="d-flex align-items-start gap-2 mb-2">
          <img src="${getAvatarUrl(r.avatarKey)}" alt="${r.name}" class="avatar-img" width="36" height="36">
          <div><div class="fw-bold small">${r.name}</div><div class="text-muted" style="font-size:12px">${r.text}</div><span class="cc-pill pill-gray mt-1" style="font-size:11px">${r.skill}</span></div>
        </div>
        <div class="d-flex justify-content-end gap-2">
          <button class="btn-cc-teal btn-sm-cc" onclick="respondCollab(${r.req_id}, 'Accepted')">Accept</button>
          <button class="btn-cc-outline btn-sm-cc" onclick="respondCollab(${r.req_id}, 'Declined')">Decline</button>
        </div>
      </div>
    `).join('') || `<div class="small text-muted">All requests handled!</div>`;
  }

  window.sendTeamInvite = (slug) => { const s = getCCState(); const t = s.teammates.find(x => x.slug === slug); if (t) { t.invited = true; saveCCState(s); render(); showToast(`Invitation sent to ${t.name}!`); } };
  window.respondCollab = (id, st) => {
    const s = getCCState(); const r = s.collabRequests.find(x => x.req_id === id);
    if (r) { r.status = st; if (st === 'Accepted') { s.activeTeams[0].avatars.push(r.avatarKey); s.activeTeams[0].membersCount = '3/4 Members'; s.activeTeams[0].coverage = 90; } saveCCState(s); render(); showToast(`Request ${st.toLowerCase()}!`); }
  };
  document.querySelectorAll('[data-ch-skill]').forEach(btn => {
    btn.addEventListener('click', () => { skillFilter = skillFilter === btn.dataset.chSkill ? 'All' : btn.dataset.chSkill; document.querySelectorAll('[data-ch-skill]').forEach(b => b.classList.toggle('active', b.dataset.chSkill === skillFilter)); render(); });
  });
  document.getElementById('create-team-form')?.addEventListener('submit', (e) => {
    e.preventDefault(); const s = getCCState();
    s.activeTeams.unshift({ team_id: Date.now(), name: document.getElementById('ct-name').value.trim(), membersCount: '1/4 Members', coverage: 45, avatars: ['pinal'], ready: false });
    saveCCState(s); e.target.reset(); bootstrap.Modal.getInstance(document.getElementById('createTeamModal'))?.hide(); render(); showToast('New project team created!');
  });
  document.getElementById('ch-search')?.addEventListener('input', render);
  render();
}

/* ---------- 5. PORTFOLIO HUB (LinkedIn-Enhanced) ---------- */
function initPortfolioHub() {
  const s = getCCState();
  const u = s.currentUser;

  renderAppShell({
    mode: 'student',
    activePage: 'portfolio',
    title: 'Portfolio Hub',
    subtitle: 'Showcase completed projects, verified skills, experience & LinkedIn-style profile',
    rightButtonsHtml: `
      <a href="profile.html?u=${u.slug}" class="btn-cc-outline"><i class="bi bi-eye"></i> Recruiter View</a>
      <button class="btn-cc-primary" onclick="copyText('https://careerconnect.app/u/${u.slug}', 'Portfolio link copied!')"><i class="bi bi-share"></i> Share Portfolio</button>
    `
  });

  function renderPortfolio() {
    const st = getCCState();
    const cu = st.currentUser;
    const bannerEl = document.getElementById('pf-banner');
    if (bannerEl) {
      if (cu.custom_banner) bannerEl.style.backgroundImage = `url(${cu.custom_banner})`;
      else bannerEl.style.background = cu.banner_gradient;
    }
    document.getElementById('pf-avatar-img').src = getAvatarUrl(cu.avatarKey);
    document.getElementById('pf-otw-ring').className = cu.open_to_work ? 'open-to-work-ring' : 'avatar-wrap avatar-online';
    document.getElementById('pf-otw-tag').classList.toggle('d-none', !cu.open_to_work);

    document.getElementById('pf-name').textContent = cu.name;
    document.getElementById('pf-role-line').textContent = cu.headline;
    document.getElementById('pf-location').textContent = cu.location;
    document.getElementById('pf-bio').textContent = cu.bio;
    document.getElementById('pf-url-text').textContent = `careerconnect.app/u/${cu.slug}`;

    document.getElementById('pf-projects').innerHTML = st.portfolioProjects.map((p, idx) => `
      <div class="col-md-6">
        <div class="border rounded-3 p-3 h-100 d-flex flex-column justify-content-between bg-white">
          <div>
            <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap mb-2">
              <span class="cc-pill pill-green">Completed</span>
              <span class="cc-pill pill-indigo">${p.contribution}</span>
            </div>
            <h4 class="fw-bold mb-1" style="font-size:15.5px">${p.title}</h4>
            <p class="small text-secondary mb-3">${p.description}</p>
            <div class="d-flex flex-wrap gap-1 mb-2">${p.skills.map(sk => `<span class="cc-pill pill-gray" style="font-size:11.5px">${sk}</span>`).join('')}</div>
            <div class="small fw-semibold mb-3">${p.rating} <span class="text-warning">★</span> <span class="text-muted fw-normal">Peer Review (${p.reviews})</span></div>
          </div>
          <div class="d-flex justify-content-between align-items-center pt-2 border-top">
            <a href="${p.github_url}" target="_blank" class="btn-cc-outline btn-sm-cc"><i class="bi bi-github"></i> GitHub Repo</a>
            <button class="border-0 bg-transparent text-indigo fw-semibold small" onclick="openCaseStudy(${idx})">View Case Study →</button>
          </div>
        </div>
      </div>
    `).join('');

    document.getElementById('pf-skills').innerHTML = cu.skills.map(sk => {
      const cnt = cu.endorsements?.[sk] || 3;
      return `<button class="cc-pill pill-green" style="cursor:pointer" onclick="endorseSkill('${sk}')" title="Click to endorse"><i class="bi bi-check2"></i> ${sk} · <strong>${cnt}</strong></button>`;
    }).join('');

    document.getElementById('pf-experience').innerHTML = (cu.experience || []).map(ex => `
      <div class="border-bottom pb-3 mb-3">
        <div class="fw-bold small">${ex.title}</div>
        <div class="text-indigo fw-medium" style="font-size:12.5px">${ex.org} · <span class="text-muted">${ex.period}</span></div>
        <div class="small text-secondary mt-1">${ex.desc}</div>
      </div>
    `).join('');

    document.getElementById('pf-education').innerHTML = (cu.education || []).map(ed => `
      <div>
        <div class="fw-bold small">${ed.school}</div>
        <div class="small text-secondary">${ed.degree} · ${ed.period}</div>
        <div class="text-teal fw-semibold" style="font-size:12px">${ed.grade}</div>
      </div>
    `).join('');

    document.getElementById('pf-certs').innerHTML = st.certifications.map(c => `
      <div class="border rounded-3 p-3 mb-2 bg-white">
        <div class="fw-semibold small mb-2">${c.title} — ${c.date}</div>
        <div class="d-flex justify-content-between align-items-center">
          <span class="cc-pill pill-green" style="font-size:11px"><i class="bi bi-check2"></i> Verified</span>
          <button class="border-0 bg-transparent text-indigo fw-semibold small" onclick="showToast('Verified Certificate: ${c.title}')">View</button>
        </div>
      </div>
    `).join('');
  }

  window.endorseSkill = (sk) => {
    const st = getCCState();
    st.currentUser.endorsements = st.currentUser.endorsements || {};
    st.currentUser.endorsements[sk] = (st.currentUser.endorsements[sk] || 3) + 1;
    saveCCState(st);
    renderPortfolio();
    showToast(`Endorsed ${sk}!`);
  };

  document.getElementById('banner-upload-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const st = getCCState();
      st.currentUser.custom_banner = reader.result;
      saveCCState(st);
      renderPortfolio();
      showToast('Profile cover banner updated!');
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('add-exp-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const st = getCCState();
    st.currentUser.experience.unshift({
      title: document.getElementById('exp-title').value.trim(),
      org: document.getElementById('exp-org').value.trim(),
      period: document.getElementById('exp-period').value.trim(),
      desc: document.getElementById('exp-desc').value.trim()
    });
    saveCCState(st);
    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('addExpModal'))?.hide();
    renderPortfolio();
    showToast('Experience added to your profile!');
  });

  window.openCaseStudy = (idx) => {
    const p = getCCState().portfolioProjects[idx];
    if (!p) return;
    document.getElementById('cs-title').textContent = p.title;
    document.getElementById('cs-role').textContent = p.contribution;
    document.getElementById('cs-desc').textContent = p.description;
    new bootstrap.Modal(document.getElementById('caseStudyModal')).show();
  };

  renderPortfolio();
}

/* ---------- 6. INTERNSHIP HUB ---------- */
function initInternshipsHub() {
  let domainTab = 'All Roles';
  let pillFilter = 'All';
  let savedOnly = false;

  renderAppShell({
    mode: 'student',
    activePage: 'internships',
    title: 'Internship Hub',
    subtitle: 'Discover verified official internships, match skills & track applications',
    searchPlaceholder: 'Search roles, companies, skills...',
    searchId: 'ih-search',
    rightButtonsHtml: `<button class="btn-cc-outline" id="ih-saved-toggle"><i class="bi bi-bookmark"></i> Saved (1)</button>`
  });

  function render() {
    const s = getCCState();
    const q = (document.getElementById('ih-search')?.value || '').toLowerCase();
    const savedCnt = s.internships.filter(i => i.saved).length;
    const btn = document.getElementById('ih-saved-toggle');
    if (btn) btn.innerHTML = `<i class="bi ${savedOnly ? 'bi-bookmark-fill text-indigo' : 'bi-bookmark'}"></i> Saved (${savedCnt})`;

    const list = s.internships.filter(i => {
      if (savedOnly && !i.saved) return false;
      if (domainTab !== 'All Roles' && i.domain !== domainTab) return false;
      if (pillFilter === 'Paid' && !i.paid) return false;
      if (pillFilter === 'Remote' && i.mode !== 'Remote') return false;
      if (pillFilter === 'Hybrid' && i.mode !== 'Hybrid') return false;
      if (pillFilter === 'High Match' && i.match < 80) return false;
      if (q && !(i.title.toLowerCase().includes(q) || i.company.toLowerCase().includes(q) || i.skills.map(x => x.name).join(' ').toLowerCase().includes(q))) return false;
      return true;
    });

    document.getElementById('ih-list').innerHTML = list.map(i => `
      <div class="cc-card cc-card-hover mb-3">
        <div class="d-flex justify-content-between align-items-start gap-2 flex-wrap mb-1">
          <div>
            <h3 class="cc-card-title" style="font-size:16.5px">${i.title}</h3>
            <div class="d-flex align-items-center gap-2 mt-1">
              <span style="width:18px;height:18px;border-radius:5px;background:${i.company_badge};color:#fff;font-size:10px;font-weight:700;display:inline-flex;align-items:center;justify-content:center">${i.company_icon}</span>
              <span class="small text-secondary fw-medium">${i.company}</span>
            </div>
          </div>
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <span class="cc-pill pill-teal"><i class="bi bi-check2"></i> Verified Official Link</span>
            <span class="cc-pill ${i.match >= 80 ? 'pill-green' : 'pill-amber'}">${i.match}% Match</span>
          </div>
        </div>
        <div class="small text-muted my-2">${i.location} · <strong>${i.stipend}</strong> · ${i.paid ? 'Paid' : 'Unpaid'} · ${i.duration} · Eligibility: ${i.eligibility}</div>
        <div class="d-flex flex-wrap gap-2 mb-3">${i.skills.map(sk => sk.type === 'missing' ? `<span class="cc-pill pill-red"><i class="bi bi-exclamation-triangle"></i> ${sk.name}</span>` : `<span class="cc-pill pill-green">${sk.name}</span>`).join('')}</div>
        <div class="d-flex justify-content-between align-items-center pt-1">
          <button class="bookmark-sq-btn ${i.saved ? 'saved' : ''}" onclick="toggleSaveIntern(${i.internship_id})"><i class="bi ${i.saved ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i></button>
          <button class="btn-cc-primary btn-sm-cc" onclick="applyInternship(${i.internship_id})">${i.applied ? '<i class="bi bi-check2"></i> Applied' : 'Apply Official ↗'}</button>
        </div>
      </div>
    `).join('') || `<div class="cc-card text-center text-muted py-4">No internships match this filter.</div>`;

    document.getElementById('ih-tracker-list').innerHTML = s.applicationTracker.slice(0, 4).map(a => `
      <div class="border rounded-3 p-3 mb-2 d-flex justify-content-between align-items-center bg-white">
        <div><div class="fw-semibold small">${a.role}</div><div class="text-muted" style="font-size:12px">${a.company}</div></div>
        <span class="cc-pill ${a.pill}" style="font-size:11.5px">${a.status}</span>
      </div>
    `).join('');
  }

  window.toggleSaveIntern = (id) => { const s = getCCState(); const item = s.internships.find(x => x.internship_id === id); if (item) { item.saved = !item.saved; saveCCState(s); render(); showToast(item.saved ? 'Internship saved' : 'Removed from saved'); } };
  window.applyInternship = (id) => {
    const s = getCCState(); const item = s.internships.find(x => x.internship_id === id);
    if (!item) return;
    if (!item.applied) { item.applied = true; s.currentUser.internships_applied_count += 1; s.applicationTracker.unshift({ role: item.title, company: item.company, status: 'Applied', pill: 'pill-teal' }); saveCCState(s); render(); showToast(`Applied to ${item.title} (${item.company})!`); }
    else { window.open(item.apply_url, '_blank'); }
  };

  document.getElementById('ih-saved-toggle')?.addEventListener('click', () => { savedOnly = !savedOnly; render(); });
  document.querySelectorAll('[data-ih-domain]').forEach(btn => {
    btn.addEventListener('click', () => { domainTab = btn.dataset.ihDomain; document.querySelectorAll('[data-ih-domain]').forEach(b => b.classList.toggle('active', b === btn)); render(); });
  });
  document.querySelectorAll('[data-ih-pill]').forEach(btn => {
    btn.addEventListener('click', () => { pillFilter = pillFilter === btn.dataset.ihPill ? 'All' : btn.dataset.ihPill; document.querySelectorAll('[data-ih-pill]').forEach(b => b.classList.toggle('active', b.dataset.ihPill === pillFilter)); render(); });
  });
  document.getElementById('ih-search')?.addEventListener('input', render);
  render();
}
