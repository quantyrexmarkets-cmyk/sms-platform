// State
let token = localStorage.getItem('sms_token') || null;
let currentUser = null;
let authMode = 'login';
let pollingIntervals = {};

// Services List
const services = [
  { id: 'whatsapp', name: 'WhatsApp', cost: 0.50, icon: 'ph-whatsapp-logo text-emerald-400' },
  { id: 'telegram', name: 'Telegram', cost: 0.40, icon: 'ph-telegram-logo text-sky-400' },
  { id: 'google', name: 'Google / Gmail', cost: 0.30, icon: 'ph-google-logo text-rose-400' },
  { id: 'openai', name: 'OpenAI / ChatGPT', cost: 0.60, icon: 'ph-robot text-teal-400' },
  { id: 'tiktok', name: 'TikTok', cost: 0.35, icon: 'ph-tiktok-logo text-fuchsia-400' },
  { id: 'facebook', name: 'Facebook', cost: 0.25, icon: 'ph-facebook-logo text-blue-400' }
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
    <button onclick="openAuthModal('login')" class="text-sm font-bold text-slate-300 hover:text-white px-3 py-2 transition">Sign In</button>
    <button onclick="openAuthModal('register')" class="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm px-4 py-2 rounded-xl transition shadow-lg shadow-emerald-500/20">Get Started</button>
  `;
}

function renderLoggedInNav() {
  if (!currentUser) return;
  document.getElementById('navUserState').innerHTML = `
    <div class="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
      <div class="text-right">
        <span class="text-[9px] text-slate-400 block font-mono">WALLET</span>
        <span class="text-sm font-bold text-emerald-400 font-mono">$${currentUser.balance.toFixed(2)}</span>
      </div>
      <button onclick="openDepositModal()" class="text-emerald-400 hover:text-emerald-300 ml-1 p-1" title="Deposit Funds">
        <i class="ph-bold ph-plus-circle text-lg"></i>
      </button>
    </div>
    <button onclick="logout()" class="p-2 text-slate-400 hover:text-rose-400 transition" title="Logout">
      <i class="ph-bold ph-sign-out text-lg"></i>
    </button>
  `;
}

// Render Grids
function renderLandingServices() {
  const grid = document.getElementById('landingServicesGrid');
  grid.innerHTML = services.map(s => `
    <div class="bg-slate-900/60 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-4 text-center transition group">
      <div class="w-12 h-12 mx-auto rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-2xl mb-3">
        <i class="ph-bold ${s.icon}"></i>
      </div>
      <h4 class="font-bold text-sm text-white group-hover:text-emerald-400 transition">${s.name}</h4>
      <span class="text-xs text-emerald-400 font-mono font-bold block mt-1">$${s.cost.toFixed(2)}</span>
    </div>
  `).join('');
}

function renderAppServices() {
  const grid = document.getElementById('appServicesGrid');
  grid.innerHTML = services.map(s => `
    <div class="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col justify-between transition group">
      <div>
        <div class="w-10 h-10 rounded-xl bg-slate-950 flex items-center justify-center text-2xl mb-3 border border-slate-800">
          <i class="ph-bold ${s.icon}"></i>
        </div>
        <h4 class="font-bold text-slate-100 text-sm group-hover:text-emerald-400 transition">${s.name}</h4>
        <span class="text-xs text-slate-400 font-mono">$${s.cost.toFixed(2)}</span>
      </div>
      <button onclick="buyNumber('${s.id}')" class="mt-4 w-full bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 text-xs font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-1 active:scale-95">
        Get Number
      </button>
    </div>
  `).join('');
}

// Modal Handlers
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
    loginTab.className = "flex-1 py-2 font-bold text-emerald-400 border-b-2 border-emerald-400 transition";
    regTab.className = "flex-1 py-2 font-bold text-slate-400 border-b-2 border-transparent hover:text-slate-200 transition";
    submitBtn.innerText = "Sign In";
  } else {
    regTab.className = "flex-1 py-2 font-bold text-emerald-400 border-b-2 border-emerald-400 transition";
    loginTab.className = "flex-1 py-2 font-bold text-slate-400 border-b-2 border-transparent hover:text-slate-200 transition";
    submitBtn.innerText = "Create Account";
  }
}

// Auth Submission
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
      alertBox.className = "p-3 rounded-xl text-xs bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium";
      alertBox.innerText = "Account created with $5.00 bonus! Please sign in.";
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
    alertBox.innerText = 'Network error. Server offline?';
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

// Buy Number
async function buyNumber(service) {
  if (!token) return openAuthModal('login');

  try {
    const res = await fetch('/api/numbers/buy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ service, country: 'usa' })
    });

    const data = await res.json();
    if (!data.success) return alert(data.error || 'Purchase failed');

    loadUserProfile();
    loadUserOrders();
  } catch (err) {
    alert('Purchase error');
  }
}

// Orders & Polling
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
      <div class="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-8 text-center text-slate-500 text-sm">
        <i class="ph ph-chat-slash text-3xl mb-2 block text-slate-600"></i>
        No active orders. Rent a number from the left!
      </div>
    `;
    return;
  }

  container.innerHTML = orders.map(o => {
    const isPending = o.status === 'PENDING';
    const isReceived = o.status === 'RECEIVED';

    if (isPending && !pollingIntervals[o.id]) startLivePolling(o.id);

    return `
      <div class="bg-slate-900 border ${isReceived ? 'border-emerald-500/50 otp-received' : 'border-slate-800'} rounded-2xl p-4 space-y-3 transition">
        <div class="flex items-center justify-between">
          <span class="text-xs uppercase tracking-wider font-bold text-slate-400 font-mono">${o.service} (${o.country})</span>
          <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full font-mono ${
            isReceived ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 
            isPending ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
            'bg-slate-800 text-slate-400'
          }">
            ${o.status}
          </span>
        </div>

        <div class="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <div>
            <span class="text-[10px] text-slate-500 block font-mono">NUMBER</span>
            <span class="text-base font-extrabold text-white tracking-wide font-mono">${o.phone_number}</span>
          </div>
          <button onclick="copyToClipboard('${o.phone_number}')" class="text-slate-400 hover:text-emerald-400 p-2 rounded-lg hover:bg-slate-800 transition">
            <i class="ph-bold ph-copy text-lg"></i>
          </button>
        </div>

        ${isReceived ? `
          <div class="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3 flex items-center justify-between">
            <div>
              <span class="text-[10px] text-emerald-400 font-bold uppercase block font-mono">SMS / OTP</span>
              <span class="text-xl font-extrabold text-emerald-300 font-mono tracking-widest">${o.sms_code}</span>
            </div>
            <button onclick="copyToClipboard('${o.sms_code}')" class="bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs hover:bg-emerald-400 transition flex items-center gap-1">
              <i class="ph-bold ph-copy"></i> Copy OTP
            </button>
          </div>
        ` : isPending ? `
          <div class="space-y-2">
            <div class="flex items-center gap-2 text-xs text-amber-400/80 bg-amber-500/5 border border-amber-500/20 p-2.5 rounded-xl font-mono">
              <i class="ph-bold ph-spinner animate-spin text-base"></i>
              Waiting for SMS verification code...
            </div>
            <button onclick="cancelAndRefund(${o.id})" class="w-full text-center text-xs text-rose-400 hover:text-rose-300 py-1 font-semibold transition flex items-center justify-center gap-1 border border-rose-500/20 rounded-xl hover:bg-rose-500/10">
              <i class="ph-bold ph-x-circle"></i> Cancel & Refund
            </button>
          </div>
        ` : `
          <div class="text-xs text-slate-500 font-mono p-2 bg-slate-950 rounded-xl text-center">
            Order closed (${o.status})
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
  if (!confirm('Cancel this number and get an instant refund?')) return;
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

// Deposit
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
