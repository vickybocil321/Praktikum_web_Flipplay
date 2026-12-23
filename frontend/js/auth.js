function getToken() {
  return localStorage.getItem('token');
}

function getUserRole() {
  return localStorage.getItem('userRole');
}

function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
}

function handleExpiredSession() {
  clearSession();
  sessionStorage.setItem('authBanner', JSON.stringify({
    type: 'error',
    text: 'Sesi berakhir. Silakan login kembali.',
  }));
  window.location.href = 'login.html';
}

function consumeAuthBanner(bannerEl) {
  if (!bannerEl) return;
  const raw = sessionStorage.getItem('authBanner');
  if (!raw) return;

  sessionStorage.removeItem('authBanner');
  try {
    const parsed = JSON.parse(raw);
    bannerEl.textContent = parsed.text || '';
    bannerEl.className = `banner ${parsed.type === 'success' ? 'banner-success' : 'banner-error'}`;
    bannerEl.classList.remove('hidden');
  } catch {
    bannerEl.textContent = raw;
    bannerEl.className = 'banner banner-error';
    bannerEl.classList.remove('hidden');
  }
}

async function loginUser(email, password) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    const error = new Error('Gagal terhubung ke server. Pastikan backend berjalan.');
    error.status = 0;
    throw error;
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(result?.message || 'Email atau password salah.');
    error.status = response.status;
    error.body = result;
    throw error;
  }

  localStorage.setItem('token', result.token);
  localStorage.setItem('userRole', result.user?.role || 'user');
  return result;
}

async function registerUser(name, email, password) {
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

async function logoutUser() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } finally {
    clearSession();
    window.location.href = 'login.html';
  }
}

function renderNavigation() {
  const token = getToken();
  const role = getUserRole();

  const creatorMenu = document.querySelector('#creator-studio-menu');
  if (creatorMenu) {
    if (token && role === 'creator') {
      creatorMenu.classList.remove('hidden');
    } else {
      creatorMenu.classList.add('hidden');
    }
  }

  const authBox = document.querySelector('#nav-auth');
  if (!authBox) return;

  authBox.replaceChildren();

  if (token) {
    const roleTag = document.createElement('span');
    roleTag.className = 'role-tag';
    roleTag.textContent = role ? `Peran: ${role}` : 'Masuk';

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.className = 'btn btn-secondary btn-sm';
    logoutBtn.textContent = 'Keluar';
    logoutBtn.addEventListener('click', () => {
      logoutBtn.disabled = true;
      logoutBtn.textContent = 'Keluar...';
      logoutUser();
    });

    authBox.append(roleTag, logoutBtn);
  } else {
    const loginLink = document.createElement('a');
    loginLink.href = 'login.html';
    loginLink.className = 'btn btn-secondary btn-sm';
    loginLink.textContent = 'Masuk';

    const registerLink = document.createElement('a');
    registerLink.href = 'register.html';
    registerLink.className = 'btn btn-sm';
    registerLink.textContent = 'Daftar';

    authBox.append(loginLink, registerLink);
  }
}

function requireCreatorAccess() {
  const token = getToken();
  const role = getUserRole();

  if (!token || role !== 'creator') {
    sessionStorage.setItem('authBanner', JSON.stringify({
      type: 'error',
      text: token
        ? 'Halaman Creator Studio hanya untuk akun creator.'
        : 'Silakan masuk terlebih dahulu untuk mengakses Creator Studio.',
    }));
    window.location.replace('login.html');
    return false;
  }
  return true;
}

