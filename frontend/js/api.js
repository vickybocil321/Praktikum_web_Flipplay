async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    Accept: 'application/json',
    ...options.headers,
  };

  if (!(options.body instanceof FormData) && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (networkError) {
    const error = new Error('Gagal terhubung ke server. Pastikan backend berjalan dan konfigurasi CORS sesuai.');
    error.status = 0;
    throw error;
  }

  if (response.status === 401) {
    if (typeof handleExpiredSession === 'function') {
      handleExpiredSession();
    }
    const error = new Error('Sesi berakhir. Silakan login kembali.');
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);
    const error = new Error(errorBody?.message || `Terjadi kesalahan pada server (${response.status}).`);
    error.status = response.status;
    error.body = errorBody;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

function clearFieldErrors(form) {
  form.querySelectorAll('[id^="error-"]').forEach((el) => {
    el.textContent = '';
  });
  form.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
    el.removeAttribute('aria-invalid');
  });
}

function showFieldErrors(form, errors) {
  if (!errors || typeof errors !== 'object') return;

  let firstInvalidControl = null;

  Object.entries(errors).forEach(([field, messages]) => {
    const errorEl = form.querySelector(`#error-${field}`);
    if (errorEl) {
      errorEl.textContent = Array.isArray(messages) ? messages[0] : String(messages);
    }

    const control = form.querySelector(`[name="${field}"]`);
    if (control) {
      control.setAttribute('aria-invalid', 'true');
      if (!firstInvalidControl) {
        firstInvalidControl = control;
      }
    }
  });

  if (firstInvalidControl) {
    firstInvalidControl.focus();
  }
}

