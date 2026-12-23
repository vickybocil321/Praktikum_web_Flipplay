const hasAccess = requireCreatorAccess();

if (hasAccess) {
  document.querySelector('#studio-main').classList.remove('hidden');
  renderNavigation();
  initCreatorStudio();
}

function initCreatorStudio() {
  const bannerEl = document.querySelector('#studio-banner');
  const listStatusEl = document.querySelector('#studio-list-status');
  const tbodyEl = document.querySelector('#studio-tbody');

  const formHeading = document.querySelector('#form-heading');
  const mediaForm = document.querySelector('#media-form');
  const submitBtn = document.querySelector('#media-submit');
  const cancelBtn = document.querySelector('#media-cancel');
  const thumbnailInput = document.querySelector('#thumbnail');
  const previewBox = document.querySelector('#thumbnail-preview');

  const deleteDialog = document.querySelector('#delete-dialog');
  const deleteMessage = document.querySelector('#delete-dialog-message');
  const deleteConfirmBtn = document.querySelector('#delete-confirm-btn');
  const deleteCancelBtn = document.querySelector('#delete-cancel-btn');

  let editingId = null;
  let pendingDeleteMedia = null;

  function showBanner(type, message) {
    bannerEl.textContent = message;
    bannerEl.className = `banner ${type === 'success' ? 'banner-success' : 'banner-error'}`;
    bannerEl.classList.remove('hidden');
  }

  function hideBanner() {
    bannerEl.classList.add('hidden');
  }

  function setPreview(url, title) {
    previewBox.replaceChildren();
    if (!url) {
      previewBox.classList.add('hidden');
      return;
    }

    const img = document.createElement('img');
    img.src = url;
    img.alt = `Pratinjau ${title || 'thumbnail'}`;

    const note = document.createElement('span');
    note.className = 'field-hint';
    note.textContent = 'Poster saat ini';

    previewBox.append(img, note);
    previewBox.classList.remove('hidden');
  }

  function resetFormMode() {
    editingId = null;
    mediaForm.reset();
    clearFieldErrors(mediaForm);
    formHeading.textContent = 'Tambah konten';
    submitBtn.textContent = 'Simpan';
    cancelBtn.classList.add('hidden');
    setPreview(null);
  }

  function startEdit(media) {
    editingId = media.id;
    clearFieldErrors(mediaForm);
    hideBanner();

    mediaForm.title.value = media.title || '';
    mediaForm.type.value = media.type || '';
    mediaForm.release_year.value = media.release_year || '';
    mediaForm.episode_count.value = media.episode_count ?? '';
    mediaForm.genre.value = media.genre || '';
    thumbnailInput.value = '';

    setPreview(media.thumbnail_url, media.title);
    formHeading.textContent = `Ubah konten: ${media.title}`;
    submitBtn.textContent = 'Simpan perubahan';
    cancelBtn.classList.remove('hidden');
    mediaForm.title.focus();
  }

  function openDeleteDialog(media) {
    pendingDeleteMedia = media;
    deleteMessage.textContent = `Hapus ${media.title}? Tindakan ini tidak bisa dibatalkan.`;
    deleteDialog.showModal();
  }

  function renderRows(items) {
    tbodyEl.replaceChildren();

    if (items.length === 0) {
      listStatusEl.textContent = 'Belum ada konten. Tambahkan yang pertama.';
      listStatusEl.classList.remove('hidden');
      return;
    }

    listStatusEl.classList.add('hidden');
    const fragment = document.createDocumentFragment();

    items.forEach((media) => {
      const tr = document.createElement('tr');

      const tdThumb = document.createElement('td');
      if (media.thumbnail_url) {
        const img = document.createElement('img');
        img.className = 'thumb-mini';
        img.src = media.thumbnail_url;
        img.alt = `Poster ${media.title}`;
        img.addEventListener('error', () => {
          const empty = document.createElement('span');
          empty.className = 'thumb-mini-empty';
          empty.textContent = '-';
          tdThumb.replaceChildren(empty);
        });
        tdThumb.appendChild(img);
      } else {
        const empty = document.createElement('span');
        empty.className = 'thumb-mini-empty';
        empty.textContent = '-';
        tdThumb.appendChild(empty);
      }

      const tdTitle = document.createElement('td');
      tdTitle.textContent = media.title;

      const tdType = document.createElement('td');
      tdType.textContent = media.type;

      const tdYear = document.createElement('td');
      tdYear.textContent = String(media.release_year);

      const tdActions = document.createElement('td');
      const actionsWrap = document.createElement('div');
      actionsWrap.className = 'row-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-secondary btn-sm';
      editBtn.textContent = 'Ubah';
      editBtn.addEventListener('click', () => startEdit(media));

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn btn-danger btn-sm';
      deleteBtn.textContent = 'Hapus';
      deleteBtn.addEventListener('click', () => openDeleteDialog(media));

      actionsWrap.append(editBtn, deleteBtn);
      tdActions.appendChild(actionsWrap);

      tr.append(tdThumb, tdTitle, tdType, tdYear, tdActions);
      fragment.appendChild(tr);
    });

    tbodyEl.appendChild(fragment);
  }

  async function loadStudioMedia() {
    listStatusEl.textContent = 'Memuat daftar konten...';
    listStatusEl.classList.remove('hidden');

    try {
      const result = await apiFetch('/creator-studio/media');
      const items = Array.isArray(result?.data) ? result.data : [];
      renderRows(items);
    } catch (error) {
      tbodyEl.replaceChildren();
      listStatusEl.textContent = '';
      if (error.status === 403) {
        showBanner('error', 'Akses ditolak (403). Akun Anda tidak memiliki peran creator.');
      } else {
        showBanner('error', error.message || 'Gagal memuat daftar konten.');
      }
    }
  }

  mediaForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFieldErrors(mediaForm);
    hideBanner();

    const formData = new FormData(mediaForm);
    if (!thumbnailInput.files || thumbnailInput.files.length === 0) {
      formData.delete('thumbnail');
    }

    const isEditing = editingId !== null;
    const endpoint = isEditing
      ? `/creator-studio/media/${editingId}`
      : '/creator-studio/media';

    if (isEditing) {
      formData.append('_method', 'PATCH');
    }

    submitBtn.disabled = true;
    submitBtn.textContent = isEditing ? 'Memperbarui...' : 'Menyimpan...';

    try {
      const result = await apiFetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      resetFormMode();
      showBanner('success', result?.message || (isEditing ? 'Konten berhasil diperbarui.' : 'Konten berhasil ditambahkan.'));
      await loadStudioMedia();
    } catch (error) {
      if (error.status === 422 && error.body?.errors) {
        showFieldErrors(mediaForm, error.body.errors);
      } else if (error.status === 403) {
        showBanner('error', 'Akses ditolak (403). Hanya creator yang dapat mengelola konten.');
      } else {
        showBanner('error', error.message || 'Gagal menyimpan konten.');
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = editingId !== null ? 'Simpan perubahan' : 'Simpan';
    }
  });

  cancelBtn.addEventListener('click', () => {
    resetFormMode();
    hideBanner();
  });

  deleteCancelBtn.addEventListener('click', () => {
    pendingDeleteMedia = null;
    deleteDialog.close();
  });

  deleteConfirmBtn.addEventListener('click', async () => {
    if (!pendingDeleteMedia) return;

    const target = pendingDeleteMedia;
    deleteConfirmBtn.disabled = true;
    deleteConfirmBtn.textContent = 'Menghapus...';

    try {
      const result = await apiFetch(`/creator-studio/media/${target.id}`, {
        method: 'DELETE',
      });
      deleteDialog.close();
      pendingDeleteMedia = null;

      if (editingId === target.id) {
        resetFormMode();
      }
      showBanner('success', result?.message || 'Konten berhasil dihapus.');
      await loadStudioMedia();
    } catch (error) {
      deleteDialog.close();
      pendingDeleteMedia = null;
      if (error.status === 403) {
        showBanner('error', 'Akses ditolak (403). Anda tidak berhak menghapus konten ini.');
      } else if (error.status === 404) {
        showBanner('error', 'Konten tidak ditemukan atau sudah dihapus.');
        await loadStudioMedia();
      } else {
        showBanner('error', error.message || 'Gagal menghapus konten.');
      }
    } finally {
      deleteConfirmBtn.disabled = false;
      deleteConfirmBtn.textContent = 'Hapus';
    }
  });

  loadStudioMedia();
}

