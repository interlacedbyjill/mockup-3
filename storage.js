// Replace YOUR_FORM_ID with your actual Formspree form ID from formspree.io
const FORMSPREE_URL = 'https://formspree.io/f/YOUR_FORM_ID';

// ── TOAST ──
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ── PRODUCT MODAL ──
const overlay    = document.getElementById('modal-overlay');
const modalClose = document.getElementById('modal-close');
const colors = {
  rose:   'linear-gradient(135deg,#f5e0d8,#d4a8a0)',
  sage:   'linear-gradient(135deg,#d8e8d0,#9caf88)',
  blush:  'linear-gradient(135deg,#faeae0,#d4a890)',
  mauve:  'linear-gradient(135deg,#e8d8ec,#a888b8)',
  blue:   'linear-gradient(135deg,#d8e4f0,#8898c0)',
  butter: 'linear-gradient(135deg,#faf0d0,#d4b868)',
  ivory:  'linear-gradient(135deg,#faf4e8,#d8c8a0)',
  pearl:  'linear-gradient(135deg,#f4f0ec,#d0c8c0)',
  garnet: 'linear-gradient(135deg,#f0d4d4,#c06868)',
};

function openModal(card) {
  const name   = card.dataset.name;
  const price  = card.dataset.price;
  const sub    = card.dataset.sub;
  const desc   = card.dataset.desc;
  const emoji  = card.dataset.emoji;
  const color  = card.dataset.color;
  const status = card.dataset.status;

  document.getElementById('modal-emoji').textContent = emoji;
  document.getElementById('modal-img').style.background = colors[color] || '#e8c4b8';
  document.getElementById('modal-name').textContent  = name;
  document.getElementById('modal-sub').textContent   = sub;
  document.getElementById('modal-desc').textContent  = desc;
  document.getElementById('modal-price').textContent = price;

  const badges = document.getElementById('modal-badges');
  badges.innerHTML = '';
  if (status === 'sold') {
    badges.innerHTML = '<span class="modal-badge gone">sold out — never remade</span>';
  } else if (card.querySelector('.last-badge')) {
    badges.innerHTML = '<span class="modal-badge last">last one!</span>';
  } else {
    badges.innerHTML = '<span class="modal-badge avail">available</span>';
  }

  const btn = document.getElementById('modal-action');
  if (status === 'sold') {
    btn.textContent = 'sold out 🤍';
    btn.className   = 'modal-action sold-out';
    btn.onclick     = null;
  } else {
    btn.textContent = `pre-order — ${price}`;
    btn.className   = 'modal-action available';
    btn.onclick     = () => { closeModal(); openPreorder(name, price); };
  }

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    openModal(btn.closest('.product-card'));
  });
});

document.querySelectorAll('.product-card').forEach(card => {
  card.addEventListener('click', () => openModal(card));
});

modalClose.addEventListener('click', closeModal);
overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeModal(); closePreorder(); }
});

// ── PRE-ORDER MODAL ──
const preorderOverlay = document.getElementById('preorder-overlay');
const preorderClose   = document.getElementById('preorder-close');

function openPreorder(itemName, itemPrice) {
  document.getElementById('po-item-name').value           = itemName || 'Custom Pre-order';
  document.getElementById('po-item-display').textContent  = itemName || 'Custom Pre-order';
  document.getElementById('po-price-display').textContent = itemPrice || '';
  document.getElementById('po-name').value  = '';
  document.getElementById('po-ig').value    = '';
  document.getElementById('po-notes').value = '';

  // Reset photo input and label
  const photoInput = document.getElementById('po-photo');
  if (photoInput) photoInput.value = '';
  const fileText = document.getElementById('po-file-text');
  if (fileText) fileText.textContent = 'attach a photo for reference';

  const btn = document.getElementById('preorder-submit');
  btn.textContent = 'place pre-order 🤍';
  btn.disabled    = false;

  preorderOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closePreorder() {
  preorderOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

preorderClose.addEventListener('click', closePreorder);
preorderOverlay.addEventListener('click', (e) => {
  if (e.target === preorderOverlay) closePreorder();
});

// Show filename when photo is picked — pre-order form
document.getElementById('po-photo')?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  const label = document.getElementById('po-file-text');
  if (file && label) label.textContent = file.name;
});

// Show filename when photo is picked — feedback form
document.getElementById('c-photo')?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  const label = document.getElementById('c-file-text');
  if (file && label) label.textContent = file.name;
});

// Pre-order submit — uses FormData to support file uploads
document.getElementById('preorder-submit').addEventListener('click', async () => {
  const name  = document.getElementById('po-name').value.trim();
  const ig    = document.getElementById('po-ig').value.trim().replace(/^@/, '');
  const item  = document.getElementById('po-item-name').value.trim();
  const price = document.getElementById('po-price-display').textContent.trim();
  const notes = document.getElementById('po-notes').value.trim();
  const photo = document.getElementById('po-photo')?.files[0];

  if (!name || !ig) { showToast('please fill in your name and instagram 🤍'); return; }

  const btn = document.getElementById('preorder-submit');
  btn.textContent = 'sending...';
  btn.disabled    = true;

  const formData = new FormData();
  formData.append('type',      'Pre-order');
  formData.append('name',      name);
  formData.append('instagram', `@${ig}`);
  formData.append('item',      item);
  formData.append('price',     price);
  formData.append('notes',     notes || '—');
  if (photo) formData.append('photo', photo);

  try {
    const res = await fetch(FORMSPREE_URL, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: formData
    });

    if (res.ok) {
      btn.textContent = 'order placed 🤍';
      showToast(`pre-order for ${item} sent!`);
      setTimeout(closePreorder, 1800);
    } else {
      showToast('something went wrong — try again');
      btn.textContent = 'place pre-order 🤍';
      btn.disabled    = false;
    }
  } catch {
    showToast('no connection — try again');
    btn.textContent = 'place pre-order 🤍';
    btn.disabled    = false;
  }
});

// ── COMBINED FILTER ENGINE ──
function applyFilters() {
  const activeStatus = document.querySelector('.nav-filter.active')?.dataset.status || 'available';
  const activeCat    = document.querySelector('.tab.active')?.dataset.cat || 'all';

  document.querySelectorAll('.product-card').forEach(card => {
    const statusMatch = activeStatus === 'all' || card.dataset.status === activeStatus;
    const catMatch    = activeCat    === 'all' || card.dataset.cat    === activeCat;
    card.style.display = (statusMatch && catMatch) ? '' : 'none';
  });

  updateStockCount();
  checkEmpty();
}

document.querySelectorAll('.nav-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyFilters();
  });
});

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    applyFilters();
  });
});

// ── STOCK COUNT ──
function updateStockCount() {
  const visible = [...document.querySelectorAll('.product-card')]
    .filter(c => c.style.display !== 'none' && c.dataset.status === 'available');
  const el = document.getElementById('stock-count');
  el.textContent = visible.length === 0
    ? 'none available right now'
    : `${visible.length} piece${visible.length > 1 ? 's' : ''} available`;
}

function checkEmpty() {
  const any = [...document.querySelectorAll('.product-card')].some(c => c.style.display !== 'none');
  document.getElementById('empty-note').style.display = any ? 'none'  : 'block';
  document.getElementById('sold-note').style.display  = any ? 'block' : 'none';
}

// ── CUSTOMS BTN ──
document.getElementById('customs-btn').addEventListener('click', () => {
  openPreorder('Custom Pre-order', '');
});

// ── FEEDBACK FORM — uses FormData to support file uploads ──
document.getElementById('contact-submit').addEventListener('click', async () => {
  const name  = document.getElementById('c-name').value.trim();
  const email = document.getElementById('c-email').value.trim();
  const msg   = document.getElementById('c-msg').value.trim();
  const photo = document.getElementById('c-photo')?.files[0];

  if (!name || !email || !msg) { showToast('please fill in all fields 🤍'); return; }

  const btn = document.getElementById('contact-submit');
  btn.textContent = 'sending...';
  btn.disabled    = true;

  const formData = new FormData();
  formData.append('type',    'Feedback');
  formData.append('name',    name);
  formData.append('email',   email);
  formData.append('message', msg);
  if (photo) formData.append('photo', photo);

  try {
    const res = await fetch(FORMSPREE_URL, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: formData
    });

    if (res.ok) {
      showToast('thank you for your feedback 🤍');
      document.getElementById('c-name').value  = '';
      document.getElementById('c-email').value = '';
      document.getElementById('c-msg').value   = '';
      const photoInput = document.getElementById('c-photo');
      if (photoInput) photoInput.value = '';
      const fileText = document.getElementById('c-file-text');
      if (fileText) fileText.textContent = 'share a picture with us';
      btn.textContent = 'sent 🤍';
    } else {
      showToast('something went wrong — try again');
      btn.textContent = 'send feedback';
    }
  } catch {
    showToast('no connection — try again');
    btn.textContent = 'send feedback';
  }

  setTimeout(() => { btn.textContent = 'send feedback'; btn.disabled = false; }, 3000);
});
