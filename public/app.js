// AuthKel Portal - Real-Time Engine with Balanced Vector Logos
const API_BASE = '/api';
let authToken = localStorage.getItem('auth_token') || null;
let currentUser = null;
let activePollingInterval = null;
let currentCategory = 'all';

// Standard 20px x 20px Official Brand Vectors (viewBox 0 0 24 24)
const brandLogos = {
  wa: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-[#25D366]"><path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.978-.276-.1-.477-.15-.678.15-.2.301-.778.978-.954 1.179-.175.201-.351.226-.652.075s-1.272-.469-2.424-1.496c-.896-.799-1.501-1.786-1.677-2.087-.175-.301-.019-.464.132-.614.136-.135.301-.351.451-.527.151-.176.201-.301.302-.502.1-.201.05-.376-.025-.527s-.678-1.631-.929-2.233c-.244-.587-.492-.507-.678-.517h-.578c-.201 0-.527.075-.803.376s-1.054 1.029-1.054 2.509 1.079 2.91 1.229 3.111c.151.201 2.124 3.243 5.145 4.549.719.311 1.281.497 1.719.636.723.23 1.38.198 1.9-.12.58-.354 1.78-1.455 2.032-2.132.251-.678.251-1.258.176-1.384-.075-.125-.276-.201-.577-.351zM12.004 22c-1.802 0-3.568-.485-5.116-1.401L2 22l1.432-4.757C2.457 15.65 1.932 13.856 1.932 12c0-5.556 4.516-10.072 10.072-10.072 2.69 0 5.218 1.047 7.121 2.95 1.902 1.903 2.949 4.431 2.949 7.122 0 5.556-4.516 10-10.07 10z"/></svg>`,
  
  tg: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-[#229ED9]"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>`,

  openai: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-[#10A37F]"><path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 8.214a4.485 4.485 0 0 1 2.346-2.021V11.8a.76.76 0 0 0 .388.677l5.842 3.372-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 8.214zm16.597 3.855l-5.843-3.372 2.02-1.168a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.674 8.105v-5.682a.79.79 0 0 0-.404-.674zm2.011-3.021l-.141-.085-4.784-2.759a.776.776 0 0 0-.78 0L9.4 9.573V7.241a.08.08 0 0 1 .033-.062l4.84-2.794a4.499 4.499 0 0 1 6.675 4.814zM8.307 14.118l-2.02-1.168a.076.076 0 0 1-.038-.052V7.315a4.5 4.5 0 0 1 7.37-3.454l-.142.081-4.779 2.758a.795.795 0 0 0-.391.681v6.737zm1.106-2.124l3.125-1.802 3.125 1.802v3.604l-3.125 1.802-3.125-1.802z"/></svg>`,

  google: `<svg viewBox="0 0 24 24" class="w-5 h-5"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.41 7.34 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.16 0 9.99 0 12s.45 3.84 1.24 5.42l4.04-3.15z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.59 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/></svg>`,

  ig: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-[#E4405F]"><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 1 0 0-12.324zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0z"/></svg>`,

  tiktok: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-white"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>`,

  discord: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-[#5865F2]"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.894.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>`,

  x: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-white"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,

  tinder: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-[#FD297B]"><path d="M12.64 1.15a1 1 0 0 0-.82.16c-.25.18-.39.46-.38.76.04 1.27-.37 2.51-1.15 3.51-.76.98-1.85 1.66-3.09 1.94a7.1 7.1 0 0 0-4.94 4.3 7.8 7.8 0 0 0 .53 7.42 7.7 7.7 0 0 0 6.2 3.76c2.08.08 4.12-.66 5.67-2.05a7.87 7.87 0 0 0 2.82-5.46 8.35 8.35 0 0 0-1.84-6.02c-.93-1.18-1.74-2.46-2.4-3.81-.32-.66-.48-1.38-.48-2.12 0-.87-.41-1.68-1.12-2.39z"/></svg>`,

  msft: `<svg viewBox="0 0 24 24" class="w-5 h-5"><path fill="#f25022" d="M1 1h10v10H1z"/><path fill="#7fba00" d="M13 1h10v10H13z"/><path fill="#00a4ef" d="M1 13h10v10H1z"/><path fill="#ffb900" d="M13 13h10v10H13z"/></svg>`,

  claude: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-[#D97757]"><path d="M12 2L13.8 8.2L20 6.4L16 11.5L21.5 15L15.3 16.8L17 23L12 19L7 23L8.7 16.8L2.5 15L8 11.5L4 6.4L10.2 8.2L12 2Z"/></svg>`,

  uber: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-white"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm3 11h-4v2h4a1 1 0 0 1 0 2h-5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5a1 1 0 0 1 0 2h-4v2h4a1 1 0 0 1 0 2z"/></svg>`,

  bumble: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-[#FFC629]"><path d="M12 2L3 7v10l9 5 9-5V7l-9-5zm-5 7h10v1.5H7V9zm1.5 3h7v1.5h-7V12zm1 3h5v1.5h-5V15z"/></svg>`,

  steam: `<svg viewBox="0 0 24 24" class="w-5 h-5 fill-[#c7d5e0]"><path d="M11.979 0C5.368 0 .002 5.362 0 11.974c0 2.213.606 4.288 1.664 6.071l4.086-1.684a2.91 2.91 0 0 1-.035-.453c0-1.62 1.314-2.934 2.934-2.934.341 0 .666.06.969.167l2.846-4.137a4.912 4.912 0 0 1-.122-1.077c0-2.723 2.211-4.934 4.934-4.934 2.723 0 4.934 2.211 4.934 4.934s-2.211 4.934-4.934 4.934a4.93 4.93 0 0 1-1.289-.172l-4.081 2.898c.03.18.048.364.048.552 0 1.62-1.314 2.934-2.934 2.934-.693 0-1.332-.242-1.838-.646L2.83 20.24A11.92 11.92 0 0 0 11.98 24c6.627 0 12-5.373 12-12S18.606 0 11.979 0zM17.276 10.926c-1.628 0-2.951-1.323-2.951-2.951s1.323-2.951 2.951-2.951 2.951 1.323 2.951 2.951-1.323 2.951-2.951 2.951z"/></svg>`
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
    const svgIcon = brandLogos[s.id] || `<span class="font-bold text-blue-400 text-xs">${s.name.substring(0,2)}</span>`;

    return `
      <div class="portal-card p-3.5 sm:p-4 rounded-2xl flex items-center justify-between group hover:border-blue-500/40 hover:bg-white/[0.06] transition-all duration-200">
        <div class="flex items-center gap-3">
          <!-- Crisp 40px Frosted Badge with 20px centered vector -->
          <div class="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center flex-shrink-0 group-hover:border-blue-500/40 group-hover:bg-white/[0.08] transition-all">
            ${svgIcon}
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <h4 class="font-bold text-white text-sm leading-tight">${s.name}</h4>
              ${s.popular ? '<span class="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">Hot</span>' : ''}
            </div>
            <div class="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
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
