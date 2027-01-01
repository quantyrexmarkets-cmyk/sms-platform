const USD_TO_NGN = 1550;
// AuthKel Portal - Real-Time Engine with Brandfetch Official Brand CDN
const API_BASE = '/api';
let authToken = localStorage.getItem('auth_token') || null;
let currentUser = null;
let activePollingInterval = null;
let currentCategory = 'all';

// Multi-Country Matrix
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

// Services with Official Domains for Brandfetch CDN
const servicesData = [
  { id: 'wa', name: 'WhatsApp', domain: 'whatsapp.com', category: 'messaging', basePrice: 0.85, rate: '99.4%', stock: 2450, popular: true },
  { id: 'tg', name: 'Telegram', domain: 'telegram.org', category: 'messaging', basePrice: 0.65, rate: '99.1%', stock: 1820, popular: true },
  { id: 'openai', name: 'OpenAI / ChatGPT', domain: 'openai.com', category: 'ai', basePrice: 0.95, rate: '98.8%', stock: 940, popular: true },
  { id: 'google', name: 'Google / Gmail', domain: 'google.com', category: 'social', basePrice: 0.70, rate: '99.6%', stock: 3100, popular: true },
  { id: 'ig', name: 'Instagram', domain: 'instagram.com', category: 'social', basePrice: 0.55, rate: '98.2%', stock: 1200, popular: false },
  { id: 'tiktok', name: 'TikTok', domain: 'tiktok.com', category: 'social', basePrice: 0.60, rate: '97.9%', stock: 890, popular: false },
  { id: 'discord', name: 'Discord', domain: 'discord.com', category: 'social', basePrice: 0.50, rate: '98.5%', stock: 1450, popular: false },
  { id: 'x', name: 'X / Twitter', domain: 'x.com', category: 'social', basePrice: 0.65, rate: '97.5%', stock: 780, popular: false },
  { id: 'tinder', name: 'Tinder', domain: 'tinder.com', category: 'dating', basePrice: 1.10, rate: '96.8%', stock: 520, popular: false },
  { id: 'msft', name: 'Microsoft', domain: 'microsoft.com', category: 'social', basePrice: 0.50, rate: '99.2%', stock: 2100, popular: false },
  { id: 'claude', name: 'Claude / Anthropic', domain: 'anthropic.com', category: 'ai', basePrice: 1.20, rate: '98.1%', stock: 430, popular: true },
  { id: 'uber', name: 'Uber / Rides', domain: 'uber.com', category: 'messaging', basePrice: 0.75, rate: '97.2%', stock: 610, popular: false },
  { id: 'bumble', name: 'Bumble', domain: 'bumble.com', category: 'dating', basePrice: 1.15, rate: '96.4%', stock: 380, popular: false },
  { id: 'steam', name: 'Steam', domain: 'steampowered.com', category: 'social', basePrice: 0.50, rate: '98.9%', stock: 1100, popular: false }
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
    const ngnPrice = Math.round(Number(finalPrice) * USD_TO_NGN);
    const brandfetchUrl = `https://cdn.brandfetch.io/domain/${s.domain}/w/400/h/400?c=1id_Qq7SAlGjO-33jE5`;

    return `
      <div class="portal-card p-3.5 sm:p-4 rounded-2xl flex items-center justify-between hover:border-blue-500/40 hover:bg-white/[0.06] transition-all duration-200">
        <!-- Left: Crisp Logo + Title & Status -->
        <div class="flex items-center gap-3.5 min-w-0">
          <div class="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center flex-shrink-0 p-2 overflow-hidden shadow-inner">
            <img src="${brandfetchUrl}"
                 alt="${s.name}"
                 class="w-full h-full object-contain rounded-md"
                 loading="lazy"
                 onerror="this.onerror=null;this.src='https://icons.duckduckgo.com/ip3/${s.domain}.ico';" />
          </div>
          <div class="truncate">
            <div class="flex items-center gap-2">
              <h4 class="font-bold text-white text-sm tracking-tight truncate">${s.name}</h4>
              ${s.popular ? '<span class="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">Hot</span>' : ''}
            </div>
            <div class="flex items-center gap-2 text-xs mt-1">
              <span class="inline-flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                In Stock
              </span>
              <span class="text-slate-600">•</span>
              <span class="text-[11px] text-slate-400 font-medium">Non-VoIP</span>
            </div>
          </div>
        </div>

        <!-- Right: NGN Price Tag + Base USD & Get Button -->
        <div class="flex items-center gap-3 flex-shrink-0 pl-2">
          <div class="text-right">
            <div class="font-mono font-black text-emerald-400 text-sm sm:text-base leading-tight">₦${ngnPrice.toLocaleString()}</div>
            <div class="text-[10px] text-slate-400 font-mono mt-0.5">$${finalPrice}</div>
          </div>
          <button onclick="handleBuyService('${s.id}', '${s.name}', ${finalPrice})" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 active:scale-95 transition-all">
            Get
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
