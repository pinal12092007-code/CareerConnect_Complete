/* =========================================================
   CareerConnect — Real Login, Signup, Email Verification OTP
   & Forgot Password Flow (Exact Student & Admin Screens)
   ========================================================= */

let activeOtpCode = '';
let pendingAuthAction = null; // { mode: 'login'|'register'|'reset', account }

function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPwd = input.type === 'password';
  input.type = isPwd ? 'text' : 'password';
  btn.innerHTML = `<i class="bi ${isPwd ? 'bi-eye-slash' : 'bi-eye'}"></i>`;
}

function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function openEmailVerificationModal(email, mode, accountObj) {
  activeOtpCode = generateOTP();
  pendingAuthAction = { mode, account: accountObj };

  document.getElementById('otp-target-email').textContent = email;
  document.getElementById('otp-inbox-code').textContent = activeOtpCode;
  document.getElementById('otp-error').classList.add('d-none');

  const boxes = document.querySelectorAll('.otp-box');
  boxes.forEach(b => { b.value = ''; });
  setTimeout(() => boxes[0]?.focus(), 250);

  const modalEl = document.getElementById('emailVerifyModal');
  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

function setupOtpInputs() {
  const boxes = Array.from(document.querySelectorAll('.otp-box'));
  boxes.forEach((box, idx) => {
    box.addEventListener('input', (e) => {
      box.value = box.value.replace(/[^0-9]/g, '').slice(0, 1);
      if (box.value && idx < boxes.length - 1) boxes[idx + 1].focus();
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !box.value && idx > 0) boxes[idx - 1].focus();
    });
    box.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData.getData('text') || '').replace(/[^0-9]/g, '').slice(0, 6);
      pasted.split('').forEach((ch, i) => { if (boxes[i]) boxes[i].value = ch; });
      boxes[Math.min(pasted.length, 5)]?.focus();
    });
  });

  document.getElementById('otp-autofill-btn')?.addEventListener('click', () => {
    activeOtpCode.split('').forEach((ch, i) => { if (boxes[i]) boxes[i].value = ch; });
  });

  document.getElementById('otp-resend-btn')?.addEventListener('click', () => {
    activeOtpCode = generateOTP();
    document.getElementById('otp-inbox-code').textContent = activeOtpCode;
    showToast(`New verification code sent: ${activeOtpCode}`);
  });

  document.getElementById('otp-verify-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = boxes.map(b => b.value).join('');
    const errEl = document.getElementById('otp-error');
    if (entered.length < 6 || entered !== activeOtpCode) {
      errEl.textContent = 'Invalid 6-digit verification code. Check the simulated inbox above and try again.';
      errEl.classList.remove('d-none');
      return;
    }
    errEl.classList.add('d-none');
    bootstrap.Modal.getInstance(document.getElementById('emailVerifyModal'))?.hide();

    if (pendingAuthAction?.mode === 'login') {
      API.completeLogin(pendingAuthAction.account);
      showToast('Email verified! Signing you in...');
      setTimeout(() => {
        window.location.href = pendingAuthAction.account.role === 'admin' ? 'admin-overview.html' : 'dashboard.html';
      }, 600);
    } else if (pendingAuthAction?.mode === 'register') {
      API.finalizeRegister(pendingAuthAction.account);
      showToast('Email verified & account created!');
      setTimeout(() => {
        window.location.href = pendingAuthAction.account.role === 'admin' ? 'admin-overview.html' : 'dashboard.html';
      }, 600);
    }
  });
}

function initLoginPage() {
  document.getElementById('auth-logo').innerHTML = CC_LOGO_SVG;
  setupOtpInputs();

  let selectedRole = 'student';
  const roleBtns = document.querySelectorAll('[data-role]');
  const emailInput = document.getElementById('login-email');
  const pwdInput = document.getElementById('login-password');
  const form = document.getElementById('login-form');
  const alertBox = document.getElementById('auth-alert');
  const hintBox = document.getElementById('demo-cred-hint');

  function updateHint() {
    if (!hintBox) return;
    hintBox.innerHTML = selectedRole === 'admin'
      ? `Demo Admin: <code>meera.kulkarni@college.edu</code> · Password: <code>admin123</code>`
      : `Demo Student: <code>pinal.patel@college.edu</code> · Password: <code>password123</code>`;
  }
  updateHint();

  roleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      selectedRole = btn.dataset.role;
      roleBtns.forEach(b => b.classList.toggle('active', b === btn));
      emailInput.placeholder = selectedRole === 'admin' ? 'meera.kulkarni@college.edu' : 'pinal.patel@college.edu';
      if (emailInput.value === 'pinal.patel@college.edu' || emailInput.value === 'meera.kulkarni@college.edu') {
        emailInput.value = selectedRole === 'admin' ? 'meera.kulkarni@college.edu' : 'pinal.patel@college.edu';
        pwdInput.value = selectedRole === 'admin' ? 'admin123' : 'password123';
      }
      alertBox.classList.add('d-none');
      updateHint();
    });
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.classList.add('d-none');
    try {
      const res = await API.validateLogin(emailInput.value.trim(), pwdInput.value, selectedRole);
      if (res.needs_verification) {
        openEmailVerificationModal(res.account.email, 'login', res.account);
      } else {
        API.completeLogin(res.account);
        window.location.href = res.account.role === 'admin' ? 'admin-overview.html' : 'dashboard.html';
      }
    } catch (err) {
      alertBox.textContent = err.message;
      alertBox.classList.remove('d-none');
    }
  });

  // Forgot Password flow
  document.getElementById('forgot-pwd-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const em = document.getElementById('fp-email').value.trim().toLowerCase();
    const newP = document.getElementById('fp-new-pwd').value;
    const s = getCCState();
    const acc = s.accounts.find(a => a.email.toLowerCase() === em);
    if (!acc) return showToast('No registered account found with that email.');
    if (newP.length < 6) return showToast('New password must be at least 6 characters.');
    acc.password = newP;
    saveCCState(s);
    bootstrap.Modal.getInstance(document.getElementById('forgotPwdModal'))?.hide();
    emailInput.value = acc.email;
    pwdInput.value = newP;
    showToast('Password reset successfully! You can now sign in.');
  });

  document.getElementById('oauth-github')?.addEventListener('click', () => {
    const s = getCCState();
    const acc = s.accounts.find(a => a.role === selectedRole) || s.accounts[0];
    openEmailVerificationModal(acc.email, 'login', acc);
  });
  document.getElementById('oauth-google')?.addEventListener('click', () => {
    const s = getCCState();
    const acc = s.accounts.find(a => a.role === selectedRole) || s.accounts[0];
    openEmailVerificationModal(acc.email, 'login', acc);
  });
}

function initRegisterPage() {
  document.getElementById('auth-logo').innerHTML = CC_LOGO_SVG;
  setupOtpInputs();

  let selectedRole = 'student';
  const roleBtns = document.querySelectorAll('[data-role]');
  const alertBox = document.getElementById('auth-alert');

  function applyRoleUI() {
    const isAdmin = selectedRole === 'admin';
    document.getElementById('hero-student-copy').classList.toggle('d-none', isAdmin);
    document.getElementById('hero-admin-copy').classList.toggle('d-none', !isAdmin);
    document.getElementById('hero-admin-badge').classList.toggle('d-none', !isAdmin);

    document.getElementById('reg-heading').textContent = isAdmin ? 'Create admin account' : 'Create your account';
    document.getElementById('reg-subtitle').textContent = isAdmin
      ? 'Restricted to verified faculty & placement coordinators'
      : 'Set up your student profile in under a minute';
    document.getElementById('reg-email-label').textContent = isAdmin ? 'Institutional Email' : 'College Email';
    document.getElementById('reg-name').placeholder = isAdmin ? 'Dr. Meera Kulkarni' : 'Pinal Patel';
    document.getElementById('reg-email').placeholder = isAdmin ? 'meera.kulkarni@college.edu' : 'pinal.patel@college.edu';

    document.getElementById('student-reg-fields').classList.toggle('d-none', isAdmin);
    document.getElementById('admin-reg-fields').classList.toggle('d-none', !isAdmin);
    document.getElementById('reg-terms-text').textContent = isAdmin
      ? 'I agree to the Admin Data Privacy & Ethics Policy'
      : 'I agree to the Terms & Privacy Policy';
    document.getElementById('reg-submit-btn').textContent = isAdmin ? 'Create Admin Account' : 'Create Account';
    document.getElementById('reg-oauth-wrap').classList.toggle('d-none', isAdmin);
    document.getElementById('reg-signin-prompt').innerHTML = isAdmin
      ? 'Already have an admin account? <a href="index.html" class="text-indigo fw-semibold">Sign In</a>'
      : 'Already have an account? <a href="index.html" class="text-indigo fw-semibold">Sign In</a>';
  }

  roleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      selectedRole = btn.dataset.role;
      roleBtns.forEach(b => b.classList.toggle('active', b === btn));
      alertBox.classList.add('d-none');
      applyRoleUI();
    });
  });

  document.getElementById('register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.classList.add('d-none');
    const pwd = document.getElementById('reg-password').value;
    const confirmPwd = document.getElementById('reg-confirm').value;
    if (pwd !== confirmPwd) {
      alertBox.textContent = 'Passwords do not match.';
      alertBox.classList.remove('d-none');
      return;
    }
    try {
      const payload = {
        name: document.getElementById('reg-name').value.trim(),
        email: document.getElementById('reg-email').value.trim(),
        password: pwd,
        role: selectedRole,
        department: selectedRole === 'admin'
          ? document.getElementById('reg-admin-dept').value
          : document.getElementById('reg-dept').value,
        year: document.getElementById('reg-year').value,
        target_role: document.getElementById('reg-role').value,
        designation: document.getElementById('reg-designation').value,
        invite_code: document.getElementById('reg-invite').value.trim()
      };
      const res = await API.startRegister(payload);
      openEmailVerificationModal(res.pendingAccount.email, 'register', res.pendingAccount);
    } catch (err) {
      alertBox.textContent = err.message;
      alertBox.classList.remove('d-none');
    }
  });

  applyRoleUI();
}
