/* Login + signup logic for index.html */
(function () {
  if (!window.Store) return;
  const $ = id => document.getElementById(id);

  /* Auto-fill remembered username */
  const sess = Store.getSession();
  if (sess && sess.remember && sess.login) $('login-id').value = sess.login;
  /* If already logged in, show a direct link to the app */
  if (sess && sess.userId && Store.user(sess.userId)) $('continue-link').hidden = false;

  $('login-form').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('login-error');
    err.textContent = '';
    const login = $('login-id').value.trim();
    const pass = $('login-pass').value;
    if (!login || !pass) { err.textContent = 'Please enter both your username/mobile number and password.'; return; }
    const res = Store.login(login, pass);
    if (res.error) { err.textContent = res.error; return; }
    Store.setSession(res.user.id, true); /* always remember username for next login */
    location.href = 'app.html';
  });

  /* One-click demo account links */
  document.querySelectorAll('.demo-link').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const res = Store.login(a.dataset.demo, '123456');
    if (res.error) { $('login-error').textContent = res.error; return; }
    Store.setSession(res.user.id, true);
    location.href = 'app.html';
  }));

  $('forgot-link').addEventListener('click', e => {
    e.preventDefault();
    alert('Password recovery: demo accounts use password "123456". For your own account, sign up again with a new username.');
  });

  /* ---- Signup with OTP ---- */
  const modal = $('signup-modal');
  let pending = null; /* {name, username, pass, country, mobile, otp} */

  /* Close the signup modal and reset it back to the login screen */
  function backToLogin() {
    modal.hidden = true;
    $('signup-form').hidden = false;
    $('otp-form').hidden = true;
    $('signup-error').textContent = '';
    $('otp-error').textContent = '';
    pending = null;
    $('login-id').focus();
  }

  $('signup-btn').addEventListener('click', () => { modal.hidden = false; $('su-name').focus(); });
  $('signup-close').addEventListener('click', backToLogin);
  $('signup-back').addEventListener('click', backToLogin);
  modal.addEventListener('click', e => { if (e.target === modal) backToLogin(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) backToLogin(); });

  $('signup-form').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('signup-error');
    err.textContent = '';
    const name = $('su-name').value, username = $('su-username').value,
          pass = $('su-pass').value, country = $('su-country').value,
          mobileRaw = $('su-mobile').value;
    if (!Store.isValidMobile(mobileRaw)) { err.textContent = 'Enter a valid mobile number, e.g. 03001234567 or +923001234567.'; return; }
    const mobile = Store.normalizeMobile(mobileRaw);
    const res = Store.signup(name, username, pass, country, mobile);
    if (res.error) { err.textContent = res.error; return; }
    /* Simulated OTP: in a real app this is sent by SMS. We show it on screen. */
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    pending = { name, username, pass, country, mobile, otp };
    $('signup-form').hidden = true;
    $('otp-form').hidden = false;
    $('otp-hint').textContent = 'We sent a 6-digit code to ' + mobile + ' (demo mode — your code is ' + otp + ')';
    $('otp-code').value = ''; $('otp-code').focus();
  });

  $('otp-form').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('otp-error');
    err.textContent = '';
    if ($('otp-code').value.trim() !== pending.otp) { err.textContent = 'Wrong code. Please check and try again.'; return; }
    const res = Store.signup(pending.name, pending.username, pending.pass, pending.country, pending.mobile);
    if (res.error) { err.textContent = res.error; return; }
    Store.setSession(res.user.id, true);
    location.href = 'app.html';
  });
})();