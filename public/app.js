// State
let token = localStorage.getItem('sms_token') || null;
let currentUser = null;
let authMode = 'login';
let pollingIntervals = {};

// Services Catalog
const services = [
  { id: 'whatsapp', name: 'WhatsApp', cost: 0.50, icon: 'ph-whatsapp-logo text-emerald-400', tag: 'High Stock' },
  { id: 'telegram', name: 'Telegram', cost: 0.40, icon: 'ph-telegram-logo text-sky-400', tag: 'Instant' },
  { id: 'openai', name: 'OpenAI / ChatGPT', cost: 0.60, icon: 'ph-robot text-indigo-400', tag: 'Non-VoIP' },
  { id: 'google', name: 'Google / Gmail', cost: 0.30, icon: 'ph-google-logo text-rose-400', tag: 'Verified' },
  { id: 'tiktok', name: 'TikTok', cost: 0.35, icon: 'ph-tiktok-logo text-fuchsia-400', tag: 'Fast OTP' },
  { id: 'facebook', name: 'Facebook / Meta', cost: 0.25, icon: 'ph-facebook-logo text-blue-400', tag: 'Global' }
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

// View Switchers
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
    <button onclick="openAuthModal('login')" class="text-sm font-semibold text-slate-300 hover:text-white px-4 py-2.5 transition">Sign In</button>
    <button onclick="openAuthModal('register')" class="btn-glow text-white font-bold text-sm px-5 py-2.5 rounded-xl flex items-center gap-1.5">
      <span>Launch Console</span>
      <i class="ph-bold ph-arrow-up-right"></i>
    </button>
  `;
}

function renderLoggedInNav() {
  if (!currentUser) return;
  document.getElementById('navUserState').innerHTML = `
    <div class="flex items-center gap-2.5 bg-[#050A18] border border-white/10 rounded-xl px-3.5 py-1.5">
      <div class="text-right">
        <span class="text-[9px] text-slate-400 block font-mono uppercase">BALANCE</span>
        <span class="text-sm font-extrabold text-blue-400 font-mono">$${currentUser.balance.toFixed(2)}</span>
      </div>
      <button onclick="openDepositModal()" class="text-blue-400 hover:text-blue-300 ml-1 p-1" title="Top-up Wallet">
        <i class="ph-bold ph-plus-circle text-lg"></i>
      </button>
    </div>
    <button onclick="logout()" class="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-slate-400 hover:text-rose-400 transition" title="Logout">
      <i class="ph-bold ph-sign-out text-lg"></i>
    </button>
  `;
}

// Render Service Cards
function renderLandingServices() {
  const grid = document.getElementById('landingServicesGrid');
  grid.innerHTML = services.map(s => `
    <div onclick="openAuthModal('register')" class="cursor-pointer glass-card glass-card-hover rounded-2xl p-5 text-center space-y-3">
      <div class="w-12 h-12 mx-auto rounded-2xl bg-[#050A18] border border-white/10 flex items-center justify-center text-2xl">
        <i class="ph-bold ${s.icon}"></i>
      </div>
      <div>
        <h4 class="font-bold text-sm text-white">${s.name}</h4>
        <span class="text-[10px] text-slate-400 font-mono block mt-0.5">${s.tag}</span>
      </div>
      <div class="pt-1">
        <span class="text-xs bg-blue-500/15 text-blue-400 border border-blue-500/30 font-mono font-bold px-3 py-1 rounded-lg inline-block">$${s.cost.toFixed(2)}</span>
      </div>
    </div>
  `).join('');
}

function renderAppServices() {
  const grid = document.getElementById('appServicesGrid');
  grid.innerHTML = services.map(s => `
    <div class="glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between mb-3">
          <div class="w-10 h-10 rounded-xl bg-[#050A18] flex items-center justify-center text-2xl border border-white/10">
            <i class="ph-bold ${s.icon}"></i>
          </div>
          <span class="text-xs font-bold text-blue-400 font-mono bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md">$${s.cost.toFixed(2)}</span>
        </div>
        <h4 class="font-bold text-white text-sm">${s.name}</h4>
        <span class="text-[11px] text-slate-400">${s.tag}</span>
      </div>
      <button onclick="buyNumber('${s.id}')" class="mt-4 w-full btn-glow text-white text-xs font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 active:scale-95">
        <i class="ph-bold ph-lightning"></i> Rent Number
      </button>
    </div>
  `).join('');
}

// Auth Modal Logic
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
    loginTab.className = "flex-1 py-2 font-bold text-blue-400 border-b-2 border-blue-500 transition";
    regTab.className = "flex-1 py-2 font-bold text-slate-400 border-b-2 border-transparent hover:text-slate-200 transition";
    submitBtn.innerText = "Sign In to Console";
  } else {
    regTab.className = "flex-1 py-2 font-bold text-blue-400 border-b-2 border-blue-500 transition";
    loginTab.className = "flex-1 py-2 font-bold text-slate-400 border-b-2 border-transparent hover:text-slate-200 transition";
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
      alertBox.className = "p-3.5 rounded-xl text-xs bg-rose-500/10 border border-rose-500/30 text-rose-400 font-medium";
      alertBox.innerText = data.error || 'Authentication failed';
      alertBox.classList.remove('hidden');
      return;
    }

    if (authMode === 'register') {
      switchAuthTab('login');
      alertBox.className = "p-3.5 rounded-xl text-xs bg-blue-500/10 border border-blue-500/30 text-blue-300 font-medium";
      alertBox.innerText = "Account created with $5.00 welcome bonus! Sign in below.";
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
    alertBox.innerText = 'Network error. Please try again.';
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

// Buy Number with Selected Country
async function buyNumber(service) {
  if (!token) return openAuthModal('login');
  const countrySelect = document.getElementById('countrySelector');
  const country = countrySelect ? countrySelect.value : 'usa';

  try {
    const res = await fetch('/api/numbers/buy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ service, country })
    });

    const data = await res.json();
    if (!data.success) return alert(data.error || 'Purchase failed');

    loadUserProfile();
    loadUserOrders();
  } catch (err) {
    alert('Error provisioning number');
  }
}

// Load Orders & Live OTP Polling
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
      <div class="glass-card rounded-2xl p-8 text-center text-slate-400 text-sm space-y-2">
        <i class="ph-bold ph-device-mobile-camera text-3xl text-blue-400 block mx-auto"></i>
        <div class="font-bold text-white">No Active Numbers</div>
        <p class="text-xs text-slate-500">Select any service on the left to rent an instant verification number.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = orders.map(o => {
    const isPending = o.status === 'PENDING';
    const isReceived = o.status === 'RECEIVED';

    if (isPending && !pollingIntervals[o.id]) startLivePolling(o.id);

    return `
      <div class="glass-card ${isReceived ? 'border-blue-500/60 otp-received' : ''} rounded-2xl p-4 space-y-3 transition">
        <div class="flex items-center justify-between">
          <span class="text-xs uppercase tracking-wider font-bold text-slate-300 font-mono">${o.service} • ${o.country}</span>
          <span class="text-[10px] font-bold px-2.5 py-0.5 rounded-full font-mono ${
            isReceived ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' : 
            isPending ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
            'bg-slate-800 text-slate-400'
          }">
            ${o.status}
          </span>
        </div>

        <div class="flex items-center justify-between bg-[#050A18] p-3.5 rounded-xl border border-white/10">
          <div>
            <span class="text-[10px] text-slate-500 block font-mono">ASSIGNED NUMBER</span>
            <span class="text-base font-extrabold text-white tracking-wide font-mono">${o.phone_number}</span>
          </div>
          <button onclick="copyToClipboard('${o.phone_number}')" class="text-slate-400 hover:text-blue-400 p-2 rounded-lg hover:bg-white/5 transition" title="Copy Number">
            <i class="ph-bold ph-copy text-lg"></i>
          </button>
        </div>

        ${isReceived ? `
          <div class="bg-blue-950/60 border border-blue-500/40 rounded-xl p-3.5 flex items-center justify-between">
            <div>
              <span class="text-[10px] text-blue-300 font-bold uppercase block font-mono">VERIFICATION CODE</span>
              <span class="text-xl font-extrabold text-white font-mono tracking-widest">${o.sms_code}</span>
            </div>
            <button onclick="copyToClipboard('${o.sms_code}')" class="btn-glow text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5">
              <i class="ph-bold ph-copy"></i> Copy Code
            </button>
          </div>
        ` : isPending ? `
          <div class="space-y-2">
            <div class="flex items-center gap-2 text-xs text-blue-300 bg-blue-500/10 border border-blue-500/20 p-2.5 rounded-xl font-mono">
              <i class="ph-bold ph-spinner animate-spin text-base"></i>
              Listening for incoming carrier SMS...
            </div>
            <button onclick="cancelAndRefund(${o.id})" class="w-full text-center text-xs text-rose-400 hover:text-rose-300 py-1.5 font-semibold transition flex items-center justify-center gap-1 border border-rose-500/20 rounded-xl hover:bg-rose-500/10">
              <i class="ph-bold ph-x-circle"></i> Cancel & Instant Refund
            </button>
          </div>
        ` : `
          <div class="text-xs text-slate-500 font-mono p-2 bg-[#050A18] rounded-xl text-center">
            Order closed (${o.status}) • Refunded
          </div>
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
  if (!confirm('Cancel this number and refund your wallet immediately?')) return;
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
  alert('Copied to clipboard: ' + text);
}
