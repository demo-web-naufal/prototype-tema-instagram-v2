(() => {
  'use strict';
  const config = window.WEDDING_CONFIG || {};
  const viewport = document.getElementById('storyViewport');
  const sections = [...document.querySelectorAll('.story-section')];
  const progressSegments = [...document.querySelectorAll('.progress-segment')];
  const navItems = [...document.querySelectorAll('.nav-item')];
  const ids = sections.map(section => section.id);
  const toast = document.getElementById('toast');
  let activeIndex = 0;
  let toastTimer;

  // Apply easy-to-edit sample configuration to visible copy.
  const names = `${config.coupleOne || 'Naufal'} & ${config.coupleTwo || 'Anu'}`;
  document.title = `${names} — The Wedding`;
  const title = document.querySelector('.hero-names');
  if (title) title.innerHTML = `<span>${escapeHTML(config.coupleOne || 'Naufal')} <em>&amp;</em></span><span>${escapeHTML(config.coupleTwo || 'Anu')}</span>`;
  const chipName = document.querySelector('.chip-copy strong');
  if (chipName) chipName.textContent = names;
  const dateNode = document.querySelector('.hero-date');
  if (dateNode && config.dateLabel) dateNode.textContent = config.dateLabel;
  const venue = document.querySelector('.venue-detail strong');
  if (venue && config.venue) venue.textContent = config.venue;
  const address = document.querySelector('.venue-detail small');
  if (address && config.address) address.textContent = config.address;
  const mapLink = document.querySelector('.outline-link');
  if (mapLink && config.mapsUrl) mapLink.href = config.mapsUrl;
  const eventCards = [...document.querySelectorAll('.event-card')];
  if (eventCards[0]) {
    if (config.akadDate) eventCards[0].querySelector('.event-date').textContent = config.akadDate;
    if (config.akadTime) eventCards[0].querySelector('.event-time').textContent = config.akadTime;
  }
  if (eventCards[1]) {
    if (config.receptionDate) eventCards[1].querySelector('.event-date').textContent = config.receptionDate;
    if (config.receptionTime) eventCards[1].querySelector('.event-time').textContent = config.receptionTime;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }
  function goTo(idOrIndex) {
    const index = typeof idOrIndex === 'number' ? idOrIndex : ids.indexOf(idOrIndex);
    if (index < 0 || index >= sections.length) return;
    sections[index].scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function setActive(index) {
    activeIndex = Math.max(0, Math.min(index, sections.length - 1));
    progressSegments.forEach((segment, i) => {
      segment.classList.toggle('is-filled', i < activeIndex);
      segment.classList.toggle('is-current', i === activeIndex);
      segment.style.setProperty('--progress', i <= activeIndex ? '1' : '0');
    });
    navItems.forEach(item => item.classList.toggle('is-active', item.dataset.go === ids[activeIndex]));
    document.getElementById('prevButton').disabled = activeIndex === 0;
    document.getElementById('nextButton').disabled = activeIndex === sections.length - 1;
    document.getElementById('prevButton').style.opacity = activeIndex === 0 ? '.35' : '1';
    document.getElementById('nextButton').style.opacity = activeIndex === sections.length - 1 ? '.35' : '1';
  }
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActive(sections.indexOf(visible.target));
  }, { root: viewport, threshold: [0.35, 0.55, 0.72] });
  sections.forEach(section => observer.observe(section));

  document.querySelectorAll('[data-go]').forEach(button => {
    button.addEventListener('click', () => {
      goTo(button.dataset.go);
      const menu = document.getElementById('quickMenu');
      menu.hidden = true;
      document.getElementById('menuButton').setAttribute('aria-expanded', 'false');
    });
  });
  document.getElementById('prevButton').addEventListener('click', () => goTo(activeIndex - 1));
  document.getElementById('nextButton').addEventListener('click', () => goTo(activeIndex + 1));
  document.getElementById('menuButton').addEventListener('click', event => {
    const menu = document.getElementById('quickMenu');
    menu.hidden = !menu.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!menu.hidden));
  });
  document.addEventListener('click', event => {
    const wrap = document.querySelector('.menu-wrap');
    if (!wrap.contains(event.target)) {
      document.getElementById('quickMenu').hidden = true;
      document.getElementById('menuButton').setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', event => {
    const tag = document.activeElement?.tagName;
    if (['INPUT','TEXTAREA','SELECT'].includes(tag)) return;
    if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); goTo(activeIndex + 1); }
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); goTo(activeIndex - 1); }
    if (event.key === 'Escape') closeLightbox();
  });

  // Like and share actions.
  const likeButton = document.getElementById('likeButton');
  likeButton.addEventListener('click', () => {
    const liked = likeButton.getAttribute('aria-pressed') !== 'true';
    likeButton.setAttribute('aria-pressed', String(liked));
    likeButton.classList.toggle('is-liked', liked);
    likeButton.textContent = liked ? '♥' : '♡';
    showToast(liked ? 'Terima kasih sudah menyukai undangan ini.' : 'Suka dibatalkan.');
  });
  document.getElementById('shareButton').addEventListener('click', async () => {
    const shareData = { title: document.title, text: 'Kami mengundang Anda ke hari bahagia kami.', url: location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(location.href); showToast('Link undangan berhasil disalin.'); }
      else showToast('Salin alamat website dari browser untuk membagikan undangan.');
    } catch (error) { if (error.name !== 'AbortError') showToast('Belum dapat membagikan link dari perangkat ini.'); }
  });

  // Countdown is shown in the closing screen if the user adds a .countdown element later.
  function updateCountdown() {
    const target = new Date(config.dateISO || '2027-08-15T08:00:00+07:00').getTime();
    const node = document.querySelector('.countdown-text');
    if (!node || Number.isNaN(target)) return;
    const delta = Math.max(0, target - Date.now());
    const days = Math.floor(delta / 86400000);
    node.textContent = `${days.toLocaleString('id-ID')} hari menuju hari bahagia`;
  }
  updateCountdown();

  // RSVP and wishes are locally persisted on this device; a backend can be connected later.
  const rsvpForm = document.getElementById('rsvpForm');
  rsvpForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!rsvpForm.reportValidity()) return;
    const form = new FormData(rsvpForm);
    const data = { name: String(form.get('name')).trim(), attendance: form.get('attendance'), guests: form.get('guests'), savedAt: new Date().toISOString() };
    try {
      const entries = JSON.parse(localStorage.getItem('wedding-rsvp-v2') || '[]');
      entries.push(data);
      localStorage.setItem('wedding-rsvp-v2', JSON.stringify(entries));
      document.getElementById('rsvpStatus').textContent = `Terima kasih, ${data.name}. Konfirmasi Anda tersimpan di perangkat ini.`;
      rsvpForm.reset();
      showToast('Konfirmasi kehadiran berhasil disimpan.');
    } catch { showToast('Browser tidak mengizinkan penyimpanan data lokal.'); }
  });

  const wishForm = document.getElementById('wishForm');
  const wishList = document.getElementById('wishList');
  function renderWishes() {
    let entries = [];
    try { entries = JSON.parse(localStorage.getItem('wedding-wishes-v2') || '[]'); } catch { entries = []; }
    wishList.innerHTML = '';
    entries.slice(-3).reverse().forEach(entry => {
      const article = document.createElement('article'); article.className = 'wish-entry';
      const name = document.createElement('strong'); name.textContent = entry.name;
      const message = document.createElement('p'); message.textContent = entry.message;
      article.append(name, message); wishList.append(article);
    });
  }
  wishForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!wishForm.reportValidity()) return;
    const form = new FormData(wishForm);
    const entry = { name: String(form.get('wishName')).trim(), message: String(form.get('wishMessage')).trim(), savedAt: new Date().toISOString() };
    try {
      const entries = JSON.parse(localStorage.getItem('wedding-wishes-v2') || '[]');
      entries.push(entry); localStorage.setItem('wedding-wishes-v2', JSON.stringify(entries));
      wishForm.reset(); renderWishes(); showToast('Ucapan dan doa berhasil disimpan.');
    } catch { showToast('Browser tidak mengizinkan penyimpanan ucapan.'); }
  });
  renderWishes();

  // Simple image lightbox.
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  document.querySelectorAll('[data-gallery]').forEach(tile => tile.addEventListener('click', () => {
    lightboxImage.src = tile.querySelector('img').src;
    lightbox.hidden = false;
  }));
  function closeLightbox() { lightbox.hidden = true; }
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  setActive(0);
})();
