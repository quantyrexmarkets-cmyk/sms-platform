// State
let token = localStorage.getItem('sms_token') || null;
let currentUser = null;
let authMode = 'login';
let pollingIntervals = {};

// Services Catalog
const services = [
  { id: 'whatsapp', name: 'WhatsApp', cost: 0.50, icon: 'ph-whatsapp-logo text-emerald-400', desc: 'Instant OTP' },
  { id: 'telegram', name: 'Telegram', cost: 0.40, icon: 'ph-telegram-logo text-sky-400', desc: 'High Stock' },
  { id: 'openai', name: 'OpenAI / GPT', cost: 0.60, icon: 'ph-robot text-teal-400', desc: 'Non-VoIP' },
  { id: 'google', name: 'Google / Gmail', cost: 0.30, icon: 'ph-google-logo text-rose-400', desc: 'Real SIM' },
  { id: 'tiktok', name: 'TikTok', cost: 0.35, icon: 'ph-tiktok-logo text-fuchsia-400', desc: 'Fast Delivery' },
  { id: 'facebook', name: 'Facebook', cost: 0.25, icon: 'ph-facebook-logo text-blue-400', desc: 'Global' }
];

document.addEventListener('DOMContentLoaded', () => {
  renderLandingServices();
  renderAppServices();

  if (token) {
    loadUserProfile();
    loadUserOrders();
  } else {
    showLandingView();
  }
});

// View Controllers
function showLandingView() {
  document.getElementById('landingView').classList.remove('hidden');
  document.getElementById('appDashboardView').classList.add('hidden');
  renderLoggedOutNav();
}

function showDashboardView() {
  document.getElementById('landingView').classList.add('hidden');
  document.getElementById('appDashboardView').classList.remove('hidden');
  renderLoggedInNav();
}

function renderLoggedOutNav() {
  document.getElementById('navUserState').innerHTML = `
    <button onclick="openAuthModal('register')" class="btn-blue-pill text-white font-extrabold text-xs px-4 py-2 rounded-full flex items-center gap-1.5">
      <span>Get Started</span>
      <i class="ph-bold ph-arrow-right"></i>
    </button>
    <button onclick="openAuthModal('login')" class="p-1.5 text-slate-300 hover:text-white transition">
      <i class="ph-bold ph-list text-xl"></i>
    </button>
  `;
}

function renderLoggedInNav() {
  if (!currentUser) return;
  document.getElementById('dashBalance').innerText = `$${currentUser.balance.toFixed(2)}`;
  document.getElementById('navUserState').innerHTML = `
    <div class="flex items-center gap-2 bg-[#050814] border border-white/10 rounded-full px-3 py-1">
      <span class="text-xs font-black text-blue-400 font-mono">$${currentUser.balance.toFixed(2)}</span>
      <button onclick="openDepositModal()" class="text-blue-400 hover:text-blue-300">
        <i class="ph-bold ph-plus-circle text-base"></i>
      </button>
    </div>
    <button onclick="logout()" class="p-1 text-slate-400 hover:text-rose-400 transition" title="Logout">
      <i class="ph-bold ph-sign-out text-lg"></i>
    </button>
  `;
}

// Render Service Cards
function renderLandingServices() {
  const grid = document.getElementById('landingServicesGrid');
  grid.innerHTML = services.map(s => `
    <div onclick="openAuthModal('register')" class="cursor-pointer portal-card hover:border-blue-500/40 rounded-2xl p-4 text-center space-y-2 transition">
      <div class="w-10 h-10 mx-auto rounded-xl bg-[#050814] border border-white/10 flex items-center justify-center text-xl">
        <i class="ph-bold ${s.icon}"></i>
      </div>
      <div>
        <h4 class="font-extrabold text-xs text-white">${s.name}</h4>
        <span class="text-[10px] text-slate-400 block">${s.desc}</span>
      </div>
      <span class="text-[11px] bg-blue-600/15 text-blue-400 border border-blue-500/20 font-mono font-bold px-2 py-0.5 rounded-full inline-block">$${s.cost.toFixed(2)}</span>
    </div>
  `).join('');
}

function renderAppServices() {
  const grid = document.getElementById('appServicesGrid');
  grid.innerHTML = services.map(s => `
    <div class="portal-card rounded-2xl p-3.5 flex flex-col justify-between space-y-3">
      <div>
        <div class="flex items-center justify-between mb-2">
          <div class="w-8 h-8 rounded-lg bg-[#050814] flex items-center justify-center text-lg border border-white/10">
            <i class="ph-bold ${s.icon}"></i>
          </div>
          <span class="text-[11px] font-bold text-blue-400 font-mono">$${s.cost.toFixed(2)}</span>
        </div>
        <h4 class="font-extrabold text-white text-xs">${s.name}</h4>
      </div>
      <button onclick="buyNumber('${s.id}')" class="w-full btn-blue-pill text-white text-[11px] font-extrabold py-2 rounded-xl flex items-center justify-center gap-1">
        Get Number
      </button>
    </div>
  `).join('');
}

// Auth Handlers
function openAuthModal(mode = 'login') {
  authMode = mode;
  switchAuthTab(mode);
  document.getElementById('authModal').classList.remove('hidden');
}

function closeAuthModal() {
  document.getElementById('authModal').classList.add('hidden');
}

function switchAuthTab(mode) {
  authMode = mode;
  const loginTab = document.getElementById('modalTabLogin');
  const regTab = document.getElementById('modalTabRegister');
  const submitBtn = document.getElementById('authSubmitBtn');

  if (mode === 'login') {
    loginTab.className = "flex-1 py-1.5 font-bold text-blue-400 border-b-2 border-blue-500 text-sm transition";
    regTab.className = "flex-1 py-1.5 font-bold text-slate-400 border-b-2 border-transparent text-sm hover:text-slate-200 transition";
    submitBtn.innerText = "Sign In";
  } else {
    regTab.className = "flex-1 py-1.5 font-bold text-blue-400 border-b-2 border-blue-500 text-sm transition";
    loginTab.className = "flex-1 py-1.5 font-bold text-slate-400 border-b-2 border-transparent text-sm hover:text-slate-200 transition";
    submitBtn.innerText = "Create Free Account";
  }
}

document.getElementById('authForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('authEmail').value;
  const password = document.getElementById('authPassword').value;
  const alertBox = document.getElementById('authAlert');
  alertBox.classList.add('hidden');

  const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!data.success) {
      alertBox.innerText = data.error || 'Authentication failed';
      alertBox.classList.remove('hidden');
      return;
    }

    if (authMode === 'register') {
      switchAuthTab('login');
      alertBox.className = "p-3 rounded-xl text-xs bg-blue-500/10 border border-blue-500/30 text-blue-300 font-medium";
      alertBox.innerText = "Account created with $5.00 bonus! Sign in below.";
      alertBox.classList.remove('hidden');
      return;
    }

    token = data.token;
    localStorage.setItem('sms_token', token);
    currentUser = data.user;
    closeAuthModal();
    showDashboardView();
    loadUserOrders();
  } catch (err) {
    alertBox.innerText = 'Network error. Try again.';
    alertBox.classList.remove('hidden');
  }
});

function logout() {
  localStorage.removeItem('sms_token');
  token = null;
  currentUser = null;
  Object.values(pollingIntervals).forEach(clearInterval);
  showLandingView();
}

async function loadUserProfile() {
  try {
    const res = await fetch('/api/auth/me', { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    if (data.success) {
      currentUser = data.user;
      showDashboardView();
    } else {
      logout();
    }
  } catch (err) {
    logout();
  }
}

// Order & Poller Logic
async function buyNumber(service) {
  if (!token) return openAuthModal('login');
  const countrySelect = document.getElementById('countrySelector');
  const country = countrySelect ? countrySelect.value : 'usa';

  try {
    const res = await fetch('/api/numbers/buy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ service, country })
    });
    const data = await res.json();
    if (!data.success) return alert(data.error || 'Purchase failed');

    loadUserProfile();
    loadUserOrders();
  } catch (err) {
    alert('Purchase error');
  }
}

async function loadUserOrders() {
  if (!token) return;
  try {
    const res = await fetch('/api/numbers/my-orders', { headers: { 'Authorization': `Bearer ${token}` } });
    const data = await res.json();
    if (data.success) renderOrders(data.orders);
  } catch (err) {
    console.error(err);
  }
}

function renderOrders(orders) {
  const container = document.getElementById('activeOrdersList');
  if (!orders || orders.length === 0) {
    container.innerHTML = `
      <div class="portal-card rounded-2xl p-6 text-center text-slate-400 text-xs">
        No active orders. Rent a number above!
      </div>
    `;
    return;
  }

  container.innerHTML = orders.map(o => {
    const isPending = o.status === 'PENDING';
    const isReceived = o.status === 'RECEIVED';

    if (isPending && !pollingIntervals[o.id]) startLivePolling(o.id);

    return `
      <div class="portal-card ${isReceived ? 'border-blue-500/50 otp-received' : ''} rounded-2xl p-4 space-y-2.5">
        <div class="flex items-center justify-between text-[11px]">
          <span class="font-extrabold uppercase text-slate-300 font-mono">${o.service} • ${o.country}</span>
          <span class="font-bold px-2 py-0.5 rounded-full font-mono ${
            isReceived ? 'bg-blue-500/20 text-blue-300' : 
            isPending ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'
          }">${o.status}</span>
        </div>

        <div class="flex items-center justify-between bg-[#050814] p-2.5 rounded-xl border border-white/5">
          <span class="text-xs font-black text-white font-mono">${o.phone_number}</span>
          <button onclick="copyToClipboard('${o.phone_number}')" class="text-slate-400 hover:text-blue-400 p-1">
            <i class="ph-bold ph-copy text-base"></i>
          </button>
        </div>

        ${isReceived ? `
          <div class="bg-blue-950/40 border border-blue-500/30 rounded-xl p-2.5 flex items-center justify-between">
            <span class="text-base font-black text-white font-mono">${o.sms_code}</span>
            <button onclick="copyToClipboard('${o.sms_code}')" class="btn-blue-pill text-white font-bold px-3 py-1 rounded-lg text-xs">
              Copy OTP
            </button>
          </div>
        ` : isPending ? `
          <div class="space-y-1.5">
            <div class="text-[11px] text-blue-300 bg-blue-500/10 p-2 rounded-xl font-mono flex items-center gap-1.5">
              <i class="ph-bold ph-spinner animate-spin"></i> Waiting for SMS...
            </div>
            <button onclick="cancelAndRefund(${o.id})" class="w-full text-center text-[11px] text-rose-400 hover:text-rose-300 py-1 font-bold">
              Cancel & Refund
            </button>
          </div>
        ` : `
          <div class="text-[10px] text-slate-500 font-mono text-center">Order closed (${o.status})</div>
        `}
      </div>
    `;
  }).join('');
}

function startLivePolling(orderId) {
  pollingIntervals[orderId] = setInterval(async () => {
    try {
      const res = await fetch(`/api/numbers/status/${orderId}`, { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (data.success && data.order.status === 'RECEIVED') {
        clearInterval(pollingIntervals[orderId]);
        delete pollingIntervals[orderId];
        loadUserOrders();
      }
    } catch (err) {
      console.error(err);
    }
  }, 3000);
}

async function cancelAndRefund(orderId) {
  if (!confirm('Cancel number and refund balance?')) return;
  try {
    const res = await fetch(`/api/numbers/cancel/${orderId}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      if (pollingIntervals[orderId]) {
        clearInterval(pollingIntervals[orderId]);
        delete pollingIntervals[orderId];
      }
      alert(data.message);
      loadUserProfile();
      loadUserOrders();
    }
  } catch (err) {
    alert('Cancel error');
  }
}

// Deposit Modal
function openDepositModal() { document.getElementById('depositModal').classList.remove('hidden'); }
function closeDepositModal() { document.getElementById('depositModal').classList.add('hidden'); }

async function depositFunds(amount) {
  try {
    const res = await fetch('/api/auth/deposit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ amount })
    });
    const data = await res.json();
    if (data.success) {
      closeDepositModal();
      loadUserProfile();
    }
  } catch (err) {
    alert('Deposit error');
  }
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text);
  alert('Copied: ' + text);
}
