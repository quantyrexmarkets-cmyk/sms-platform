// AuthKel Portal - Real-Time Engine with Authentic Brand Logos
const API_BASE = '/api';
let authToken = localStorage.getItem('auth_token') || null;
let currentUser = null;
let activePollingInterval = null;
let currentCategory = 'all';

// Official SVG Brand Logos (Sharp, colored vectors)
const brandLogos = {
  wa: `<svg viewBox="0 0 48 48" class="w-full h-full"><circle cx="24" cy="24" r="22" fill="#25D366"/><path fill="#FFF" d="M34.2 28.5c-.5-.3-3-1.5-3.5-1.7-.5-.2-.8-.3-1.2.3-.4.6-1.4 1.7-1.7 2.1-.3.4-.7.4-1.2.2s-2.1-.8-4-2.5c-1.5-1.3-2.5-3-2.8-3.5-.3-.5 0-.8.2-1.1.2-.2.5-.6.7-.9.2-.3.3-.5.4-.8.1-.3.1-.6 0-.8s-1.2-2.9-1.6-4c-.4-1.1-.9-.9-1.2-.9h-1c-.4 0-1 .1-1.5.7s-2 2-2 4.8 2.1 5.6 2.4 6c.3.4 4.1 6.2 9.9 8.7 1.4.6 2.5 1 3.3 1.2 1.4.4 2.6.4 3.6.2 1.1-.2 3.4-1.4 3.9-2.7.5-1.3.5-2.5.3-2.7-.2-.2-.6-.4-1.1-.7z"/></svg>`,
  
  tg: `<svg viewBox="0 0 48 48" class="w-full h-full"><circle cx="24" cy="24" r="22" fill="#229ED9"/><path fill="#FFF" d="M12 23.5l21-8.1c1-.4 1.8.2 1.5 1.5l-3.6 17c-.3 1.2-.9 1.5-1.9.9l-5.4-4-2.6 2.5c-.3.3-.5.5-1.1.5l.4-5.5 10.1-9.1c.4-.4-.1-.6-.6-.3l-12.5 7.9-5.3-1.7c-1.1-.3-1.1-1.1.2-1.6z"/></svg>`,

  openai: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#10A37F"/><path fill="#FFF" d="M34.5 22.8c-.2-2.1-1.6-3.8-3.6-4.5.3-.8.4-1.7.2-2.6-.4-1.8-1.9-3.2-3.8-3.5-1.3-.2-2.6.2-3.6 1.1-1-.7-2.3-1-3.6-.8-1.9.3-3.4 1.8-3.8 3.6-.3.9-.2 1.8.1 2.6-1.9.7-3.3 2.4-3.5 4.5-.2 1.5.3 3 1.3 4.1-.2 2.1 1.1 4 3.1 4.9.4 1.5 1.6 2.7 3.2 3.1 1.8.5 3.7.1 5.1-1.1 1.1.9 2.5 1.3 4 1 1.8-.3 3.3-1.7 3.8-3.5.2-.8.2-1.7-.1-2.5 1.9-.8 3.2-2.6 3.4-4.7.1-1.2-.4-2.5-1.4-3.7z"/></svg>`,

  google: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#1e293b"/><path fill="#EA4335" d="M24 14.5c2.8 0 5.3 1 7.3 2.9l5.4-5.4C33.4 8.9 28.9 7 24 7 16.5 7 10.1 11.3 7.2 17.6l6.4 5c1.5-4.6 5.8-8.1 10.4-8.1z"/><path fill="#4285F4" d="M40.5 24.5c0-1.3-.1-2.3-.4-3.5H24v7.3h9.4c-.4 2.2-1.6 4-3.4 5.3l5.3 4.1c3.1-2.9 5.2-7.2 5.2-13.2z"/><path fill="#FBBC05" d="M13.6 22.6c-.4 1.2-.6 2.5-.6 3.9s.2 2.7.6 3.9l-6.4 5C5.8 32.7 5 29.5 5 26s.8-6.7 2.2-9.4l6.4 6z"/><path fill="#34A853" d="M24 41c5 0 9.2-1.7 12.3-4.5l-5.3-4.1c-1.6 1.1-3.8 1.8-7 1.8-4.6 0-8.8-3.4-10.4-8.1l-6.4 5C10.1 36.7 16.5 41 24 41z"/></svg>`,

  ig: `<svg viewBox="0 0 48 48" class="w-full h-full"><defs><radialGradient id="igG" cx="20%" cy="110%" r="130%"><stop offset="0%" stop-color="#fdf497"/><stop offset="25%" stop-color="#fdf497"/><stop offset="45%" stop-color="#fd5949"/><stop offset="70%" stop-color="#d6249f"/><stop offset="100%" stop-color="#285AEB"/></radialGradient></defs><rect width="44" height="44" x="2" y="2" rx="11" fill="url(#igG)"/><rect width="24" height="24" x="12" y="12" rx="7" fill="none" stroke="#FFF" stroke-width="2.5"/><circle cx="24" cy="24" r="5" fill="none" stroke="#FFF" stroke-width="2.5"/><circle cx="30.5" cy="17.5" r="1.5" fill="#FFF"/></svg>`,

  tiktok: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#010101"/><path fill="#25F4EE" d="M29 12.2c1.7 1.9 4 3 6.5 3.1v4.8c-2.4 0-4.6-.7-6.5-1.9v10.3c0 5-4.1 9-9.1 9s-9.1-4-9.1-9 4.1-9.1 9.1-9.1c.6 0 1.2.1 1.8.2v5c-.6-.2-1.2-.3-1.8-.3-2.3 0-4.1 1.8-4.1 4.1s1.8 4.1 4.1 4.1 4.1-1.8 4.1-4.1V7.5h5.1c0 1.7 0 3.3 0 4.7z"/><path fill="#FE2C55" d="M30 11.2c1.7 1.9 4 3 6.5 3.1v4.8c-2.4 0-4.6-.7-6.5-1.9v10.3c0 5-4.1 9-9.1 9s-9.1-4-9.1-9 4.1-9.1 9.1-9.1c.6 0 1.2.1 1.8.2v5c-.6-.2-1.2-.3-1.8-.3-2.3 0-4.1 1.8-4.1 4.1s1.8 4.1 4.1 4.1 4.1-1.8 4.1-4.1V6.5h5.1c0 1.7 0 3.3 0 4.7z"/></svg>`,

  discord: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#5865F2"/><path fill="#FFF" d="M32.5 15.5c-2.3-1.1-4.8-1.8-7.3-1.9-.3.6-.7 1.4-1 2-2.7-.4-5.3-.4-8 0-.3-.6-.7-1.4-1-2-2.6.2-5 1-7.3 1.9-4.7 7-6 13.8-5.3 20.5 3.1 2.3 6.1 3.7 9 4.6.7-1 1.4-2.1 1.9-3.2-1.1-.4-2.1-1-3-1.7.3-.2.5-.4.7-.6 5.8 2.7 12.1 2.7 17.8 0 .3.2.5.4.7.6-1 .7-2 1.2-3.1 1.7.6 1.1 1.2 2.2 1.9 3.2 2.9-.9 5.9-2.3 9-4.6.8-7.7-.8-14.5-5.3-20.5zm-14 15c-1.7 0-3.1-1.6-3.1-3.5s1.4-3.5 3.1-3.5c1.8 0 3.2 1.6 3.1 3.5 0 1.9-1.3 3.5-3.1 3.5zm11 0c-1.7 0-3.1-1.6-3.1-3.5s1.4-3.5 3.1-3.5 3.2 1.6 3.1 3.5c0 1.9-1.4 3.5-3.1 3.5z"/></svg>`,

  x: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#000"/><path fill="#FFF" d="M28.4 12h3.9l-8.5 9.7 10 13.3h-7.8l-6.1-8-7 8H9l9.1-10.4L8.5 12h8l5.5 7.3 6.4-7.3zm-1.4 20.7h2.2L15.2 14.2h-2.3l14.1 18.5z"/></svg>`,

  tinder: `<svg viewBox="0 0 48 48" class="w-full h-full"><defs><linearGradient id="tnd" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FD297B"/><stop offset="100%" stop-color="#FF5864"/></linearGradient></defs><rect width="44" height="44" x="2" y="2" rx="10" fill="url(#tnd)"/><path fill="#FFF" d="M26.2 11c-.3 1.3-.2 2.6.2 3.8.4 1.1 1.2 2.2 1.6 3.4 1.1 3.2-.2 6.7-3 8.3-2.1 1.2-4.8 1-6.7-.4 2.8-.2 4.4-2.1 4.5-4.4.1-1.2-.4-2.3-.9-3.4-.6-1.4-1.2-2.9-1.2-4.5 0-.8.1-1.6.4-2.4C17.2 13.6 13 18.8 13 25c0 6.6 5.4 12 12 12s12-5.4 12-12c0-5.8-4.4-10.8-10.8-14z"/></svg>`,

  msft: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#1e293b"/><path fill="#F25022" d="M12 12h11v11H12z"/><path fill="#7FBA00" d="M25 12h11v11H25z"/><path fill="#00A4EF" d="M12 25h11v11H12z"/><path fill="#FFB900" d="M25 25h11v11H25z"/></svg>`,

  claude: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#D97757"/><path fill="#FFF" d="M24 11l2.5 8.2 8.5-2.2-5.4 6.8 7.4 4.5-8.4 2.4 2.2 8.3-6.8-5.3-4.5 7.3-2.4-8.4-8.3 2.2 5.3-6.8-7.3-4.5 8.4-2.4-2.2-8.3 6.8 5.3z"/></svg>`,

  uber: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#000"/><text x="24" y="29" fill="#FFF" font-family="sans-serif" font-weight="900" font-size="13" text-anchor="middle" letter-spacing="-0.5">Uber</text></svg>`,

  bumble: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#FFC629"/><path fill="#111" d="M24 13l9 5v12l-9 5-9-5V18z m-5 6.5h10v2H19z m2 4h6v2h-6z m-1 4h8v2h-8z"/></svg>`,

  steam: `<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="44" height="44" x="2" y="2" rx="10" fill="#171a21"/><path fill="#c7d5e0" d="M24 9C15.7 9 9 15.7 9 24c0 6.6 4.3 12.2 10.3 14.2l3.4-5c-.7-.3-1.4-.8-1.9-1.5l-5.6 2.3c-.2-.6-.3-1.3-.3-2 0-3.3 2.7-6 6-6 .5 0 1 .1 1.5.2l3.2-4.7c0-.2-.1-.5-.1-.7 0-3.9 3.1-7 7-7s7 3.1 7 7-3.1 7-7 7c-.2 0-.4 0-.6-.1l-4.7 3.2c.1.5.2 1 .2 1.6 0 3.3-2.7 6-6 6-.5 0-.9-.1-1.4-.2l-2.4 3.5c2 .7 4.1 1.1 6.4 1.1 8.3 0 15-6.7 15-15s-6.7-15-15-15zm8.5 12c1.9 0 3.5 1.6 3.5 3.5s-1.6 3.5-3.5 3.5-3.5-1.6-3.5-3.5 1.6-3.5 3.5-3.5z"/></svg>`
};

const countryRates = {
  'US': { name: 'United States', flag: '🇺🇸', code: '+1', mult: 1.0 },
  'GB': { name: 'United Kingdom', flag: '🇬🇧', code: '+44', mult: 0.95 },
  'NG': { name: 'Nigeria', flag: '🇳🇬', code: '+234', mult: 0.55 },
  'KE': { name: 'Kenya', flag: '🇰🇪', code: '+254', mult: 0.60 },
  'DE': { name: 'Germany', flag: '🇩🇪', code: '+49', mult: 1.10 },
  'NL': { name: 'Netherlands', flag: '🇳🇱', code: '+31', mult: 1.05 },
  'BR': { name: 'Brazil', flag: '🇧🇷', code: '+55', mult: 0.70 },
  'IN': { name: 'India', flag: '🇮🇳', code: '+91', mult: 0.50 }
};

const servicesData = [
  { id: 'wa', name: 'WhatsApp', category: 'messaging', basePrice: 0.85, rate: '99.4%', stock: 2450, popular: true },
  { id: 'tg', name: 'Telegram', category: 'messaging', basePrice: 0.65, rate: '99.1%', stock: 1820, popular: true },
  { id: 'openai', name: 'OpenAI / ChatGPT', category: 'ai', basePrice: 0.95, rate: '98.8%', stock: 940, popular: true },
  { id: 'google', name: 'Google / Gmail', category: 'social', basePrice: 0.70, rate: '99.6%', stock: 3100, popular: true },
  { id: 'ig', name: 'Instagram', category: 'social', basePrice: 0.55, rate: '98.2%', stock: 1200, popular: false },
  { id: 'tiktok', name: 'TikTok', category: 'social', basePrice: 0.60, rate: '97.9%', stock: 890, popular: false },
  { id: 'discord', name: 'Discord', category: 'social', basePrice: 0.50, rate: '98.5%', stock: 1450, popular: false },
  { id: 'x', name: 'X / Twitter', category: 'social', basePrice: 0.65, rate: '97.5%', stock: 780, popular: false },
  { id: 'tinder', name: 'Tinder', category: 'dating', basePrice: 1.10, rate: '96.8%', stock: 520, popular: false },
  { id: 'msft', name: 'Microsoft', category: 'social', basePrice: 0.50, rate: '99.2%', stock: 2100, popular: false },
  { id: 'claude', name: 'Claude / Anthropic', category: 'ai', basePrice: 1.20, rate: '98.1%', stock: 430, popular: true },
  { id: 'uber', name: 'Uber / Rides', category: 'messaging', basePrice: 0.75, rate: '97.2%', stock: 610, popular: false },
  { id: 'bumble', name: 'Bumble', category: 'dating', basePrice: 1.15, rate: '96.4%', stock: 380, popular: false },
  { id: 'steam', name: 'Steam', category: 'social', basePrice: 0.50, rate: '98.9%', stock: 1100, popular: false }
];

window.setCategory = function(cat, btnElement) {
  currentCategory = cat;
  document.querySelectorAll('.cat-pill').forEach(b => {
    b.className = 'cat-pill px-4 py-1.5 rounded-full text-xs font-bold bg-white/5 text-slate-300 hover:text-white hover:bg-white/10 transition-all whitespace-nowrap border border-white/5';
  });

  if (btnElement) {
    btnElement.className = 'cat-pill active px-4 py-1.5 rounded-full text-xs font-bold bg-blue-600 text-white shadow-lg shadow-blue-500/25 transition-all whitespace-nowrap';
  }
  renderServices();
};

window.onCountryChange = function(countryKey) {
  renderServices();
  const cData = countryRates[countryKey] || countryRates['US'];
  showToast(`Switched to ${cData.flag} ${cData.name} (${cData.code})`, 'info');
};

function renderServices() {
  const grid = document.getElementById('services-grid');
  if (!grid) return;

  const countryKey = document.getElementById('country-select')?.value || 'US';
  const cData = countryRates[countryKey] || countryRates['US'];

  const filtered = servicesData.filter(s => {
    if (currentCategory === 'all') return true;
    return s.category === currentCategory;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-12 text-center text-slate-400">
        <i class="ph ph-magnifying-glass text-3xl mb-2 text-slate-500"></i>
        <p class="font-bold text-sm">No services found in this category.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(s => {
    const finalPrice = Math.max(0.25, (s.basePrice * cData.mult)).toFixed(2);
    const stockCount = Math.floor(s.stock * (cData.mult > 0.8 ? 1 : 0.7));
    const svgLogo = brandLogos[s.id] || `<div class="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center font-bold text-blue-400 text-xs">${s.name.substring(0,2)}</div>`;

    return `
      <div class="portal-card p-4 rounded-xl flex items-center justify-between group hover:border-blue-500/50 hover:bg-white/[0.08] transition-all duration-200">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 flex-shrink-0 drop-shadow-md group-hover:scale-105 transition-transform flex items-center justify-center">
            ${svgLogo}
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-white text-sm">${s.name}</h4>
              ${s.popular ? '<span class="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">Hot</span>' : ''}
            </div>
            <div class="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
              <span class="font-mono text-slate-300">${cData.flag} ${cData.code}</span>
              <span>•</span>
              <span class="text-emerald-400 font-mono">${s.rate}</span>
              <span>•</span>
              <span class="text-slate-500 font-mono">${stockCount} pcs</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div class="text-right">
            <div class="text-[10px] text-slate-400 uppercase font-semibold">Price</div>
            <div class="font-mono font-bold text-blue-300 text-sm">$${finalPrice}</div>
          </div>
          <button onclick="handleBuyService('${s.id}', '${s.name}', ${finalPrice})" class="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 active:scale-95 transition-all">
            Get Number
          </button>
        </div>
      </div>
    `;
  }).join('');
}

window.handleBuyService = async function(serviceId, serviceName, price) {
  if (!authToken) {
    openAuthModal('login');
    showToast('Please sign in to order non-VoIP numbers.', 'info');
    return;
  }

  if (currentUser && currentUser.balance < price) {
    openDepositModal();
    showToast(`Insufficient balance ($${currentUser.balance.toFixed(2)}). Please top up.`, 'error');
    return;
  }

  const country = document.getElementById('country-select')?.value.toLowerCase() || 'us';

  try {
    showToast(`Allocating clean ${serviceName} line...`, 'info');
    const res = await fetch(`${API_BASE}/orders/buy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ service: serviceId, country })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to acquire line');

    showToast(`Number assigned: ${data.order.phone_number}`, 'success');
    await refreshUserProfile();
    startPollingActiveOrders();
    document.getElementById('active-orders-section')?.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    showToast(err.message, 'error');
  }
};

async function checkAuth() {
  if (!authToken) {
    renderLoggedOutNav();
    return;
  }
  try {
    await refreshUserProfile();
    startPollingActiveOrders();
  } catch (e) {
    logout();
  }
}

async function refreshUserProfile() {
  if (!authToken) return;
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { 'Authorization': `Bearer ${authToken}` }
  });
  if (!res.ok) throw new Error('Session expired');
  currentUser = await res.json();
  renderLoggedInNav(currentUser);
}

function renderLoggedInNav(user) {
  const container = document.getElementById('nav-auth-container');
  if (!container) return;
  container.innerHTML = `
    <div class="flex items-center gap-2 whitespace-nowrap">
      <button onclick="openDepositModal()" class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 font-mono text-xs font-bold hover:bg-blue-500/20 transition-all">
        <i class="ph ph-wallet text-sm text-blue-400"></i>
        <span>$${user.balance.toFixed(2)}</span>
        <i class="ph ph-plus-circle text-blue-400"></i>
      </button>
      <div class="text-xs text-slate-300 hidden md:block font-medium truncate max-w-[120px]">${user.email}</div>
      <button onclick="logout()" title="Sign Out" class="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-rose-400 border border-white/10 transition-colors">
        <i class="ph ph-sign-out text-base"></i>
      </button>
    </div>
  `;
}

function renderLoggedOutNav() {
  const container = document.getElementById('nav-auth-container');
  if (!container) return;
  container.innerHTML = `
    <div class="flex items-center gap-2 whitespace-nowrap">
      <button onclick="openAuthModal('login')" class="px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all">
        Sign In
      </button>
      <button onclick="openAuthModal('register')" class="btn-blue-pill px-4 py-1.5 rounded-full text-xs font-bold text-white shadow-md shadow-blue-500/20 active:scale-95 transition-all">
        Get Started
      </button>
    </div>
  `;
}

function startPollingActiveOrders() {
  if (activePollingInterval) clearInterval(activePollingInterval);
  fetchActiveOrders();
  activePollingInterval = setInterval(fetchActiveOrders, 3000);
}

async function fetchActiveOrders() {
  if (!authToken) return;
  try {
    const res = await fetch(`${API_BASE}/orders/active`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (!res.ok) return;
    const data = await res.json();
    renderActiveOrders(data.orders || []);
  } catch (err) {
    console.error('Polling error:', err);
  }
}

function renderActiveOrders(orders) {
  const container = document.getElementById('active-orders-container');
  const section = document.getElementById('active-orders-section');
  if (!container) return;

  if (orders.length === 0) {
    if (section) section.classList.add('hidden');
    return;
  }
  if (section) section.classList.remove('hidden');

  container.innerHTML = orders.map(ord => {
    const expiresAt = new Date(ord.expires_at).getTime();
    const now = Date.now();
    const remainingSec = Math.max(0, Math.floor((expiresAt - now) / 1000));
    const mins = Math.floor(remainingSec / 60);
    const secs = remainingSec % 60;
    const timeFormatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    const hasOtp = !!ord.sms_code;

    return `
      <div class="portal-card p-4 rounded-xl border border-blue-500/30 bg-slate-900/60 shadow-xl mb-3">
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <span class="font-bold text-white uppercase text-sm">${ord.service}</span>
            <span class="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-mono">${ord.country.toUpperCase()}</span>
          </div>
          <div class="text-xs text-amber-400 font-mono flex items-center gap-1">
            <i class="ph ph-timer"></i> ${timeFormatted}
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div class="p-2.5 rounded-lg bg-black/40 border border-white/5 flex items-center justify-between">
            <span class="font-mono font-bold text-white">${ord.phone_number}</span>
            <button onclick="copyToClipboard('${ord.phone_number}')" class="text-blue-400 hover:text-blue-300"><i class="ph ph-copy"></i></button>
          </div>
          <div class="p-2.5 rounded-lg ${hasOtp ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'bg-black/40 text-blue-400 animate-pulse'} border border-white/5 flex items-center justify-between">
            <span>${hasOtp ? ord.sms_code : 'Waiting for SMS...'}</span>
            ${hasOtp ? `<button onclick="copyToClipboard('${ord.sms_code}')"><i class="ph ph-copy"></i></button>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

window.openAuthModal = function(tab = 'login') {
  const modal = document.getElementById('auth-modal');
  if (modal) modal.classList.remove('hidden');
  switchAuthTab(tab);
};

window.closeAuthModal = function() {
  document.getElementById('auth-modal')?.classList.add('hidden');
};

window.switchAuthTab = function(tab) {
  const loginTab = document.getElementById('tab-login');
  const regTab = document.getElementById('tab-register');
  const loginForm = document.getElementById('form-login');
  const regForm = document.getElementById('form-register');

  if (tab === 'login') {
    loginTab?.classList.add('border-blue-500', 'text-blue-400');
    loginTab?.classList.remove('border-transparent', 'text-slate-400');
    regTab?.classList.remove('border-blue-500', 'text-blue-400');
    regTab?.classList.add('border-transparent', 'text-slate-400');
    loginForm?.classList.remove('hidden');
    regForm?.classList.add('hidden');
  } else {
    regTab?.classList.add('border-blue-500', 'text-blue-400');
    regTab?.classList.remove('border-transparent', 'text-slate-400');
    loginTab?.classList.remove('border-blue-500', 'text-blue-400');
    loginTab?.classList.add('border-transparent', 'text-slate-400');
    regForm?.classList.remove('hidden');
    loginForm?.classList.add('hidden');
  }
};

window.handleLoginSubmit = async function(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');

    authToken = data.token;
    localStorage.setItem('auth_token', authToken);
    currentUser = data.user;
    closeAuthModal();
    renderLoggedInNav(currentUser);
    startPollingActiveOrders();
    showToast('Signed in successfully!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
};

window.handleRegisterSubmit = async function(e) {
  e.preventDefault();
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');

    authToken = data.token;
    localStorage.setItem('auth_token', authToken);
    currentUser = data.user;
    closeAuthModal();
    renderLoggedInNav(currentUser);
    startPollingActiveOrders();
    showToast('Account created with $1.00 starting balance!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
};

window.logout = function() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('auth_token');
  if (activePollingInterval) clearInterval(activePollingInterval);
  renderLoggedOutNav();
  document.getElementById('active-orders-section')?.classList.add('hidden');
  showToast('Signed out.', 'info');
};

window.openDepositModal = function() {
  if (!authToken) { openAuthModal('login'); return; }
  document.getElementById('deposit-modal')?.classList.remove('hidden');
};

window.closeDepositModal = function() {
  document.getElementById('deposit-modal')?.classList.add('hidden');
};

window.handleDeposit = async function(amount) {
  try {
    const res = await fetch(`${API_BASE}/wallet/deposit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ amount })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Deposit failed');

    showToast(`Deposited $${amount.toFixed(2)}!`, 'success');
    closeDepositModal();
    await refreshUserProfile();
  } catch (err) {
    showToast(err.message, 'error');
  }
};

window.copyToClipboard = function(text) {
  navigator.clipboard.writeText(text);
  showToast('Copied to clipboard!', 'success');
};

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `flex items-center gap-2 px-4 py-2.5 rounded-xl border shadow-xl backdrop-blur-md text-xs font-bold ${type === 'success' ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500/40' : type === 'error' ? 'bg-rose-950/90 text-rose-200 border-rose-500/40' : 'bg-slate-900/90 text-blue-200 border-blue-500/40'}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  renderServices();
  checkAuth();
});

if (document.readyState !== 'loading') {
  renderServices();
  checkAuth();
}
