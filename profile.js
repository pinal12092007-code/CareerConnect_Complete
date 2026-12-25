/* =========================================================
   CareerConnect — LinkedIn-Style Settings & Public Profiles
   ========================================================= */

function initStudentSettings() {
  renderAppShell({
    mode: 'student',
    activePage: 'settings',
    title: 'Settings',
    subtitle: 'Manage your profile, LinkedIn-style career visibility, notifications & security',
    rightButtonsHtml: `
      <a href="dashboard.html" class="btn-cc-outline">Cancel</a>
      <button class="btn-cc-primary" id="ss-save-btn">Save Changes</button>
    `
  });

  const s = getCCState();
  const u = s.currentUser;
  document.getElementById('ss-avatar').src = getAvatarUrl(u.avatarKey);
  document.getElementById('ss-name').value = u.name;
  document.getElementById('ss-email').value = u.email;
  document.getElementById('ss-dept').value = u.department;
  document.getElementById('ss-year').value = u.year;
  document.getElementById('ss-role').value = u.target_role;
  document.getElementById('ss-headline').value = u.headline;
  document.getElementById('ss-location').value = u.location;
  document.getElementById('ss-bio').value = u.bio;

  document.getElementById('n-proj').checked = u.notifications_pref.project_matches;
  document.getElementById('n-team').checked = u.notifications_pref.team_invites;
  document.getElementById('n-intern').checked = u.notifications_pref.internship_deadlines;
  document.getElementById('n-digest').checked = u.notifications_pref.weekly_digest;
  document.getElementById('n-posts').checked = u.notifications_pref.post_interactions;
  document.getElementById('n-msgs').checked = u.notifications_pref.direct_messages;

  document.getElementById('p-recruiter').checked = u.privacy.public_recruiter_link;
  document.getElementById('p-teams').checked = u.privacy.open_to_teams;
  document.getElementById('p-otw').checked = u.open_to_work;
  document.getElementById('p-msg-who').value = u.privacy.who_can_message || 'Everyone';
  document.getElementById('p-login-otp').checked = u.privacy.require_login_otp !== false;

  function renderConnections() {
    const cu = getCCState().currentUser;
    document.getElementById('gh-status').innerHTML = cu.github_connected
      ? `Connected: ${cu.github_handle} <span class="cc-pill pill-green ms-1" style="font-size:11px"><i class="bi bi-check2"></i> Verified</span>`
      : 'Not connected';
    document.getElementById('gh-btn').textContent = cu.github_connected ? 'Disconnect' : 'Connect';
    document.getElementById('li-status').innerHTML = cu.linkedin_connected
      ? `Connected: ${cu.linkedin_handle} <span class="cc-pill pill-green ms-1" style="font-size:11px"><i class="bi bi-check2"></i> Verified</span>`
      : 'Not connected';
    document.getElementById('li-btn').textContent = cu.linkedin_connected ? 'Disconnect' : 'Connect';
  }
  renderConnections();

  // Real profile photo upload saved to localStorage
  document.getElementById('ss-photo-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const st = getCCState();
      st.currentUser.custom_avatar = reader.result;
      saveCCState(st);
      document.getElementById('ss-avatar').src = reader.result;
      showToast('Profile photo updated across all pages!');
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('gh-btn')?.addEventListener('click', () => {
    const st = getCCState(); st.currentUser.github_connected = !st.currentUser.github_connected; saveCCState(st); renderConnections(); showToast('GitHub connection updated');
  });
  document.getElementById('li-btn')?.addEventListener('click', () => {
    const st = getCCState(); st.currentUser.linkedin_connected = !st.currentUser.linkedin_connected; saveCCState(st); renderConnections(); showToast('LinkedIn connection updated');
  });

  document.getElementById('ss-pwd-btn')?.addEventListener('click', () => {
    const cur = document.getElementById('ss-cur-pwd').value;
    const nw = document.getElementById('ss-new-pwd').value;
    if (nw.length < 6) return showToast('New password must be at least 6 characters.');
    const st = getCCState();
    const acc = st.accounts.find(a => a.email.toLowerCase() === st.currentUser.email.toLowerCase());
    if (acc && cur && cur !== acc.password && cur !== '••••••••••••') return showToast('Current password does not match.');
    if (acc) acc.password = nw;
    saveCCState(st);
    document.getElementById('ss-new-pwd').value = '';
    showToast('Password updated securely!');
  });

  document.getElementById('ss-save-btn')?.addEventListener('click', () => {
    const st = getCCState();
    st.currentUser.name = document.getElementById('ss-name').value.trim() || 'Pinal Patel';
    st.currentUser.first_name = st.currentUser.name.split(' ')[0];
    st.currentUser.department = document.getElementById('ss-dept').value;
    st.currentUser.year = document.getElementById('ss-year').value;
    st.currentUser.target_role = document.getElementById('ss-role').value;
    st.currentUser.headline = document.getElementById('ss-headline').value.trim();
    st.currentUser.location = document.getElementById('ss-location').value.trim();
    st.currentUser.bio = document.getElementById('ss-bio').value.trim();
    st.currentUser.open_to_work = document.getElementById('p-otw').checked;
    st.currentUser.notifications_pref = {
      project_matches: document.getElementById('n-proj').checked,
      team_invites: document.getElementById('n-team').checked,
      internship_deadlines: document.getElementById('n-intern').checked,
      weekly_digest: document.getElementById('n-digest').checked,
      post_interactions: document.getElementById('n-posts').checked,
      direct_messages: document.getElementById('n-msgs').checked
    };
    st.currentUser.privacy = {
      ...st.currentUser.privacy,
      public_recruiter_link: document.getElementById('p-recruiter').checked,
      open_to_teams: document.getElementById('p-teams').checked,
      who_can_message: document.getElementById('p-msg-who').value,
      require_login_otp: document.getElementById('p-login-otp').checked
    };
    // Keep public profile in sync
    if (st.publicProfiles['pinal-patel']) {
      st.publicProfiles['pinal-patel'].name = st.currentUser.name;
      st.publicProfiles['pinal-patel'].bio = st.currentUser.bio;
      st.publicProfiles['pinal-patel'].location = st.currentUser.location;
    }
    saveCCState(st);
    showToast('All profile & LinkedIn visibility settings saved!');
  });
}

function initPublicStudentProfile() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('u') || 'sneha-rao';
  const s = getCCState();
  const data = s.publicProfiles[slug] || s.publicProfiles['sneha-rao'];

  document.getElementById('pub-logo').innerHTML = CC_LOGO_SVG;
  document.getElementById('ps-avatar').src = getAvatarUrl(data.avatarKey);
  document.getElementById('ps-name').textContent = data.name;
  document.getElementById('ps-subtitle').textContent = data.subtitle;
  document.getElementById('ps-location').textContent = data.location || 'Mumbai, India';
  document.getElementById('ps-bio').textContent = data.bio;
  document.getElementById('ps-url').textContent = data.url_slug;
  document.getElementById('ps-proj-heading').textContent = `Public Completed Projects (${data.projects.length})`;
  document.getElementById('ps-msg-btn').href = `messages.html?to=${slug}`;

  document.getElementById('ps-projects').innerHTML = data.projects.map(p => `
    <div class="col-md-6">
      <div class="border rounded-3 p-3 h-100 d-flex flex-column justify-content-between bg-white">
        <div>
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <div class="fw-bold">${p.title}</div>
            <span class="cc-pill pill-green">Completed</span>
          </div>
          <span class="cc-pill pill-blue mb-2">${p.role}</span>
          <p class="small text-secondary mb-2">${p.description}</p>
          <div class="d-flex flex-wrap gap-1 mb-2">${p.skills.map(sk => `<span class="cc-pill pill-gray" style="font-size:11.5px">${sk}</span>`).join('')}</div>
        </div>
        <div class="pt-2 border-top d-flex justify-content-between align-items-center mt-2">
          <span class="small fw-semibold">${p.rating} <span class="text-warning">★</span> Peer Review</span>
          <a href="https://github.com" target="_blank" class="small fw-semibold text-indigo">View Case Study →</a>
        </div>
      </div>
    </div>
  `).join('');

  document.getElementById('ps-skills').innerHTML = data.skills.map(sk =>
    `<button class="cc-pill pill-green" style="cursor:pointer" onclick="showToast('Endorsed ${data.name} for ${sk}!')" title="Endorse skill"><i class="bi bi-check2"></i> ${sk}</button>`
  ).join('');

  document.getElementById('ps-certs').innerHTML = data.certifications.map(c => `
    <div class="border rounded-3 p-3 mb-2 d-flex justify-content-between align-items-center bg-white">
      <div><div class="fw-semibold small">${c.title}</div><div class="text-muted" style="font-size:12px">${c.date}</div></div>
      <span class="cc-pill pill-green" style="font-size:11.5px"><i class="bi bi-check2"></i> Verified</span>
    </div>
  `).join('');

  document.getElementById('ps-milestones').innerHTML = data.milestones.map(m =>
    `<div class="small py-1 fw-medium"><i class="bi bi-award-fill text-amber me-2"></i>${m}</div>`
  ).join('');
}

function initPublicFacultyProfile() {
  const ap = getCCState().adminProfile;
  document.getElementById('pub-logo').innerHTML = CC_LOGO_SVG;
  document.getElementById('pf-fac-avatar').src = getAvatarUrl('meera_admin');
  document.getElementById('pf-fac-name').textContent = ap.name;
  document.getElementById('pf-fac-role').textContent = `${ap.designation} · Department of ${ap.department}`;
  document.getElementById('pf-fac-inst').textContent = ap.institution;
  document.getElementById('pf-fac-bio').textContent = ap.bio;
  document.getElementById('pf-fac-hours').textContent = ap.office_hours;
  document.getElementById('pf-fac-room').textContent = ap.office_location;
}
