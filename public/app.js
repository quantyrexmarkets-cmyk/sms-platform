// AuthKel Portal - Real-Time Platform & OTP Engine
const API_BASE = '/api';
let authToken = localStorage.getItem('auth_token') || null;
let currentUser = null;
let activePollingInterval = null;
let currentCategory = 'all';

// Multi-Country Pricing & Rate Matrix
const countryRates = {
  'US': { name: 'United States', flag: '🇺🇸', code: '+1', mult: 1.0, carrier: 'T-Mobile / AT&T' },
  'GB': { name: 'United Kingdom', flag: '🇬🇧', code: '+44', mult: 0.95, carrier: 'Vodafone / EE' },
  'NG': { name: 'Nigeria', flag: '🇳🇬', code: '+234', mult: 0.55, carrier: 'MTN / Airtel' },
  'KE': { name: 'Kenya', flag: '🇰🇪', code: '+254', mult: 0.60, carrier: 'Safaricom' },
  'DE': { name: 'Germany', flag: '🇩🇪', code: '+49', mult: 1.10, carrier: 'Telekom / O2' },
  'NL': { name: 'Netherlands', flag: '🇳🇱', code: '+31', mult: 1.05, carrier: 'KPN' },
  'BR': { name: 'Brazil', flag: '🇧🇷', code: '+55', mult: 0.70, carrier: 'Vivo / Claro' },
  'IN': { name: 'India', flag: '🇮🇳', code: '+91', mult: 0.50, carrier: 'Jio / Airtel' }
};

// Master Services Catalog
const servicesData = [
  { id: 'wa', name: 'WhatsApp', icon: 'ph-whatsapp-logo', category: 'messaging', basePrice: 0.85, rate: '99.4%', stock: 2450, popular: true },
  { id: 'tg', name: 'Telegram', icon: 'ph-telegram-logo', category: 'messaging', basePrice: 0.65, rate: '99.1%', stock: 1820, popular: true },
  { id: 'openai', name: 'OpenAI / ChatGPT', icon: 'ph-sparkle', category: 'ai', basePrice: 0.95, rate: '98.8%', stock: 940, popular: true },
  { id: 'google', name: 'Google / Gmail', icon: 'ph-google-logo', category: 'social', basePrice: 0.70, rate: '99.6%', stock: 3100, popular: true },
  { id: 'ig', name: 'Instagram', icon: 'ph-instagram-logo', category: 'social', basePrice: 0.55, rate: '98.2%', stock: 1200, popular: false },
  { id: 'tiktok', name: 'TikTok', icon: 'ph-tiktok-logo', category: 'social', basePrice: 0.60, rate: '97.9%', stock: 890, popular: false },
  { id: 'discord', name: 'Discord', icon: 'ph-discord-logo', category: 'social', basePrice: 0.50, rate: '98.5%', stock: 1450, popular: false },
  { id: 'x', name: 'X / Twitter', icon: 'ph-x-logo', category: 'social', basePrice: 0.65, rate: '97.5%', stock: 780, popular: false },
  { id: 'tinder', name: 'Tinder', icon: 'ph-heart', category: 'dating', basePrice: 1.10, rate: '96.8%', stock: 520, popular: false },
  { id: 'msft', name: 'Microsoft', icon: 'ph-windows-logo', category: 'social', basePrice: 0.50, rate: '99.2%', stock: 2100, popular: false },
  { id: 'claude', name: 'Claude / Anthropic', icon: 'ph-brain', category: 'ai', basePrice: 1.20, rate: '98.1%', stock: 430, popular: true },
  { id: 'uber', name: 'Uber / Rides', icon: 'ph-car', category: 'messaging', basePrice: 0.75, rate: '97.2%', stock: 610, popular: false },
  { id: 'bumble', name: 'Bumble', icon: 'ph-chat-circle-dots', category: 'dating', basePrice: 1.15, rate: '96.4%', stock: 380, popular: false },
  { id: 'steam', name: 'Steam', icon: 'ph-game-controller', category: 'social', basePrice: 0.50, rate: '98.9%', stock: 1100, popular: false }
];

document.addEventListener('DOMContentLoaded', () => {
  renderServices();
  setupLiveListeners();
  checkAuth();
});

// Render Dynamic Grid
function renderServices() {
  const grid = document.getElementById('services-grid') || document.querySelector('[data-services-grid]');
  if (!grid) return;

  const countryKey = document.getElementById('country-select')?.value || 'US';
  const cData = countryRates[countryKey] || countryRates['US'];
  const searchTerm = (document.getElementById('service-search')?.value || '').toLowerCase().trim();

  const filtered = servicesData.filter(s => {
    const matchesCat = (currentCategory === 'all' || s.category === currentCategory || (currentCategory === 'ai' && s.category === 'ai'));
    const matchesSearch = s.name.toLowerCase().includes(searchTerm) || s.category.toLowerCase().includes(searchTerm);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-12 text-center text-slate-400">
        <i class="ph ph-magnifying-glass text-4xl mb-2 text-slate-500"></i>
        <p class="font-bold text-sm">No platforms found for "${searchTerm}".</p>
        <p class="text-xs text-slate-500 mt-1">Try switching category or search term.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(s => {
    const finalPrice = Math.max(0.25, (s.basePrice * cData.mult)).toFixed(2);
    const stockCount = Math.floor(s.stock * (cData.mult > 0.8 ? 1 : 0.7));

    return `
      <div class="portal-card p-4 rounded-xl flex items-center justify-between group hover:border-sky-500/50 hover:bg-white/[0.07] transition-all duration-200">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 text-xl group-hover:scale-110 transition-transform">
            <i class="ph ${s.icon}"></i>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h4 class="font-bold text-white text-sm">${s.name}</h4>
              ${s.popular ? '<span class="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">Hot</span>' : ''}
            </div>
            <div class="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
              <span>${cData.flag} ${cData.code}</span>
              <span>•</span>
              <span class="text-emerald-400 font-mono">${s.rate} success</span>
              <span>•</span>
              <span class="text-slate-500 font-mono">${stockCount} pcs</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div class="text-right">
            <div class="text-[11px] text-slate-400 font-medium">Price</div>
            <div class="font-mono font-bold text-sky-300 text-sm">$${finalPrice}</div>
          </div>
          <button onclick="handleBuyService('${s.id}', '${s.name}', ${finalPrice})" class="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs shadow-md shadow-sky-500/20 active:scale-95 transition-all">
            Get Number
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Live Listeners for Real-Time UI
function setupLiveListeners() {
  // Category Pill Buttons
  document.querySelectorAll('.cat-btn, [data-category]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.cat-btn, [data-category]').forEach(b => {
        b.classList.remove('bg-sky-500', 'text-white', 'shadow-lg', 'shadow-sky-500/25', 'bg-blue-600');
        b.classList.add('bg-white/5', 'text-slate-300');
      });
      btn.classList.add('bg-sky-500', 'text-white', 'shadow-lg', 'shadow-sky-500/25');
      btn.classList.remove('bg-white/5', 'text-slate-300');

      currentCategory = btn.dataset.category || btn.textContent.toLowerCase().trim();
      if (currentCategory.includes('all')) currentCategory = 'all';
      else if (currentCategory.includes('message') || currentCategory.includes('chat')) currentCategory = 'messaging';
      else if (currentCategory.includes('social')) currentCategory = 'social';
      else if (currentCategory.includes('ai')) currentCategory = 'ai';
      else if (currentCategory.includes('dating')) currentCategory = 'dating';

      renderServices();
    });
  });

  // Country Selector Change
  const countrySelect = document.getElementById('country-select');
  if (countrySelect) {
    countrySelect.addEventListener('change', () => {
      renderServices();
      const sel = countryRates[countrySelect.value] || countryRates['US'];
      showToast(`Switched inventory to ${sel.flag} ${sel.name} (${sel.code})`, 'info');
    });
  }

  // Instant Search
  const searchInput = document.getElementById('service-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => renderServices());
  }
}

// Purchase Handler
async function handleBuyService(serviceId, serviceName, price) {
  if (!authToken) {
    openAuthModal('login');
    showToast('Please sign in to order non-VoIP numbers.', 'info');
    return;
  }

  if (currentUser && currentUser.balance < price) {
    openDepositModal();
    showToast(`Insufficient balance ($${currentUser.balance.toFixed(2)}). Please top up at least $${(price - currentUser.balance).toFixed(2)}.`, 'error');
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
    if (!res.ok) {
      throw new Error(data.error || 'Failed to acquire line');
    }

    showToast(`Number assigned: ${data.order.phone_number}`, 'success');
    await refreshUserProfile();
    startPollingActiveOrders();
    
    document.getElementById('active-orders-section')?.scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// Check JWT Auth State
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
      <button onclick="openDepositModal()" class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-300 font-mono text-xs font-bold hover:bg-sky-500/20 transition-all">
        <i class="ph ph-wallet text-sm text-sky-400"></i>
        <span>$${user.balance.toFixed(2)}</span>
        <i class="ph ph-plus-circle text-sky-400"></i>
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
      <button onclick="openAuthModal('register')" class="btn-blue-pill px-4 py-1.5 rounded-full text-xs font-bold text-white shadow-md shadow-sky-500/20 active:scale-95 transition-all">
        Get Started
      </button>
    </div>
  `;
}

// Active Orders & OTP Polling Engine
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
      <div class="portal-card p-5 rounded-2xl border border-sky-500/30 bg-slate-900/60 shadow-xl relative overflow-hidden">
        <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 text-xl font-bold">
              <i class="ph ph-device-mobile"></i>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-bold text-white text-base uppercase">${ord.service}</span>
                <span class="text-xs px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-mono">${ord.country.toUpperCase()}</span>
              </div>
              <div class="text-xs text-slate-400 font-mono">Order #${ord.id} • $${ord.price.toFixed(2)}</div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <div class="px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-xs flex items-center gap-1.5">
              <i class="ph ph-timer animate-spin"></i>
              <span>${timeFormatted}</span>
            </div>
            ${!hasOtp ? `
              <button onclick="handleCancelOrder(${ord.id})" class="px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition-all">
                Cancel & Refund
              </button>
            ` : ''}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl bg-black/40 border border-white/5">
          <div>
            <div class="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Virtual Phone Number</div>
            <div class="flex items-center justify-between bg-white/5 px-3 py-2 rounded-lg border border-white/5">
              <span class="font-mono text-base font-bold text-white select-all">${ord.phone_number}</span>
              <button onclick="copyToClipboard('${ord.phone_number}', 'Phone number copied!')" class="text-sky-400 hover:text-sky-300 text-sm p-1">
                <i class="ph ph-copy"></i>
              </button>
            </div>
          </div>

          <div>
            <div class="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Incoming Verification Code</div>
            <div class="flex items-center justify-between ${hasOtp ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 animate-pulse' : 'bg-white/5 border-white/5 text-slate-400'} px-3 py-2 rounded-lg border">
              <span class="font-mono text-base font-bold select-all tracking-wider">
                ${hasOtp ? ord.sms_code : '<span class="text-xs text-sky-400 animate-pulse flex items-center gap-1.5"><i class="ph ph-spinner animate-spin"></i> Waiting for SMS...</span>'}
              </span>
              ${hasOtp ? `
                <button onclick="copyToClipboard('${ord.sms_code}', 'OTP Code copied!')" class="text-emerald-400 hover:text-emerald-300 text-sm p-1">
                  <i class="ph ph-copy font-bold"></i>
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Cancel & Refund
async function handleCancelOrder(orderId) {
  if (!confirm('Are you sure you want to cancel this order? The full amount will be refunded immediately.')) return;

  try {
    const res = await fetch(`${API_BASE}/orders/${orderId}/cancel`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to cancel order');

    showToast('Order cancelled and fully refunded!', 'success');
    await refreshUserProfile();
    fetchActiveOrders();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// Auth Modal
function openAuthModal(tab = 'login') {
  const modal = document.getElementById('auth-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  switchAuthTab(tab);
}

function closeAuthModal() {
  const modal = document.getElementById('auth-modal');
  if (modal) modal.classList.add('hidden');
}

function switchAuthTab(tab) {
  const loginTab = document.getElementById('tab-login');
  const regTab = document.getElementById('tab-register');
  const loginForm = document.getElementById('form-login');
  const regForm = document.getElementById('form-register');

  if (tab === 'login') {
    loginTab?.classList.add('border-sky-500', 'text-sky-400');
    loginTab?.classList.remove('border-transparent', 'text-slate-400');
    regTab?.classList.remove('border-sky-500', 'text-sky-400');
    regTab?.classList.add('border-transparent', 'text-slate-400');
    loginForm?.classList.remove('hidden');
    regForm?.classList.add('hidden');
  } else {
    regTab?.classList.add('border-sky-500', 'text-sky-400');
    regTab?.classList.remove('border-transparent', 'text-slate-400');
    loginTab?.classList.remove('border-sky-500', 'text-sky-400');
    loginTab?.classList.add('border-transparent', 'text-slate-400');
    regForm?.classList.remove('hidden');
    loginForm?.classList.add('hidden');
  }
}

async function handleLoginSubmit(e) {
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
}

async function handleRegisterSubmit(e) {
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
}

function logout() {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('auth_token');
  if (activePollingInterval) clearInterval(activePollingInterval);
  renderLoggedOutNav();
  const section = document.getElementById('active-orders-section');
  if (section) section.classList.add('hidden');
  showToast('Signed out.', 'info');
}

// Deposit Modal
function openDepositModal() {
  if (!authToken) {
    openAuthModal('login');
    return;
  }
  const modal = document.getElementById('deposit-modal');
  if (modal) modal.classList.remove('hidden');
}

function closeDepositModal() {
  const modal = document.getElementById('deposit-modal');
  if (modal) modal.classList.add('hidden');
}

async function handleDeposit(amount) {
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

    showToast(`Successfully added $${amount.toFixed(2)} to your balance!`, 'success');
    closeDepositModal();
    await refreshUserProfile();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function copyToClipboard(text, msg = 'Copied to clipboard!') {
  navigator.clipboard.writeText(text);
  showToast(msg, 'success');
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const colors = {
    success: 'border-emerald-500/40 bg-emerald-950/80 text-emerald-200',
    error: 'border-rose-500/40 bg-rose-950/80 text-rose-200',
    info: 'border-sky-500/40 bg-slate-900/90 text-sky-200'
  };

  const icons = {
    success: 'ph-check-circle',
    error: 'ph-x-circle',
    info: 'ph-info'
  };

  toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-md transition-all duration-300 transform translate-y-2 opacity-0 text-xs font-bold ${colors[type] || colors.info}`;
  toast.innerHTML = `<i class="ph ${icons[type] || icons.info} text-base"></i><span>${message}</span>`;

  container.appendChild(toast);
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
