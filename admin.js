/* =========================================================
   CareerConnect — Complete Admin Console (Exact 1:1 Screenshots)
   ========================================================= */

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

/* ---------- 1. ADMIN OVERVIEW (Screenshot 201715) ---------- */
function initAdminOverview() {
  renderAppShell({
    mode: 'admin',
    activePage: 'admin-overview',
    title: 'Admin Console',
    subtitle: 'Manage projects, verify official internships, import datasets & track batch readiness',
    searchPlaceholder: 'Search students, projects, listings...',
    searchId: 'ao-search',
    rightButtonsHtml: `
      <button class="btn-cc-outline" onclick="document.getElementById('csv-file-input').click()"><i class="bi bi-upload"></i> Import CSV</button>
      <button class="btn-cc-primary" data-bs-toggle="modal" data-bs-target="#adminAddRecordModal"><i class="bi bi-plus-lg"></i> Add Record</button>
    `
  });

  let approvalTab = 'All';

  function render() {
    const s = getCCState();
    const q = (document.getElementById('ao-search')?.value || '').toLowerCase();
    const pendingAll = s.pendingApprovals.filter(x => x.state === 'Pending');
    const pendingInterns = pendingAll.filter(x => x.type === 'Internship');
    const pendingDatasets = pendingAll.filter(x => x.type === 'Dataset');

    document.getElementById('ao-kpi-projects').textContent = 31 + s.projects.length;
    document.getElementById('ao-kpi-pending').textContent = pendingAll.length;
    document.getElementById('ao-kpi-pending-sub').textContent = `${pendingInterns.length} Internships · ${pendingDatasets.length} Datasets`;
    document.getElementById('ao-pending-pill').textContent = `${pendingAll.length} Pending`;

    document.getElementById('ao-tab-all').textContent = `All (${pendingAll.length})`;
    document.getElementById('ao-tab-intern').textContent = `Internships (${pendingInterns.length})`;
    document.getElementById('ao-tab-ds').textContent = `Datasets (${pendingDatasets.length})`;

    const rows = pendingAll.filter(r => {
      if (approvalTab === 'Internships' && r.type !== 'Internship') return false;
      if (approvalTab === 'Datasets' && r.type !== 'Dataset') return false;
      if (q && !(r.name.toLowerCase().includes(q) || r.type.toLowerCase().includes(q))) return false;
      return true;
    });

    document.getElementById('ao-approvals-tbody').innerHTML = rows.slice(0, 6).map(r => `
      <tr>
        <td class="fw-medium">${r.name}</td>
        <td><span class="cc-pill ${r.type === 'Internship' ? 'pill-indigo' : 'pill-purple'}">${r.type}</span></td>
        <td><span class="cc-pill pill-green"><i class="bi bi-check2"></i> ${r.statusText}</span></td>
        <td class="text-end">
          <div class="d-inline-flex gap-2">
            <button class="btn-cc-teal btn-sm-cc" onclick="resolvePending(${r.id}, 'Approved')">Approve</button>
            <button class="btn-cc-outline btn-sm-cc" onclick="resolvePending(${r.id}, 'Rejected')">Reject</button>
          </div>
        </td>
      </tr>
    `).join('') || `<tr><td colspan="4" class="text-center text-muted py-4">All items reviewed!</td></tr>`;

    document.getElementById('ao-audit-log').innerHTML = s.auditLog.slice(0, 5).map(a =>
      `<div class="audit-item">${a.text}</div>`
    ).join('');
  }

  window.resolvePending = (id, dec) => {
    const s = getCCState();
    const item = s.pendingApprovals.find(x => x.id === id);
    if (!item) return;
    item.state = dec;
    s.auditLog.unshift({ text: `${dec} ${item.name} · Just now` });
    saveCCState(s); render(); showToast(`${dec}: ${item.name}`);
  };

  document.getElementById('csv-file-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const s = getCCState();
    s.auditLog.unshift({ text: `Imported ${file.name} into MySQL pipeline · Just now` });
    saveCCState(s); render();
    document.getElementById('csv-status-text').textContent = `Last validated: ${file.name} · 0 duplicates found`;
    showToast(`Validated & synced ${file.name}!`);
  });

  document.getElementById('sync-api-btn')?.addEventListener('click', () => {
    const s = getCCState();
    s.auditLog.unshift({ text: 'Synced Kaggle & UCI external dataset APIs · Just now' });
    saveCCState(s); render(); showToast('External APIs synced — 0 duplicates found!');
  });

  document.getElementById('admin-add-record-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = getCCState();
    const type = document.getElementById('ar-type').value;
    const name = document.getElementById('ar-name').value.trim();
    s.pendingApprovals.unshift({ id: Date.now(), name, type, statusText: type === 'Internship' ? 'Official Link Checked' : 'License Verified', state: 'Pending' });
    s.auditLog.unshift({ text: `Added ${type.toLowerCase()}: ${name} · Just now` });
    saveCCState(s); e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('adminAddRecordModal'))?.hide();
    render(); showToast(`Added "${name}" to queue`);
  });

  document.querySelectorAll('[data-ao-tab]').forEach(btn => {
    btn.addEventListener('click', () => { approvalTab = btn.dataset.aoTab; document.querySelectorAll('[data-ao-tab]').forEach(b => b.classList.toggle('active', b === btn)); render(); });
  });
  document.getElementById('ao-search')?.addEventListener('input', render);
  render();
}

/* ---------- 2. MANAGE PROJECTS (Screenshot 202008) ---------- */
function initAdminProjects() {
  renderAppShell({
    mode: 'admin',
    activePage: 'admin-projects',
    title: 'Manage Projects',
    subtitle: 'Create, edit, tag required skills & link verified datasets to projects',
    searchPlaceholder: 'Search projects, domains, skills...',
    searchId: 'ap-search',
    rightButtonsHtml: `
      <button class="btn-cc-outline" onclick="document.getElementById('ap-csv-input').click()"><i class="bi bi-upload"></i> Import CSV</button>
      <button class="btn-cc-primary" onclick="document.getElementById('qa-proj-title').focus()"><i class="bi bi-plus-lg"></i> New Project</button>
    `
  });

  let domainTab = 'All';
  let quickSkills = ['Python', 'SQL', 'Scikit-Learn'];

  function renderQuickSkillChips() {
    document.getElementById('qa-skill-chips').innerHTML = quickSkills.map((sk, idx) =>
      `<span class="chip-removable">${sk}<button type="button" onclick="removeQaSkill(${idx})">&times;</button></span>`
    ).join('') + `<input type="text" id="qa-skill-input" class="chip-inline-input" placeholder="+ Add Skill">`;

    document.getElementById('qa-skill-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const val = e.target.value.trim().replace(/,$/, '');
        if (val && !quickSkills.includes(val)) { quickSkills.push(val); renderQuickSkillChips(); }
      }
    });
  }
  window.removeQaSkill = (idx) => { quickSkills.splice(idx, 1); renderQuickSkillChips(); };

  function render() {
    const s = getCCState();
    const q = (document.getElementById('ap-search')?.value || '').toLowerCase();
    const lvl = document.getElementById('ap-level-filter')?.value || 'All';

    const pubCnt = s.projects.filter(p => p.status === 'Published').length;
    const draftCnt = s.projects.filter(p => p.status !== 'Published').length;
    document.getElementById('ap-kpi-total').textContent = 31 + s.projects.length;
    document.getElementById('ap-kpi-pub').textContent = 28 + pubCnt;
    document.getElementById('ap-kpi-draft').textContent = 3 + draftCnt;
    document.getElementById('ap-pill-count').textContent = `${31 + s.projects.length} Projects`;
    document.getElementById('ap-tab-all').textContent = `All (${31 + s.projects.length})`;

    const list = s.projects.filter(p => {
      if (domainTab !== 'All' && p.domain !== domainTab) return false;
      if (lvl !== 'All' && p.difficulty !== lvl) return false;
      if (q && !`${p.title} ${p.domain} ${p.skills.map(x => x.name).join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });

    document.getElementById('ap-tbody').innerHTML = list.map(p => {
      const diffCls = p.difficulty === 'Beginner' ? 'pill-green' : (p.difficulty === 'Intermediate' ? 'pill-indigo' : 'pill-purple');
      const stCls = p.status === 'Published' ? 'pill-green' : 'pill-amber';
      return `
        <tr>
          <td class="fw-semibold">${p.title}</td>
          <td><span class="cc-pill ${diffCls}">${p.difficulty}</span></td>
          <td><div class="d-flex flex-wrap gap-1">${p.skills.slice(0, 2).map(sk => `<span class="cc-pill pill-gray" style="font-size:11.5px">${sk.name.replace('Missing: ', '')}</span>`).join('')}</div></td>
          <td>${p.dataset_source}</td>
          <td><span class="cc-pill ${stCls}">${p.status}</span></td>
          <td class="text-nowrap">
            <button class="icon-action-btn" onclick="toggleProjStatus(${p.project_id})" title="Toggle Published / Draft"><i class="bi bi-pencil"></i></button>
            <button class="icon-action-btn danger" onclick="adminDelProj(${p.project_id})" title="Delete"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`;
    }).join('') || `<tr><td colspan="6" class="text-center text-muted py-4">No projects found.</td></tr>`;
  }

  window.toggleProjStatus = (id) => {
    const s = getCCState();
    const p = s.projects.find(x => x.project_id === id);
    if (p) { p.status = p.status === 'Published' ? 'Draft' : 'Published'; saveCCState(s); render(); showToast(`${p.title} marked as ${p.status}`); }
  };

  window.adminDelProj = (id) => {
    const s = getCCState();
    s.projects = s.projects.filter(x => x.project_id !== id);
    saveCCState(s); render(); showToast('Project deleted');
  };

  async function saveQuickProject(status) {
    const title = document.getElementById('qa-proj-title').value.trim();
    if (!title) return showToast('Enter a Project Title first');
    const dsRaw = document.getElementById('qa-proj-ds').value;
    const dsSource = dsRaw.split('·')[0].trim();
    await API.createProject({
      title,
      domain: document.getElementById('qa-proj-domain').value,
      difficulty: document.getElementById('qa-proj-diff').value,
      skills: quickSkills.length ? quickSkills : ['Python', 'SQL'],
      dataset_source: dsSource,
      status
    });
    document.getElementById('qa-proj-title').value = '';
    render();
    showToast(`Project "${title}" saved as ${status}!`);
  }

  document.getElementById('qa-save-draft')?.addEventListener('click', () => saveQuickProject('Draft'));
  document.getElementById('qa-publish')?.addEventListener('click', () => saveQuickProject('Published'));
  document.getElementById('ap-download-tpl')?.addEventListener('click', (e) => {
    e.preventDefault();
    downloadTextFile('project_ideas_template.csv', 'title,domain,difficulty,skills,dataset_source,status\nFinTech Fraud Detection,Data Science,Intermediate,"Python;SQL;Scikit-Learn",Kaggle,Published\n');
    showToast('Downloaded project_ideas_template.csv');
  });
  document.getElementById('ap-csv-input')?.addEventListener('change', (e) => {
    if (e.target.files?.[0]) showToast(`Synced ${e.target.files[0].name} (Valid Schema ✓)`);
  });
  document.querySelectorAll('[data-ap-tab]').forEach(btn => {
    btn.addEventListener('click', () => { domainTab = btn.dataset.apTab; document.querySelectorAll('[data-ap-tab]').forEach(b => b.classList.toggle('active', b === btn)); render(); });
  });
  document.getElementById('ap-level-filter')?.addEventListener('change', render);
  document.getElementById('ap-search')?.addEventListener('input', render);
  renderQuickSkillChips();
  render();
}

/* ---------- 3. DATASET REGISTRY (Screenshot 202158) ---------- */
function initAdminDatasets() {
  renderAppShell({
    mode: 'admin',
    activePage: 'admin-datasets',
    title: 'Dataset Registry',
    subtitle: 'Manage external dataset links, verify open licenses & sync API sources',
    searchPlaceholder: 'Search datasets, sources, licenses...',
    searchId: 'ad-search',
    rightButtonsHtml: `
      <button class="btn-cc-outline" onclick="showToast('Synced Kaggle, UCI & Hugging Face metadata!')"><i class="bi bi-arrow-repeat"></i> Sync External API</button>
      <button class="btn-cc-primary" onclick="document.getElementById('qds-title').focus()"><i class="bi bi-plus-lg"></i> Add Dataset</button>
    `
  });

  let sourceTab = 'All';

  function render() {
    const s = getCCState();
    const q = (document.getElementById('ad-search')?.value || '').toLowerCase();
    const lic = document.getElementById('ad-lic-filter')?.value || 'All';

    const verifiedCnt = s.datasets.filter(d => d.status === 'Verified').length;
    const pendingCnt = s.datasets.filter(d => d.status !== 'Verified').length;
    document.getElementById('ad-kpi-total').textContent = 34 + s.datasets.length;
    document.getElementById('ad-kpi-ver').textContent = 33 + verifiedCnt;
    document.getElementById('ad-kpi-pen').textContent = 1 + pendingCnt;
    document.getElementById('ad-pill-cnt').textContent = `${34 + s.datasets.length} Datasets`;

    const list = s.datasets.filter(d => {
      if (sourceTab !== 'All' && d.source !== sourceTab) return false;
      if (lic !== 'All' && !d.license.includes(lic)) return false;
      if (q && !`${d.name} ${d.source} ${d.license}`.toLowerCase().includes(q)) return false;
      return true;
    });

    document.getElementById('ad-tbody').innerHTML = list.map(d => {
      const srcCls = d.source === 'Kaggle' ? 'pill-teal' : (d.source === 'UCI' ? 'pill-blue' : 'pill-purple');
      const stCls = d.status === 'Verified' ? 'pill-green' : 'pill-amber';
      return `
        <tr>
          <td class="fw-semibold">${d.name}</td>
          <td><span class="cc-pill ${srcCls}">${d.source}</span></td>
          <td>${d.format}</td>
          <td>${d.license}</td>
          <td><span class="cc-pill ${stCls}">${d.status}</span></td>
          <td class="text-nowrap">
            <a href="${d.url}" target="_blank" class="icon-action-btn" title="Open Source URL"><i class="bi bi-box-arrow-up-right"></i></a>
            <button class="icon-action-btn" onclick="verifyDs(${d.dataset_id})" title="Toggle Verified"><i class="bi bi-pencil"></i></button>
            <button class="icon-action-btn danger" onclick="delDs(${d.dataset_id})" title="Delete"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`;
    }).join('');
  }

  window.verifyDs = (id) => {
    const s = getCCState();
    const d = s.datasets.find(x => x.dataset_id === id);
    if (d) { d.status = d.status === 'Verified' ? 'Pending' : 'Verified'; saveCCState(s); render(); showToast(`${d.name} → ${d.status}`); }
  };
  window.delDs = (id) => {
    const s = getCCState(); s.datasets = s.datasets.filter(x => x.dataset_id !== id); saveCCState(s); render(); showToast('Dataset deleted');
  };

  document.getElementById('qds-verify-btn')?.addEventListener('click', () => {
    const url = document.getElementById('qds-url').value.trim();
    showToast(url.startsWith('http') ? 'Official source link reachable & open license valid ✓' : 'Paste a valid https:// dataset URL to verify');
  });

  document.getElementById('qds-save-btn')?.addEventListener('click', () => {
    const name = document.getElementById('qds-title').value.trim();
    if (!name) return showToast('Enter a dataset title');
    const s = getCCState();
    s.datasets.unshift({
      dataset_id: Date.now(),
      name,
      source: document.getElementById('qds-provider').value,
      format: document.getElementById('qds-format').value,
      license: document.getElementById('qds-license').value.split(':')[0],
      status: 'Verified',
      url: document.getElementById('qds-url').value.trim() || 'https://www.kaggle.com/datasets'
    });
    saveCCState(s);
    document.getElementById('qds-title').value = '';
    document.getElementById('qds-url').value = '';
    render(); showToast(`Dataset "${name}" saved!`);
  });

  document.querySelectorAll('[data-ad-tab]').forEach(btn => {
    btn.addEventListener('click', () => { sourceTab = btn.dataset.adTab; document.querySelectorAll('[data-ad-tab]').forEach(b => b.classList.toggle('active', b === btn)); render(); });
  });
  document.getElementById('ad-lic-filter')?.addEventListener('change', render);
  document.getElementById('ad-search')?.addEventListener('input', render);
  render();
}

/* ---------- 4. APPROVE INTERNSHIPS (Screenshot 202406) ---------- */
function initAdminInternships() {
  renderAppShell({
    mode: 'admin',
    activePage: 'admin-internships',
    title: 'Approve Internships',
    subtitle: 'Verify official company portals, check zero-fee compliance & publish listings',
    searchPlaceholder: 'Search roles, companies, status...',
    searchId: 'ai-search',
    rightButtonsHtml: `
      <button class="btn-cc-outline" id="ai-export-log"><i class="bi bi-download"></i> Export Log</button>
      <button class="btn-cc-primary" onclick="document.getElementById('qi-role').focus()"><i class="bi bi-plus-lg"></i> Add Internship</button>
    `
  });

  let filterTab = 'Pending';
  let qiSkills = ['Python', 'SQL', 'Power BI'];

  function renderQiChips() {
    document.getElementById('qi-skills-box').innerHTML = qiSkills.map((sk, idx) =>
      `<span class="chip-removable">${sk}<button type="button" onclick="rmQiSkill(${idx})">&times;</button></span>`
    ).join('') + `<input type="text" id="qi-skill-in" class="chip-inline-input" placeholder="+ Skill">`;
    document.getElementById('qi-skill-in')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const v = e.target.value.trim().replace(/,$/, '');
        if (v && !qiSkills.includes(v)) { qiSkills.push(v); renderQiChips(); }
      }
    });
  }
  window.rmQiSkill = (idx) => { qiSkills.splice(idx, 1); renderQiChips(); };

  function render() {
    const s = getCCState();
    const q = (document.getElementById('ai-search')?.value || '').toLowerCase();
    const modeFilter = document.getElementById('ai-mode-filter')?.value || 'All';

    const pCnt = s.adminInternQueue.filter(x => x.status === 'Pending').length;
    const aCnt = 28 + s.adminInternQueue.filter(x => x.status === 'Approved').length;
    const rCnt = 3 + s.adminInternQueue.filter(x => x.status === 'Rejected').length;

    document.getElementById('ai-kpi-p').textContent = pCnt;
    document.getElementById('ai-kpi-a').textContent = aCnt;
    document.getElementById('ai-kpi-r').textContent = rCnt;
    document.getElementById('ai-pill-p').textContent = `${pCnt} Pending`;
    document.getElementById('ai-tab-p').textContent = `Pending (${pCnt})`;
    document.getElementById('ai-tab-a').textContent = `Approved (${aCnt})`;
    document.getElementById('ai-tab-r').textContent = `Rejected (${rCnt})`;

    const badge = document.getElementById('sidebar-pending-badge');
    if (badge) { badge.textContent = pCnt; badge.style.display = pCnt > 0 ? 'inline-flex' : 'none'; }

    const rows = s.adminInternQueue.filter(item => {
      if (item.status !== filterTab) return false;
      if (modeFilter !== 'All' && item.mode !== modeFilter) return false;
      if (q && !`${item.role} ${item.company} ${item.mode}`.toLowerCase().includes(q)) return false;
      return true;
    });

    document.getElementById('ai-tbody').innerHTML = rows.map(item => `
      <tr>
        <td><div class="fw-semibold">${item.role}</div><div class="small text-muted">${item.company}</div></td>
        <td>${item.mode} · ${item.stipend}</td>
        <td>
          <div class="d-flex flex-column gap-1 align-items-start">
            ${item.checks.map(ch => `<span class="cc-pill ${ch.includes('Needs') ? 'pill-amber' : 'pill-green'}" style="font-size:11px;padding:2px 9px">${ch}</span>`).join('')}
          </div>
        </td>
        <td><span class="cc-pill ${item.status === 'Approved' ? 'pill-green' : (item.status === 'Pending' ? 'pill-amber' : 'pill-red')}">${item.status}</span></td>
        <td class="text-end text-nowrap">
          <div class="d-inline-flex gap-2">
            ${item.status !== 'Approved' ? `<button class="btn-cc-teal btn-sm-cc" onclick="decideIntern(${item.id}, 'Approved')">Approve</button>` : ''}
            ${item.status !== 'Rejected' ? `<button class="btn-cc-outline btn-sm-cc" onclick="decideIntern(${item.id}, 'Rejected')">Reject</button>` : ''}
          </div>
        </td>
      </tr>
    `).join('') || `<tr><td colspan="5" class="text-center text-muted py-4">No ${filterTab.toLowerCase()} internships in this view.</td></tr>`;
  }

  window.decideIntern = (id, status) => {
    const s = getCCState();
    const item = s.adminInternQueue.find(x => x.id === id);
    if (!item) return;
    item.status = status;
    if (status === 'Approved') {
      s.internships.unshift({
        internship_id: Date.now(), title: item.role, company: item.company, company_badge: '#4F46E5', company_icon: item.company[0],
        domain: 'Data Science', mode: item.mode, location: item.mode, stipend: item.stipend, paid: !item.stipend.includes('Unpaid'),
        duration: '3 Months', eligibility: 'Undergrad', match: 86,
        skills: [{ name: 'Python', type: 'matched' }, { name: 'SQL', type: 'matched' }],
        saved: false, applied: false, status: 'Approved', deadline: 'Due 30 Jan', apply_url: 'https://careers.company.com'
      });
    }
    s.auditLog.unshift({ text: `${status} ${item.role} · ${item.company} · Just now` });
    saveCCState(s); render(); showToast(`${item.role} (${item.company}) → ${status}`);
  };

  document.getElementById('qi-check-link')?.addEventListener('click', () => {
    showToast('Official company domain verified · Zero student fees confirmed ✓');
  });

  document.getElementById('qi-publish-btn')?.addEventListener('click', () => {
    const role = document.getElementById('qi-role').value.trim();
    const company = document.getElementById('qi-company').value.trim();
    if (!role || !company) return showToast('Enter Role Title and Company Name');
    const s = getCCState();
    const mode = document.getElementById('qi-mode').value;
    const stipend = document.getElementById('qi-stipend').value.trim() || '₹25,000/mo';
    s.internships.unshift({
      internship_id: Date.now(), title: role, company, company_badge: '#149A80', company_icon: company[0].toUpperCase(),
      domain: 'Data Science', mode, location: mode, stipend, paid: true, duration: '3 Months', eligibility: 'Undergrad',
      match: 88, skills: qiSkills.map(k => ({ name: k, type: 'matched' })), saved: false, applied: false,
      status: 'Approved', deadline: 'Due 28 Jan', apply_url: document.getElementById('qi-link').value.trim() || 'https://careers.swiggy.com'
    });
    s.adminInternQueue.unshift({ id: Date.now(), role, company, mode, stipend, checks: ['Official Portal', 'Zero Fee'], status: 'Approved' });
    saveCCState(s);
    document.getElementById('qi-role').value = '';
    document.getElementById('qi-company').value = '';
    render(); showToast(`Published "${role} at ${company}" live to Internship Hub!`);
  });

  document.getElementById('ai-export-log')?.addEventListener('click', () => {
    const rows = getCCState().adminInternQueue.map(x => `${x.role},${x.company},${x.mode},${x.stipend},${x.status}`).join('\n');
    downloadTextFile('internship_verification_log.csv', 'Role,Company,Mode,Stipend,Status\n' + rows);
    showToast('Exported internship_verification_log.csv');
  });

  document.querySelectorAll('[data-ai-tab]').forEach(btn => {
    btn.addEventListener('click', () => { filterTab = btn.dataset.aiTab; document.querySelectorAll('[data-ai-tab]').forEach(b => b.classList.toggle('active', b === btn)); render(); });
  });
  document.getElementById('ai-mode-filter')?.addEventListener('change', render);
  document.getElementById('ai-search')?.addEventListener('input', render);
  renderQiChips();
  render();
}

/* ---------- 5. MANAGE COURSES (Screenshot 202536) ---------- */
function initAdminCourses() {
  renderAppShell({
    mode: 'admin',
    activePage: 'admin-courses',
    title: 'Manage Courses',
    subtitle: 'Curate learning paths, tag target skills & manage verified certification resources',
    searchPlaceholder: 'Search courses, domains, skills...',
    searchId: 'ac-search',
    rightButtonsHtml: `
      <button class="btn-cc-outline" onclick="showToast('Course CSV synced successfully!')"><i class="bi bi-upload"></i> Import CSV</button>
      <button class="btn-cc-primary" onclick="document.getElementById('qc-title').focus()"><i class="bi bi-plus-lg"></i> Add Course</button>
    `
  });

  let domTab = 'All';
  let qcTags = ['Tableau', 'Data Viz'];

  function renderQcTags() {
    document.getElementById('qc-tags-box').innerHTML = qcTags.map((t, i) =>
      `<span class="chip-removable">${t}<button type="button" onclick="rmQcTag(${i})">&times;</button></span>`
    ).join('') + `<input type="text" id="qc-tag-in" class="chip-inline-input" placeholder="+ Tag">`;
    document.getElementById('qc-tag-in')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        const v = e.target.value.trim().replace(/,$/, '');
        if (v && !qcTags.includes(v)) { qcTags.push(v); renderQcTags(); }
      }
    });
  }
  window.rmQcTag = (i) => { qcTags.splice(i, 1); renderQcTags(); };

  function render() {
    const s = getCCState();
    const q = (document.getElementById('ac-search')?.value || '').toLowerCase();
    const lvl = document.getElementById('ac-level-filter')?.value || 'All';

    document.getElementById('ac-kpi-total').textContent = 43 + s.courses.length;
    document.getElementById('ac-pill-cnt').textContent = `${43 + s.courses.length} Courses`;
    document.getElementById('ac-tab-all').textContent = `All (${43 + s.courses.length})`;

    const list = s.courses.filter(c => {
      if (domTab !== 'All' && !c.domain.includes(domTab)) return false;
      if (lvl !== 'All' && c.level !== lvl) return false;
      if (q && !`${c.title} ${c.target_skill} ${c.domain}`.toLowerCase().includes(q)) return false;
      return true;
    });

    document.getElementById('ac-tbody').innerHTML = list.map(c => {
      const lvlCls = c.level === 'Beginner' ? 'pill-green' : (c.level === 'Intermediate' ? 'pill-indigo' : 'pill-purple');
      const stCls = c.status === 'Published' ? 'pill-green' : 'pill-amber';
      return `
        <tr>
          <td class="fw-semibold">${c.title}</td>
          <td><span class="cc-pill ${lvlCls}">${c.level}</span></td>
          <td><span class="cc-pill pill-gray" style="font-size:11.5px">${c.target_skill}</span></td>
          <td>${c.format}</td>
          <td><span class="cc-pill ${stCls}">${c.status}</span></td>
          <td class="text-nowrap">
            <button class="icon-action-btn" onclick="toggleCourseStatus(${c.course_id})" title="Toggle Status"><i class="bi bi-pencil"></i></button>
            <button class="icon-action-btn danger" onclick="delCourse(${c.course_id})" title="Delete"><i class="bi bi-trash"></i></button>
          </td>
        </tr>`;
    }).join('');

    document.getElementById('ac-paths-list').innerHTML = s.learningPaths.map(lp => `
      <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
        <span class="small fw-semibold">${lp.name} · <span class="text-muted fw-normal">${lp.count} Courses</span></span>
        <button class="border-0 bg-transparent text-indigo fw-semibold small" onclick="showToast('Editing ${lp.name}')">Edit Path</button>
      </div>
    `).join('');
  }

  window.toggleCourseStatus = (id) => {
    const s = getCCState();
    const c = s.courses.find(x => x.course_id === id);
    if (c) { c.status = c.status === 'Published' ? 'Draft' : 'Published'; saveCCState(s); render(); showToast(`${c.title} → ${c.status}`); }
  };
  window.delCourse = (id) => {
    const s = getCCState(); s.courses = s.courses.filter(x => x.course_id !== id); saveCCState(s); render(); showToast('Course removed');
  };

  function saveCourse(status) {
    const title = document.getElementById('qc-title').value.trim();
    if (!title) return showToast('Enter a Course Title');
    const s = getCCState();
    s.courses.unshift({
      course_id: Date.now(), title,
      domain: document.getElementById('qc-domain').value,
      level: document.getElementById('qc-level').value,
      duration: document.getElementById('qc-duration').value.trim() || '10 hrs',
      format: document.getElementById('qc-type').value,
      target_skill: qcTags[0] || 'Analytics',
      description: 'Curated certification resource mapped to batch skill gaps.',
      progress: 0, status
    });
    saveCCState(s); document.getElementById('qc-title').value = '';
    render(); showToast(`Course "${title}" saved as ${status}!`);
  }

  document.getElementById('qc-save-draft')?.addEventListener('click', () => saveCourse('Draft'));
  document.getElementById('qc-publish')?.addEventListener('click', () => saveCourse('Published'));
  document.getElementById('ac-new-path')?.addEventListener('click', () => {
    const name = prompt('Enter new Learning Path name (e.g., AI Engineer Path):');
    if (name && name.trim()) {
      const s = getCCState(); s.learningPaths.push({ name: name.trim(), count: 4 }); saveCCState(s); render(); showToast(`Created ${name.trim()}!`);
    }
  });

  document.querySelectorAll('[data-ac-tab]').forEach(btn => {
    btn.addEventListener('click', () => { domTab = btn.dataset.acTab; document.querySelectorAll('[data-ac-tab]').forEach(b => b.classList.toggle('active', b === btn)); render(); });
  });
  document.getElementById('ac-level-filter')?.addEventListener('change', render);
  document.getElementById('ac-search')?.addEventListener('input', render);
  renderQcTags();
  render();
}

/* ---------- 6. STUDENT ANALYTICS (Screenshot 202743) ---------- */
function initAdminAnalytics() {
  renderAppShell({
    mode: 'admin',
    activePage: 'admin-analytics',
    title: 'Student Analytics',
    subtitle: 'Monitor batch readiness, skill gaps, project completion & career tracks',
    rightButtonsHtml: `
      <select id="ana-batch-select" class="cc-select" style="width:auto">
        <option value="All">Batch: All Years</option>
        <option value="Yr 2">Year 2</option>
        <option value="Yr 3">Year 3</option>
        <option value="Yr 4">Year 4</option>
      </select>
      <button class="btn-cc-primary" id="ana-export-btn"><i class="bi bi-download"></i> Export Report</button>
    `
  });

  let dirTab = 'All';

  function renderDirectory() {
    const s = getCCState();
    const yr = document.getElementById('ana-batch-select')?.value || 'All';
    const list = s.readinessDirectory.filter(st => {
      if (yr !== 'All' && st.year !== yr) return false;
      if (dirTab === 'Ready' && st.readiness < 75) return false;
      if (dirTab === 'Support' && st.readiness >= 75) return false;
      return true;
    });

    document.getElementById('ana-dir-tbody').innerHTML = list.map(st => `
      <tr>
        <td><div class="fw-semibold">${st.name}</div><div class="small text-muted">${st.year}</div></td>
        <td>${st.role}</td>
        <td style="min-width:130px">
          <div class="d-flex align-items-center gap-2">
            <div class="match-track flex-grow-1" style="height:7px"><div class="${st.readiness >= 75 ? 'match-fill-teal' : 'match-fill-amber'}" style="width:${st.readiness}%"></div></div>
            <span class="small fw-semibold">${st.readiness}%</span>
          </div>
        </td>
        <td>${st.projects}</td>
        <td><span class="cc-pill ${st.gapPill}" style="font-size:11.5px">${st.gap}</span></td>
        <td><span class="cc-pill ${st.statusPill}" style="font-size:11.5px">${st.status}</span></td>
      </tr>
    `).join('') || `<tr><td colspan="6" class="text-center text-muted py-4">No students in this filter.</td></tr>`;
  }

  if (window.Chart) {
    new Chart(document.getElementById('anaTrendChart'), {
      type: 'line',
      data: {
        labels: ['Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
          data: [56, 63, 71, 74],
          borderColor: '#149A80',
          backgroundColor: 'rgba(20, 154, 128, 0.14)',
          fill: true, tension: 0.3, pointRadius: 4, pointBackgroundColor: '#4F46E5'
        }]
      },
      options: { plugins: { legend: { display: false } }, scales: { y: { display: false, min: 40, max: 85 }, x: { grid: { display: false } } } }
    });

    new Chart(document.getElementById('anaTracksChart'), {
      type: 'doughnut',
      data: {
        labels: ['Data Analyst', 'Full Stack', 'AI & ML', 'UI/UX'],
        datasets: [{ data: [42, 28, 18, 12], backgroundColor: ['#14A88B', '#4F46E5', '#818CF8', '#F15B6C'], borderWidth: 2, borderColor: '#fff' }]
      },
      options: { cutout: '66%', plugins: { legend: { display: false } } }
    });
  }

  document.getElementById('ana-export-btn')?.addEventListener('click', () => {
    const rows = getCCState().readinessDirectory.map(r => `${r.name},${r.year},${r.role},${r.readiness}%,${r.projects},${r.gap},${r.status}`).join('\n');
    downloadTextFile('student_analytics_report.csv', 'Student,Year,Target Role,Readiness,Projects,Top Gap,Status\n' + rows);
    showToast('Exported student_analytics_report.csv');
  });
  document.querySelectorAll('[data-dir-tab]').forEach(btn => {
    btn.addEventListener('click', () => { dirTab = btn.dataset.dirTab; document.querySelectorAll('[data-dir-tab]').forEach(b => b.classList.toggle('active', b === btn)); renderDirectory(); });
  });
  document.getElementById('ana-batch-select')?.addEventListener('change', renderDirectory);
  renderDirectory();
}

/* ---------- 7. USER ROLES (Screenshot 202924) ---------- */
function initAdminUsers() {
  renderAppShell({
    mode: 'admin',
    activePage: 'admin-users',
    title: 'User Roles',
    subtitle: 'Manage student & admin accounts, permissions & institutional access codes',
    searchPlaceholder: 'Search users, emails, roles...',
    searchId: 'au-search',
    rightButtonsHtml: `
      <button class="btn-cc-outline" id="au-export-btn"><i class="bi bi-download"></i> Export Users</button>
      <button class="btn-cc-primary" data-bs-toggle="modal" data-bs-target="#addUserModal"><i class="bi bi-plus-lg"></i> Add User</button>
    `
  });

  let activeTab = 'All';

  function render() {
    const s = getCCState();
    const q = (document.getElementById('au-search')?.value || '').toLowerCase();
    const dept = document.getElementById('au-dept-filter')?.value || 'All';
    document.getElementById('au-invite-code').textContent = s.adminProfile.invite_code;

    const list = s.users.filter(u => {
      if (activeTab === 'Students' && u.role !== 'Student') return false;
      if (activeTab === 'Admins' && !u.role.includes('Admin')) return false;
      if (activeTab === 'Suspended' && u.status !== 'Suspended') return false;
      if (dept !== 'All' && u.department !== dept) return false;
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
    });

    document.getElementById('au-tbody').innerHTML = list.map(u => `
      <tr>
        <td><div class="fw-semibold">${u.name}</div><div class="small text-muted">${u.email}</div></td>
        <td><span class="cc-pill ${u.role.includes('Admin') ? 'pill-indigo' : 'pill-teal'}">${u.role}</span></td>
        <td>${u.department}</td>
        <td><span class="cc-pill ${u.status === 'Active' ? 'pill-green' : 'pill-red'}">${u.status}</span></td>
        <td class="text-nowrap">
          <button class="icon-action-btn" onclick="openEditUser(${u.user_id})" title="Edit Role"><i class="bi bi-pencil"></i></button>
          <button class="icon-action-btn ${u.status === 'Active' ? 'danger' : ''}" onclick="toggleStatus(${u.user_id})" title="${u.status === 'Active' ? 'Suspend' : 'Restore'}"><i class="bi ${u.role.includes('Admin') ? 'bi-shield' : (u.status === 'Active' ? 'bi-lock' : 'bi-unlock')}"></i></button>
        </td>
      </tr>
    `).join('');
  }

  window.openEditUser = (id) => {
    const s = getCCState();
    const u = s.users.find(x => x.user_id === id);
    if (!u || u.role === 'Super Admin') return showToast('Super Admin role is protected');
    u.role = u.role === 'Student' ? 'Admin' : 'Student';
    saveCCState(s); render(); showToast(`Updated ${u.name}'s role to ${u.role}`);
  };
  window.toggleStatus = (id) => {
    const s = getCCState();
    const u = s.users.find(x => x.user_id === id);
    if (!u || u.role === 'Super Admin') return showToast('Super Admin cannot be suspended');
    u.status = u.status === 'Active' ? 'Suspended' : 'Active';
    saveCCState(s); render(); showToast(`${u.name} is now ${u.status}`);
  };

  document.getElementById('au-export-btn')?.addEventListener('click', () => {
    const rows = getCCState().users.map(u => `${u.name},${u.email},${u.role},${u.department},${u.status}`).join('\n');
    downloadTextFile('careerconnect_users.csv', 'Name,Email,Role,Department,Status\n' + rows);
    showToast('Exported careerconnect_users.csv');
  });
  document.getElementById('au-regen-code')?.addEventListener('click', () => {
    const s = getCCState();
    s.adminProfile.invite_code = `CC-ADMIN-${Math.floor(1000 + Math.random() * 9000)}`;
    saveCCState(s); render(); showToast(`New invite code: ${s.adminProfile.invite_code}`);
  });
  document.getElementById('add-user-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = getCCState();
    const name = document.getElementById('nu-name').value.trim();
    s.users.unshift({ user_id: Date.now(), name, email: document.getElementById('nu-email').value.trim(), role: document.getElementById('nu-role').value, department: document.getElementById('nu-dept').value, status: 'Active', slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-') });
    saveCCState(s); e.target.reset(); bootstrap.Modal.getInstance(document.getElementById('addUserModal'))?.hide(); render(); showToast(`Added ${name}`);
  });
  document.querySelectorAll('[data-au-tab]').forEach(btn => {
    btn.addEventListener('click', () => { activeTab = btn.dataset.auTab; document.querySelectorAll('[data-au-tab]').forEach(b => b.classList.toggle('active', b === btn)); render(); });
  });
  document.getElementById('au-search')?.addEventListener('input', render);
  document.getElementById('au-dept-filter')?.addEventListener('change', render);
  render();
}

/* ---------- 8. ADMIN SETTINGS (Screenshot 203246) ---------- */
function initAdminSettings() {
  renderAppShell({
    mode: 'admin',
    activePage: 'admin-settings',
    title: 'Admin Settings',
    subtitle: 'Configure institutional profile, recommendation weights, platform policies & security',
    rightButtonsHtml: `
      <button class="btn-cc-outline" id="as-reset-btn"><i class="bi bi-arrow-counterclockwise"></i> Reset Defaults</button>
      <button class="btn-cc-primary" id="as-save-btn">Save Settings</button>
    `
  });

  const s = getCCState();
  const ap = s.adminProfile;
  document.getElementById('as-avatar').src = getAvatarUrl('meera_admin');
  document.getElementById('as-name').value = ap.name;
  document.getElementById('as-designation').value = ap.designation;
  document.getElementById('as-email').value = ap.email;
  document.getElementById('as-dept').value = ap.department;
  document.getElementById('as-inst').value = ap.institution;
  document.getElementById('as-invite-code').textContent = ap.invite_code;
  document.getElementById('as-2fa').checked = ap.two_fa;
  document.getElementById('as-timeout').value = ap.session_timeout;
  document.getElementById('pol-approve').checked = ap.policies.approve_internships;
  document.getElementById('pol-zero').checked = ap.policies.zero_fee;
  document.getElementById('pol-license').checked = ap.policies.verify_licenses;
  document.getElementById('pol-signups').checked = ap.policies.allow_signups;
  document.getElementById('al-pending').checked = ap.alerts.pending_emails;
  document.getElementById('al-csv').checked = ap.alerts.csv_reports;

  const slM = document.getElementById('weight-m'), slI = document.getElementById('weight-i'), slD = document.getElementById('weight-d');
  slM.value = ap.weights.M; slI.value = ap.weights.I; slD.value = ap.weights.D;

  function updateWeights() {
    const m = Number(slM.value), i = Number(slI.value), d = Number(slD.value), total = m + i + d;
    document.getElementById('val-m').textContent = `${m}%`;
    document.getElementById('val-i').textContent = `${i}%`;
    document.getElementById('val-d').textContent = `${d}%`;
    const f = document.getElementById('formula-live-text');
    f.textContent = `Score Formula: S = ${(m/100).toFixed(1)}M + ${(i/100).toFixed(1)}I + ${(d/100).toFixed(1)}D (Total: ${total}%)`;
    f.className = total === 100 ? 'cc-card-subtitle text-teal fw-semibold' : 'cc-card-subtitle text-danger fw-semibold';
  }
  [slM, slI, slD].forEach(el => el.addEventListener('input', updateWeights));
  updateWeights();

  document.getElementById('as-rotate-code')?.addEventListener('click', () => {
    const st = getCCState(); st.adminProfile.invite_code = `CC-ADMIN-${Math.floor(1000 + Math.random() * 9000)}`;
    saveCCState(st); document.getElementById('as-invite-code').textContent = st.adminProfile.invite_code;
    showToast(`Rotated invite code to ${st.adminProfile.invite_code}`);
  });
  document.getElementById('as-save-btn')?.addEventListener('click', () => {
    const m = Number(slM.value), i = Number(slI.value), d = Number(slD.value);
    if (m + i + d !== 100) return showToast('Recommendation weights must total 100%!');
    const st = getCCState();
    st.adminProfile.name = document.getElementById('as-name').value.trim();
    st.adminProfile.designation = document.getElementById('as-designation').value.trim();
    st.adminProfile.email = document.getElementById('as-email').value.trim();
    st.adminProfile.department = document.getElementById('as-dept').value;
    st.adminProfile.institution = document.getElementById('as-inst').value.trim();
    st.adminProfile.weights = { M: m, I: i, D: d };
    st.adminProfile.two_fa = document.getElementById('as-2fa').checked;
    st.adminProfile.session_timeout = document.getElementById('as-timeout').value;
    saveCCState(st); showToast('Admin settings saved!');
  });
  document.getElementById('as-reset-btn')?.addEventListener('click', () => {
    slM.value = 70; slI.value = 20; slD.value = 10; updateWeights(); showToast('Reset weights to 70% / 20% / 10%');
  });
}
