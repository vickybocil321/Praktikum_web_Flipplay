renderNavigation();

const catalogGrid = document.querySelector('#catalog-grid');
const catalogStatus = document.querySelector('#catalog-status');
const catalogCount = document.querySelector('#catalog-count');
const searchForm = document.querySelector('#search-form');
const searchInput = document.querySelector('#search-input');
const searchSubmit = document.querySelector('#search-submit');

function createPosterFallback(title) {
  const fallback = document.createElement('span');
  fallback.className = 'poster-fallback';
  fallback.textContent = title;
  return fallback;
}

function createMediaItem(media) {
  const li = document.createElement('li');
  li.className = 'poster-item';

  const frame = document.createElement('div');
  frame.className = 'poster-frame';

  if (media.thumbnail_url) {
    const img = document.createElement('img');
    img.src = media.thumbnail_url;
    img.alt = `Poster ${media.title}`;
    img.loading = 'lazy';
    img.addEventListener('error', () => {
      frame.replaceChildren(createPosterFallback(media.title));
    });
    frame.appendChild(img);
  } else {
    frame.appendChild(createPosterFallback(media.title));
  }

  const titleEl = document.createElement('h2');
  titleEl.className = 'poster-title';
  titleEl.title = media.title;
  titleEl.textContent = media.title;

  const metaParts = [];
  if (media.release_year) metaParts.push(String(media.release_year));
  if (media.type) metaParts.push(media.type);
  if (media.episode_count) metaParts.push(`${media.episode_count} ep`);

  const metaEl = document.createElement('p');
  metaEl.className = 'poster-meta';
  metaEl.textContent = metaParts.join(' · ');

  li.append(frame, titleEl, metaEl);
  return li;
}

async function loadCatalog(keyword = '') {
  catalogStatus.classList.add('hidden');
  catalogCount.textContent = 'Memuat katalog...';
  searchSubmit.disabled = true;

  try {
    const query = keyword ? `?search=${encodeURIComponent(keyword)}` : '';
    const result = await apiFetch(`/media${query}`);
    const items = Array.isArray(result?.data) ? result.data : [];

    catalogGrid.replaceChildren();

    if (items.length === 0) {
      catalogCount.textContent = '0 judul';
      catalogStatus.textContent = keyword
        ? `Tidak ada konten yang cocok dengan "${keyword}".`
        : 'Belum ada konten. Tambahkan yang pertama.';
      catalogStatus.className = 'banner';
      catalogStatus.classList.remove('hidden');
      return;
    }

    catalogCount.textContent = `${items.length} judul`;
    const fragment = document.createDocumentFragment();
    items.forEach((media) => {
      fragment.appendChild(createMediaItem(media));
    });
    catalogGrid.appendChild(fragment);
  } catch (error) {
    catalogGrid.replaceChildren();
    catalogCount.textContent = 'Gagal memuat';
    catalogStatus.textContent = error.message || 'Gagal memuat katalog.';
    catalogStatus.className = 'banner banner-error';
    catalogStatus.classList.remove('hidden');
  } finally {
    searchSubmit.disabled = false;
  }
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  loadCatalog(searchInput.value.trim());
});

loadCatalog();

