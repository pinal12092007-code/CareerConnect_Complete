/* =========================================================
   CareerConnect — Centralized Auth & REST API Helper
   Supports real local account validation + Email OTP flow,
   and 1-line switch (USE_MOCK: false) for Student 2's Express API
   ========================================================= */

const CC_CONFIG = {
  API_BASE: 'http://localhost:3000/api',
  USE_MOCK: true
};

const API = {
  getToken() { return localStorage.getItem('cc_token') || ''; },
  setSession(token, role, email) {
    localStorage.setItem('cc_token', token);
    localStorage.setItem('cc_role', role);
    localStorage.setItem('cc_email', email);
    localStorage.removeItem('cc_signed_out');
  },
  clearSession() {
    localStorage.removeItem('cc_token');
    localStorage.removeItem('cc_role');
    localStorage.removeItem('cc_email');
    localStorage.setItem('cc_signed_out', '1');
  },
  isSignedOut() {
    return localStorage.getItem('cc_signed_out') === '1' && !this.getToken();
  },

  async request(endpoint, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = this.getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${CC_CONFIG.API_BASE}${endpoint}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  },

  async validateLogin(email, password, role) {
    if (!CC_CONFIG.USE_MOCK) {
      return this.request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, role }) });
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid college email address.');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    const state = getCCState();
    const acc = state.accounts.find(a => a.email.toLowerCase() === cleanEmail);
    if (!acc) {
      throw new Error('No account found with this email. Please click "Create Account" first.');
    }
    if (acc.role !== role) {
      throw new Error(`This email is registered as a ${acc.role.toUpperCase()} account. Switch the top toggle to ${acc.role === 'admin' ? 'Admin' : 'Student'}.`);
    }
    if (acc.password !== password) {
      throw new Error('Incorrect password. Please try again or click "Forgot password?".');
    }
    return {
      account: acc,
      needs_verification: !acc.email_verified || state.currentUser.privacy.require_login_otp
    };
  },

  completeLogin(acc) {
    const state = getCCState();
    const found = state.accounts.find(a => a.email.toLowerCase() === acc.email.toLowerCase());
    if (found) found.email_verified = true;
    if (acc.role === 'student') {
      state.currentUser.name = acc.name;
      state.currentUser.first_name = acc.name.split(' ')[0];
      state.currentUser.email = acc.email;
      state.currentUser.email_verified = true;
    }
    saveCCState(state);
    this.setSession(`cc-jwt-${acc.role}-${Date.now()}`, acc.role, acc.email);
  },

  async startRegister(payload) {
    if (!CC_CONFIG.USE_MOCK) {
      return this.request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    }
    const cleanEmail = payload.email.trim().toLowerCase();
    if (!payload.name || payload.name.length < 2) throw new Error('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Please enter a valid college email address.');
    if (payload.password.length < 6) throw new Error('Password must be at least 6 characters.');

    const state = getCCState();
    if (payload.role === 'admin' && payload.invite_code !== state.adminProfile.invite_code) {
      throw new Error(`Invalid Admin Invite Code. Use ${state.adminProfile.invite_code}`);
    }
    if (state.accounts.some(a => a.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists. Please Sign In instead.');
    }
    return { ok: true, pendingAccount: { ...payload, email: cleanEmail, email_verified: false } };
  },

  finalizeRegister(acc) {
    const state = getCCState();
    acc.email_verified = true;
    state.accounts.push(acc);
    if (acc.role === 'student') {
      state.currentUser.name = acc.name;
      state.currentUser.first_name = acc.name.split(' ')[0];
      state.currentUser.email = acc.email;
      state.currentUser.department = acc.department || 'B.Sc. Data Science';
      state.currentUser.year = acc.year || '2nd Year';
      state.currentUser.target_role = acc.target_role || 'Data Analyst';
      state.currentUser.email_verified = true;
    } else {
      state.adminProfile.name = acc.name;
      state.adminProfile.email = acc.email;
      state.adminProfile.designation = acc.designation || 'Placement Coordinator';
      state.adminProfile.department = acc.department || 'IT & Data Science';
    }
    state.users.unshift({
      user_id: Date.now(),
      name: acc.name,
      email: acc.email,
      role: acc.role === 'admin' ? 'Admin' : 'Student',
      department: acc.department || 'B.Sc. Data Science',
      status: 'Active',
      slug: acc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    });
    saveCCState(state);
    this.setSession(`cc-jwt-${acc.role}-${Date.now()}`, acc.role, acc.email);
  },

  async createProject(payload) {
    if (!CC_CONFIG.USE_MOCK) return this.request('/projects', { method: 'POST', body: JSON.stringify(payload) });
    const state = getCCState();
    const newProj = {
      project_id: Date.now(),
      title: payload.title,
      domain: payload.domain,
      difficulty: payload.difficulty,
      match_override: 84,
      match_label: 'High Match',
      duration: payload.duration || '2 Weeks',
      team_size: payload.team_size || '1-2',
      description: payload.description || 'Real-world practical capstone project.',
      skills: payload.skills.map(s => ({ name: s, type: 'matched' })),
      dataset_source: payload.dataset_source || 'Kaggle',
      dataset_btn: `${payload.dataset_source || 'Kaggle'} Dataset`,
      dataset_primary: (payload.dataset_source || 'Kaggle') === 'Kaggle',
      dataset_url: payload.dataset_url || 'https://www.kaggle.com/datasets',
      upvotes: 1,
      upvoted: true,
      status: payload.status || 'Published'
    };
    state.projects.unshift(newProj);
    state.currentUser.projects_active += 1;
    saveCCState(state);
    return newProj;
  }
};
