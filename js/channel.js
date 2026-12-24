// ============================================================================
// Top Creator - Channel Header, Memo Popover & Channel Dashboard (PDF Page 1)
// Registers: window.TopCreatorModules.channel
// ============================================================================
(function () {
  'use strict';

  window.TopCreatorModules = window.TopCreatorModules || {};

  let dashboardContainer = null;
  let selectedVideoId = null;
  let profileModalEl = null;
  let unsubState = null;
  let memoClickBound = false;
  let profileKeyBound = false;

  const AVATAR_COLORS = [
    { hex: '#4B5E99', label: '미드나잇 블루' },
    { hex: '#E76F51', label: '코랄 스튜디오' },
    { hex: '#588157', label: '세이지 그린' },
    { hex: '#D5A049', label: '골드 앰버' },
    { hex: '#7B5EA7', label: '라벤더 모카' },
    { hex: '#3D7A80', label: '딥 틸' }
  ];

  const BADGE_PRESETS = ['실버 버튼', '골드 버튼', '다이아 버튼', '루비 크리에이터'];

  function getApi() {
    return window.TopCreatorState;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // --------------------------------------------------------------------------
  // Offline Cozy SVG Artwork: Creator Character Portrait Avatar
  // --------------------------------------------------------------------------
  function buildCreatorAvatarSvg(accentHex, uid) {
    const bg = /^#[0-9a-fA-F]{6}$/.test(accentHex || '') ? accentHex : '#4B5E99';
    const gid = `avatar-bg-grad-${uid || 'main'}`;
    return `
      <svg viewBox="0 0 120 120" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="${gid}" cx="35%" cy="28%" r="75%">
            <stop offset="0%" stop-color="#FFFCF8" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#1E1816" stop-opacity="0.22" />
          </radialGradient>
        </defs>
        <rect width="120" height="120" fill="${bg}" />
        <rect width="120" height="120" fill="url(#${gid})" />
        <!-- Soft studio bokeh -->
        <circle cx="22" cy="24" r="14" fill="#FFFCF8" opacity="0.12" />
        <circle cx="102" cy="30" r="9" fill="#E9C46A" opacity="0.24" />
        <!-- Shoulders / Cozy Hoodie -->
        <path d="M18 122 C22 94 40 86 60 86 C80 86 98 94 102 122 Z" fill="#F5EFE6" />
        <path d="M44 87 Q60 100 76 87 L72 122 L48 122 Z" fill="#E76F51" />
        <!-- Neck -->
        <rect x="52" y="74" width="16" height="16" rx="7" fill="#F2C8A2" />
        <!-- Headphone Band -->
        <path d="M28 60 C28 28 92 28 92 60" fill="none" stroke="#2C2523" stroke-width="7" stroke-linecap="round" />
        <path d="M31 58 C31 32 89 32 89 58" fill="none" stroke="#E9C46A" stroke-width="2.2" stroke-linecap="round" opacity="0.85" />
        <!-- Back Hair -->
        <ellipse cx="60" cy="54" rx="28" ry="27" fill="#3B2E2A" />
        <!-- Ears -->
        <circle cx="33" cy="59" r="6" fill="#F2C8A2" />
        <circle cx="87" cy="59" r="6" fill="#F2C8A2" />
        <!-- Headphone Cups -->
        <rect x="22" y="48" width="12" height="24" rx="6" fill="#E76F51" stroke="#2C2523" stroke-width="2.5" />
        <rect x="86" y="48" width="12" height="24" rx="6" fill="#E76F51" stroke="#2C2523" stroke-width="2.5" />
        <rect x="25" y="53" width="4" height="14" rx="2" fill="#FFFCF8" opacity="0.45" />
        <rect x="91" y="53" width="4" height="14" rx="2" fill="#FFFCF8" opacity="0.45" />
        <!-- Face -->
        <ellipse cx="60" cy="58" rx="23" ry="24" fill="#F9D9BC" />
        <!-- Cozy Bangs / Hair -->
        <path d="M35 53 C36 33 52 27 65 29 C79 31 86 41 85 54 C80 45 73 42 66 44 C61 45 55 41 48 45 C42 48 39 50 35 53 Z" fill="#3B2E2A" />
        <!-- Eyes -->
        <circle cx="51" cy="58" r="3" fill="#2C2523" />
        <circle cx="69" cy="58" r="3" fill="#2C2523" />
        <circle cx="52" cy="57" r="1" fill="#FFFCF8" />
        <circle cx="70" cy="57" r="1" fill="#FFFCF8" />
        <!-- Rosy Cheeks -->
        <ellipse cx="44" cy="64" rx="4.2" ry="2.4" fill="#E76F51" opacity="0.34" />
        <ellipse cx="76" cy="64" rx="4.2" ry="2.4" fill="#E76F51" opacity="0.34" />
        <!-- Warm Smile -->
        <path d="M54 67 Q60 72 66 67" fill="none" stroke="#6E4438" stroke-width="2.3" stroke-linecap="round" />
        <!-- Headset Boom Mic -->
        <path d="M28 67 Q36 78 52 75" fill="none" stroke="#2C2523" stroke-width="2.4" stroke-linecap="round" />
        <ellipse cx="53" cy="75" rx="3.8" ry="2.6" fill="#2C2523" />
      </svg>
    `;
  }

  // --------------------------------------------------------------------------
  // Offline Cozy SVG Artwork: 4 Distinct Studio Video Thumbnail Themes
  // --------------------------------------------------------------------------
  function buildVideoThumbSvg(theme, uid, sessionNum) {
    const p = `th-${uid}`;
    const sNum = Number(sessionNum) || 1;

    if (theme === 'arcade-teal') {
      return `
        <svg viewBox="0 0 320 180" class="w-full h-full block object-cover" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="${p}-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1E3538" />
              <stop offset="55%" stop-color="#295257" />
              <stop offset="100%" stop-color="#1A2C30" />
            </linearGradient>
            <radialGradient id="${p}-glow" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stop-color="#E9C46A" stop-opacity="0.45" />
              <stop offset="100%" stop-color="#E9C46A" stop-opacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="180" fill="url(#${p}-bg)" />
          <rect width="320" height="180" fill="url(#${p}-glow)" />
          <!-- Soft studio shelf & acoustic panels -->
          <rect x="20" y="24" width="64" height="44" rx="8" fill="#182A2D" stroke="#4D8A90" stroke-width="1.5" opacity="0.7" />
          <circle cx="52" cy="46" r="14" fill="none" stroke="#63A389" stroke-width="2.5" opacity="0.65" />
          <rect x="236" y="28" width="62" height="38" rx="8" fill="#182A2D" stroke="#4D8A90" stroke-width="1.5" opacity="0.7" />
          <path d="M248 54 L260 40 L270 48 L284 34" fill="none" stroke="#E9C46A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Cozy Desk -->
          <rect x="0" y="138" width="320" height="42" fill="#C7AD8E" />
          <rect x="0" y="138" width="320" height="5" fill="#DFC8AB" />
          <!-- Golden Mic Stand Centerpiece -->
          <ellipse cx="160" cy="147" rx="28" ry="6" fill="#2C2523" opacity="0.25" />
          <rect x="155" y="106" width="10" height="38" rx="4" fill="#3D3532" />
          <rect x="142" y="139" width="36" height="8" rx="4" fill="#2C2523" />
          <rect x="143" y="54" width="34" height="54" rx="17" fill="#E9C46A" stroke="#FFF4D6" stroke-width="2" />
          <line x1="147" y1="70" x2="173" y2="70" stroke="#A67C23" stroke-width="2" />
          <line x1="147" y1="80" x2="173" y2="80" stroke="#A67C23" stroke-width="2" />
          <line x1="147" y1="90" x2="173" y2="90" stroke="#A67C23" stroke-width="2" />
          <!-- Sparkles & Chat Bubbles -->
          <circle cx="114" cy="64" r="4" fill="#E9C46A" opacity="0.9" />
          <circle cx="208" cy="56" r="5" fill="#E76F51" opacity="0.85" />
          <rect x="202" y="96" width="76" height="22" rx="11" fill="#FFFCF8" opacity="0.92" />
          <circle cx="215" cy="107" r="4.5" fill="#E76F51" />
          <rect x="225" y="104" width="42" height="6" rx="3" fill="#B7AAA0" />
          <rect x="44" y="98" width="68" height="20" rx="10" fill="#FFFCF8" opacity="0.88" />
          <circle cx="56" cy="108" r="4" fill="#63A389" />
          <rect x="65" y="105" width="36" height="6" rx="3" fill="#B7AAA0" />
        </svg>
      `;
    }

    if (theme === 'retro-desk') {
      return `
        <svg viewBox="0 0 320 180" class="w-full h-full block object-cover" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="${p}-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#35463A" />
              <stop offset="65%" stop-color="#28352C" />
              <stop offset="100%" stop-color="#1E2620" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#${p}-bg)" />
          <!-- Warm Desk Lamp Halo -->
          <polygon points="36,36 128,142 0,142" fill="#E9C46A" opacity="0.12" />
          <!-- Storyboard Monitor -->
          <rect x="78" y="30" width="164" height="96" rx="12" fill="#231F1D" stroke="#607365" stroke-width="3" />
          <rect x="86" y="38" width="148" height="80" rx="6" fill="#FAF4EC" />
          <!-- Colorful Block Puzzle Grid on Monitor -->
          <rect x="96" y="48" width="24" height="24" rx="4" fill="#E76F51" />
          <rect x="124" y="48" width="24" height="24" rx="4" fill="#E76F51" />
          <rect x="124" y="76" width="24" height="24" rx="4" fill="#E9C46A" />
          <rect x="152" y="48" width="24" height="24" rx="4" fill="#63A389" />
          <rect x="152" y="76" width="24" height="24" rx="4" fill="#63A389" />
          <rect x="180" y="76" width="24" height="24" rx="4" fill="#4A90E2" />
          <rect x="180" y="48" width="44" height="22" rx="4" fill="#EFE6D9" />
          <rect x="186" y="55" width="30" height="5" rx="2.5" fill="#B7AAA0" />
          <!-- Monitor Stand & Desk -->
          <rect x="148" y="126" width="24" height="16" fill="#3D3532" />
          <rect x="0" y="140" width="320" height="40" fill="#D4BA99" />
          <rect x="0" y="140" width="320" height="5" fill="#E8D4BA" />
          <!-- Cozy Coffee Mug -->
          <rect x="262" y="118" width="24" height="24" rx="5" fill="#FFFCF8" />
          <path d="M286 123 C294 123 294 137 286 137" fill="none" stroke="#FFFCF8" stroke-width="3.5" />
          <path d="M270 112 Q267 106 271 101" fill="none" stroke="#FAF4EC" stroke-width="2" stroke-linecap="round" opacity="0.65" />
          <path d="M278 112 Q275 106 279 101" fill="none" stroke="#FAF4EC" stroke-width="2" stroke-linecap="round" opacity="0.5" />
          <!-- Cozy Plant Left -->
          <rect x="24" y="122" width="24" height="20" rx="4" fill="#E76F51" />
          <ellipse cx="36" cy="112" rx="14" ry="12" fill="#63A389" />
          <ellipse cx="26" cy="116" rx="8" ry="7" fill="#7AB89E" />
        </svg>
      `;
    }

    if (theme === 'sunset-wave') {
      return `
        <svg viewBox="0 0 320 180" class="w-full h-full block object-cover" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#3E2A35" />
              <stop offset="52%" stop-color="#8C4A47" />
              <stop offset="100%" stop-color="#E39366" />
            </linearGradient>
            <linearGradient id="${p}-sun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFF2C2" />
              <stop offset="100%" stop-color="#E76F51" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill="url(#${p}-sky)" />
          <!-- Warm Sunset Circle -->
          <circle cx="160" cy="86" r="44" fill="url(#${p}-sun)" opacity="0.9" />
          <!-- Slanted Window Shadows -->
          <polygon points="0,0 74,0 24,180 0,180" fill="#2C2523" opacity="0.16" />
          <polygon points="246,0 320,0 320,180 286,180" fill="#2C2523" opacity="0.2" />
          <!-- Desk Silhouette -->
          <rect x="0" y="132" width="320" height="48" fill="#2D2322" />
          <!-- Rising Growth Chart Card -->
          <rect x="92" y="68" width="136" height="72" rx="10" fill="#251D1B" stroke="#E9C46A" stroke-width="2" />
          <path d="M108 122 L134 104 L156 110 L186 86 L212 78" fill="none" stroke="#E9C46A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="212" cy="78" r="5" fill="#E76F51" stroke="#FFFCF8" stroke-width="2" />
          <!-- Camera & Ring Light Silhouette -->
          <circle cx="52" cy="96" r="20" fill="none" stroke="#FFFCF8" stroke-width="5" opacity="0.82" />
          <rect x="49" y="116" width="6" height="22" fill="#1D1716" />
          <rect x="248" y="96" width="36" height="24" rx="6" fill="#1D1716" />
          <circle cx="266" cy="108" r="8" fill="#4A90E2" stroke="#FAF4EC" stroke-width="2" />
        </svg>
      `;
    }

    // Default: 'studio-dark' (Cozy Midnight Studio Monitor & Glowing Setup)
    return `
      <svg viewBox="0 0 320 180" class="w-full h-full block object-cover" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${p}-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2A2220" />
            <stop offset="50%" stop-color="#3B2E29" />
            <stop offset="100%" stop-color="#1F1917" />
          </linearGradient>
          <radialGradient id="${p}-lamp" cx="50%" cy="44%" r="54%">
            <stop offset="0%" stop-color="#E76F51" stop-opacity="0.34" />
            <stop offset="55%" stop-color="#E9C46A" stop-opacity="0.14" />
            <stop offset="100%" stop-color="#1F1917" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="180" fill="url(#${p}-bg)" />
        <rect width="320" height="180" fill="url(#${p}-lamp)" />
        <!-- Wall Play Button Plaques -->
        <rect x="28" y="22" width="30" height="38" rx="4" fill="#D9D4CE" opacity="0.82" />
        <polygon points="40,35 40,47 49,41" fill="#4A423E" />
        <rect x="66" y="22" width="30" height="38" rx="4" fill="#E9C46A" opacity="0.88" />
        <polygon points="78,35 78,47 87,41" fill="#7D5618" />
        <!-- Cozy Wooden Desk -->
        <rect x="0" y="136" width="320" height="44" fill="#C9B093" />
        <rect x="0" y="136" width="320" height="5" fill="#DFC9AE" />
        <!-- Wide Studio Monitor -->
        <rect x="86" y="34" width="152" height="88" rx="10" fill="#181413" stroke="#5A4B42" stroke-width="3" />
        <rect x="94" y="42" width="136" height="72" rx="5" fill="#241D1B" />
        <!-- Glowing Live Stream Audio Bars & Badge on Screen -->
        <rect x="104" y="52" width="40" height="12" rx="6" fill="#E76F51" />
        <circle cx="112" cy="58" r="3" fill="#FFFCF8" />
        <rect x="104" y="96" width="116" height="8" rx="4" fill="#3D312C" />
        <rect x="104" y="96" width="82" height="8" rx="4" fill="#E9C46A" />
        <!-- Audio Waveform Bars -->
        <rect x="156" y="64" width="7" height="22" rx="3.5" fill="#E76F51" />
        <rect x="168" y="54" width="7" height="32" rx="3.5" fill="#E9C46A" />
        <rect x="180" y="60" width="7" height="26" rx="3.5" fill="#63A389" />
        <rect x="192" y="50" width="7" height="36" rx="3.5" fill="#E76F51" />
        <rect x="204" y="66" width="7" height="20" rx="3.5" fill="#4A90E2" />
        <!-- Monitor Stand & Keyboard -->
        <rect x="152" y="122" width="20" height="16" fill="#2E2624" />
        <rect x="134" y="134" width="56" height="6" rx="3" fill="#2E2624" />
        <rect x="114" y="148" width="96" height="14" rx="4" fill="#2E2624" />
        <!-- Ring Light Left & Boom Mic Right -->
        <circle cx="46" cy="96" r="18" fill="none" stroke="#FFFCF8" stroke-width="5" opacity="0.88" />
        <rect x="44" y="114" width="4" height="26" fill="#231D1B" />
        <line x1="320" y1="36" x2="262" y2="70" stroke="#1A1514" stroke-width="5" stroke-linecap="round" />
        <ellipse cx="258" cy="74" rx="10" ry="16" transform="rotate(32 258 74)" fill="#2C2523" stroke="#5A4B42" stroke-width="1.5" />
        <!-- Subtle session watermark dot -->
        <circle cx="110" cy="80" r="${Math.min(12, 6 + (sNum % 4))}" fill="#E9C46A" opacity="0.18" />
      </svg>
    `;
  }

  // --------------------------------------------------------------------------
  // 1) Header Resources & Unread Badge
  // --------------------------------------------------------------------------
  function renderHeaderResources() {
    const api = getApi();
    if (!api) return;
    const state = api.state;
    const r = state.resources;

    const subEl = document.getElementById('gnb-subscribers');
    if (subEl) subEl.textContent = `${api.formatNumber(r.subscribers)}명`;

    const goldEl = document.getElementById('gnb-gold');
    if (goldEl) goldEl.textContent = `${api.formatNumber(r.gold)} G`;

    const mcpEl = document.getElementById('gnb-mcp');
    if (mcpEl) mcpEl.textContent = `${api.formatNumber(r.mcp)} P`;

    const badgeEl = document.getElementById('gnb-mission-badge');
    if (badgeEl) {
      const unread = api.getUnreadMissionCount();
      if (unread > 0) {
        badgeEl.textContent = unread > 99 ? '99+' : String(unread);
        badgeEl.classList.remove('hidden');
      } else {
        badgeEl.textContent = '';
        badgeEl.classList.add('hidden');
      }
    }

    const sessionLabelEl = document.getElementById('current-session-label');
    if (sessionLabelEl) {
      sessionLabelEl.textContent = `Session ${state.session.selected}`;
    }
  }

  // --------------------------------------------------------------------------
  // 2) Top-Right Memo Popover (Missions & Rewards)
  // --------------------------------------------------------------------------
  function claimMissionById(missionId) {
    const api = getApi();
    if (!api) return;
    const state = api.state;
    const mission = state.missions.find((m) => m.id === missionId);
    if (!mission || mission.claimed || mission.current < mission.target) return;

    const rewardGold = Number(mission.rewardGold) || 0;
    const rewardMcp = Number(mission.rewardMcp) || 0;

    if (rewardGold > 0) {
      state.resources.gold += rewardGold;
      state.stats.totalGoldEarned += rewardGold;
    }
    if (rewardMcp > 0) {
      state.resources.mcp += rewardMcp;
      state.stats.totalMcpEarned += rewardMcp;
    }

    mission.claimed = true;
    api.save();
    api.emit('missionClaimed', mission);
    api.emit('change', 'missionClaimed');
    api.showToast(`미션 보상 수령 완료! (+${mission.rewardText})`, 'gold');

    renderHeaderResources();
    renderMemoPopover();
  }

  function renderMemoPopover() {
    const bodyEl = document.getElementById('memo-popover-body');
    const api = getApi();
    if (!bodyEl || !api) return;

    const missions = api.state.missions || [];
    const unread = api.getUnreadMissionCount();
    const claimedCount = missions.filter((m) => m.claimed).length;

    const missionItemsHtml = missions.map((m) => {
      const pct = m.target > 0 ? Math.min(100, Math.round((m.current / m.target) * 100)) : 100;
      const isComplete = m.current >= m.target;
      const canClaim = isComplete && !m.claimed;

      const cardBorder = canClaim
        ? 'border-[#E9C46A] bg-[#FFFCF8]'
        : m.claimed
          ? 'border-[#C9B9A4] bg-[#FAF4EC] opacity-80'
          : 'border-[#C9B9A4] bg-[#FFFCF8]';

      const barColor = m.claimed
        ? 'bg-[#B7AAA0]'
        : isComplete
          ? 'bg-[#588157]'
          : 'bg-[#E76F51]';

      let actionHtml = '';
      if (m.claimed) {
        actionHtml = `
          <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E8DCC9] text-[#7C6F64] text-[10px] font-extrabold">
            <i class="fa-solid fa-check text-[9px]"></i>수령완료
          </span>
        `;
      } else if (canClaim) {
        actionHtml = `
          <button type="button" data-claim-mission="${escapeHtml(m.id)}" class="cozy-btn-gold px-3 py-1 rounded-lg text-[11px] font-black text-[#2C2523] cursor-pointer">
            보상받기
          </button>
        `;
      } else {
        actionHtml = `
          <span class="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#FAF4EC] border border-[#E2D4C3] text-[#7C6F64] text-[10px] font-extrabold">
            진행중
          </span>
        `;
      }

      return `
        <div class="rounded-xl border-2 ${cardBorder} p-3 space-y-2 transition">
          <div class="flex items-start justify-between gap-2">
            <p class="text-xs font-extrabold text-[#2C2523] leading-snug">${escapeHtml(m.title)}</p>
            <span class="text-[10px] font-black text-[#7C6F64] shrink-0">${api.formatNumber(m.current)} / ${api.formatNumber(m.target)}</span>
          </div>
          <div class="h-2 w-full rounded-full bg-[#F0E6D8] overflow-hidden">
            <div class="h-full rounded-full ${barColor} transition-all duration-300" style="width: ${pct}%"></div>
          </div>
          <div class="flex items-center justify-between gap-2 pt-0.5">
            <span class="text-[11px] font-extrabold text-[#7C6F64] flex items-center gap-1.5">
              <i class="fa-solid ${m.rewardMcp > 0 ? 'fa-gem text-[#4A90E2]' : 'fa-coins text-[#8A6116]'} text-[10px]"></i>
              <span>보상 ${escapeHtml(m.rewardText)}</span>
            </span>
            ${actionHtml}
          </div>
        </div>
      `;
    }).join('');

    bodyEl.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-[#C9B9A4]">
          <div class="flex items-center gap-2">
            <span class="w-7 h-7 rounded-lg bg-[#E76F51]/15 text-[#E76F51] flex items-center justify-center">
              <i class="fa-solid fa-envelope-open-text text-xs"></i>
            </span>
            <h3 class="text-sm font-black text-[#2C2523] tracking-tight">크리에이터 미션 &amp; 메시지</h3>
          </div>
          ${unread > 0
            ? `<span class="px-2 py-0.5 rounded-full bg-[#E76F51] text-white text-[10px] font-black">${unread}개 수령 가능</span>`
            : `<span class="px-2 py-0.5 rounded-full bg-[#E8DCC9] text-[#7C6F64] text-[10px] font-extrabold">${claimedCount}/${missions.length} 완료</span>`
          }
        </div>
        <div class="max-h-[340px] overflow-y-auto space-y-2.5 pr-1">
          ${missionItemsHtml || '<p class="text-xs font-bold text-[#7C6F64] text-center py-6">도착한 미션 메시지가 없습니다.</p>'}
        </div>
      </div>
    `;

    if (!memoClickBound) {
      memoClickBound = true;
      bodyEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-claim-mission]');
        if (!btn) return;
        e.stopPropagation();
        claimMissionById(btn.getAttribute('data-claim-mission'));
      });
    }
  }

  // --------------------------------------------------------------------------
  // Profile Edit Modal
  // --------------------------------------------------------------------------
  function ensureProfileEditModal() {
    if (profileModalEl && document.body.contains(profileModalEl)) {
      return profileModalEl;
    }

    const existing = document.getElementById('cozy-profile-edit-modal');
    if (existing) {
      profileModalEl = existing;
      return profileModalEl;
    }

    const modal = document.createElement('div');
    modal.id = 'cozy-profile-edit-modal';
    modal.className = 'hidden fixed inset-0 z-[240] bg-[#2C2523]/45 backdrop-blur-[2px] flex items-center justify-center p-4';

    const swatchHtml = AVATAR_COLORS.map((c) => `
      <button type="button" data-avatar-color="${c.hex}" title="${c.label}" class="w-8 h-8 rounded-xl border-2 border-[#E2D4C3] transition transform hover:scale-105 cursor-pointer" style="background-color: ${c.hex};"></button>
    `).join('');

    const presetHtml = BADGE_PRESETS.map((b) => `
      <button type="button" data-badge-preset="${b}" class="px-2.5 py-1 rounded-lg bg-[#FAF4EC] hover:bg-[#F0E6D8] border border-[#E2D4C3] text-[10px] font-extrabold text-[#7C6F64] transition cursor-pointer">${b}</button>
    `).join('');

    modal.innerHTML = `
      <div class="bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl shadow-2xl w-[min(420px,94vw)] overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="profile-edit-title">
        <div class="bg-[#FAF4EC] border-b-2 border-[#E2D4C3] px-6 py-4 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <span class="w-8 h-8 rounded-xl bg-[#E76F51]/15 text-[#E76F51] flex items-center justify-center">
              <i id="profile-edit-header-icon" class="fa-solid fa-wrench text-xs"></i>
            </span>
            <div>
              <h2 id="profile-edit-title" class="text-base font-black text-[#2C2523] leading-tight">채널 프로필 수정</h2>
              <p id="profile-edit-subtitle" class="hidden text-[11px] font-bold text-[#7C6F64] mt-0.5">채널 이름과 프로필을 설정하면 스튜디오가 열립니다</p>
            </div>
          </div>
          <button type="button" id="profile-edit-close-x" aria-label="프로필 수정 닫기" class="w-8 h-8 rounded-xl bg-[#F0E6D8] hover:bg-[#E2D4C3] text-[#7C6F64] hover:text-[#2C2523] flex items-center justify-center transition cursor-pointer">
            <i class="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>

        <form id="profile-edit-form" class="p-6 space-y-4">
          <div class="flex items-center gap-4">
            <div id="profile-edit-avatar-preview" class="w-16 h-16 rounded-2xl ring-4 ring-[#FAF4EC] border-2 border-[#E2D4C3] overflow-hidden shrink-0 shadow-xs"></div>
            <div class="space-y-1.5 flex-1">
              <span class="text-xs font-extrabold text-[#2C2523] block">프로필 배경 테마</span>
              <div id="profile-edit-swatches" class="flex items-center gap-2 flex-wrap">
                ${swatchHtml}
              </div>
            </div>
          </div>

          <div class="space-y-1.5">
            <label for="profile-edit-name" class="text-xs font-extrabold text-[#2C2523] block">채널 이름</label>
            <input id="profile-edit-name" type="text" maxlength="20" required class="w-full bg-[#FAF4EC] border-2 border-[#E2D4C3] focus:border-[#E76F51] rounded-xl px-3.5 py-2.5 text-sm font-extrabold text-[#2C2523] outline-none transition" placeholder="채널 이름을 입력하세요" />
          </div>

          <div class="space-y-1.5">
            <label for="profile-edit-badge" class="text-xs font-extrabold text-[#2C2523] block">채널 배지</label>
            <input id="profile-edit-badge" type="text" maxlength="14" required class="w-full bg-[#FAF4EC] border-2 border-[#E2D4C3] focus:border-[#E76F51] rounded-xl px-3.5 py-2.5 text-sm font-extrabold text-[#2C2523] outline-none transition" placeholder="예: 골드 버튼" />
            <div class="flex items-center gap-1.5 flex-wrap pt-1">
              ${presetHtml}
            </div>
          </div>

          <div class="flex items-center gap-2.5 pt-2">
            <button type="button" id="profile-edit-cancel" class="cozy-btn-normal flex-1 py-2.5 rounded-xl font-extrabold text-xs text-[#2C2523] cursor-pointer">취소</button>
            <button type="submit" id="profile-edit-submit" class="cozy-btn-coral flex-1 py-2.5 rounded-xl font-black text-xs text-[#FFFCF8] cursor-pointer">저장하기</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);
    profileModalEl = modal;

    const form = modal.querySelector('#profile-edit-form');
    const nameInput = modal.querySelector('#profile-edit-name');
    const badgeInput = modal.querySelector('#profile-edit-badge');
    const previewBox = modal.querySelector('#profile-edit-avatar-preview');
    const swatchesWrap = modal.querySelector('#profile-edit-swatches');
    let selectedColor = '#4B5E99';
    modal._activeOptions = null;

    function updateSwatchSelection(color) {
      selectedColor = color;
      previewBox.innerHTML = buildCreatorAvatarSvg(selectedColor, 'modal');
      swatchesWrap.querySelectorAll('[data-avatar-color]').forEach((btn) => {
        const isCurrent = btn.getAttribute('data-avatar-color') === selectedColor;
        btn.classList.toggle('ring-2', isCurrent);
        btn.classList.toggle('ring-[#E76F51]', isCurrent);
        btn.classList.toggle('ring-offset-2', isCurrent);
      });
    }

    modal._setSelectedColor = updateSwatchSelection;

    swatchesWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-avatar-color]');
      if (!btn) return;
      updateSwatchSelection(btn.getAttribute('data-avatar-color'));
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        cancelProfileEditModal();
        return;
      }
      const presetBtn = e.target.closest('[data-badge-preset]');
      if (presetBtn) {
        badgeInput.value = presetBtn.getAttribute('data-badge-preset');
      }
    });

    modal.querySelector('#profile-edit-close-x').addEventListener('click', cancelProfileEditModal);
    modal.querySelector('#profile-edit-cancel').addEventListener('click', cancelProfileEditModal);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const api = getApi();
      if (!api) return;
      const trimmedName = nameInput.value.trim();
      const trimmedBadge = badgeInput.value.trim();
      if (!trimmedName) {
        api.showToast('채널 이름을 입력해 주세요.', 'coral');
        nameInput.focus();
        return;
      }

      const opts = modal._activeOptions;
      const profilePayload = {
        name: trimmedName,
        badge: trimmedBadge || '크리에이터',
        avatarColor: selectedColor
      };

      if (opts && opts.mode === 'newGame' && typeof opts.onComplete === 'function') {
        closeProfileEditModal();
        opts.onComplete(profilePayload);
        return;
      }

      api.state.profile.name = profilePayload.name;
      api.state.profile.badge = profilePayload.badge;
      api.state.profile.avatarColor = profilePayload.avatarColor;
      api.save();
      api.emit('profileUpdated', api.state.profile);
      api.emit('change', 'profileUpdated');
      api.showToast('채널 프로필이 수정되었습니다!', 'teal');

      closeProfileEditModal();
      renderDashboard();
    });

    if (!profileKeyBound) {
      profileKeyBound = true;
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && profileModalEl && !profileModalEl.classList.contains('hidden')) {
          cancelProfileEditModal();
        }
      });
    }

    return profileModalEl;
  }

  function openProfileEditModal(options) {
    const modal = ensureProfileEditModal();
    const api = getApi();
    const isNewGame = Boolean(options && options.mode === 'newGame');
    modal._activeOptions = options || null;

    const titleEl = modal.querySelector('#profile-edit-title');
    const subtitleEl = modal.querySelector('#profile-edit-subtitle');
    const headerIconEl = modal.querySelector('#profile-edit-header-icon');
    const submitBtn = modal.querySelector('#profile-edit-submit');
    const nameInput = modal.querySelector('#profile-edit-name');
    const badgeInput = modal.querySelector('#profile-edit-badge');

    if (titleEl) {
      titleEl.textContent = isNewGame ? '새 채널 프로필 설정' : '채널 프로필 수정';
    }
    if (subtitleEl) {
      subtitleEl.classList.toggle('hidden', !isNewGame);
    }
    if (headerIconEl) {
      headerIconEl.className = isNewGame ? 'fa-solid fa-clapperboard text-xs' : 'fa-solid fa-wrench text-xs';
    }
    if (submitBtn) {
      submitBtn.textContent = isNewGame ? '채널 개설하기' : '저장하기';
    }

    if (isNewGame) {
      nameInput.value = '';
      nameInput.placeholder = '나만의 채널 이름을 입력하세요';
      badgeInput.value = '골드 버튼';
      if (typeof modal._setSelectedColor === 'function') {
        modal._setSelectedColor('#4B5E99');
      }
    } else {
      const profile = (api && api.state && api.state.profile) || {
        name: '프로필 이름',
        badge: '골드 버튼',
        avatarColor: '#4B5E99'
      };
      nameInput.value = profile.name || '프로필 이름';
      nameInput.placeholder = '채널 이름을 입력하세요';
      badgeInput.value = profile.badge || '골드 버튼';
      if (typeof modal._setSelectedColor === 'function') {
        modal._setSelectedColor(profile.avatarColor || '#4B5E99');
      }
    }

    modal.classList.remove('hidden');
    nameInput.focus();
    if (!isNewGame) {
      nameInput.select();
    }
  }

  function cancelProfileEditModal() {
    const opts = profileModalEl && profileModalEl._activeOptions;
    closeProfileEditModal();
    if (opts && typeof opts.onCancel === 'function') {
      opts.onCancel();
    }
  }

  function closeProfileEditModal() {
    if (profileModalEl) {
      profileModalEl._activeOptions = null;
      profileModalEl.classList.add('hidden');
    }
  }

  // --------------------------------------------------------------------------
  // 3) Channel Dashboard (Exact Clean PDF Page 1 Layout)
  // --------------------------------------------------------------------------
  function getFeaturedVideo(videos) {
    if (!videos || videos.length === 0) return null;
    if (selectedVideoId) {
      const found = videos.find((v) => v.id === selectedVideoId);
      if (found) return found;
    }
    selectedVideoId = videos[0].id;
    return videos[0];
  }

  function renderDashboard() {
    const api = getApi();
    if (!dashboardContainer || !api) return;

    const state = api.state;
    const profile = state.profile;
    const videos = state.videos || [];
    const featured = getFeaturedVideo(videos);
    const recentVideos = videos.slice(0, 4);

    const metaText = `구독자 ${api.formatSubscribersKorean(state.resources.subscribers)} • 동영상 ${api.formatNumber(state.totalVideoCount)}개`;

    const featuredSectionHtml = featured ? `
      <section class="bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl p-4 flex flex-col lg:flex-row gap-5 items-center shadow-xs">
        <div
          id="ch-featured-thumb"
          data-launch-session="${featured.session}"
          class="w-full lg:w-[40%] aspect-video rounded-2xl overflow-hidden relative group cursor-pointer shadow-md bg-[#2A2220]"
          title="클릭하여 Session ${featured.session} 플레이"
        >
          <div class="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]">
            ${buildVideoThumbSvg(featured.thumbTheme, 'feat-' + escapeHtml(featured.id), featured.session)}
          </div>
          <div class="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15 pointer-events-none"></div>

          <span class="absolute top-3 left-3 bg-[#E76F51] text-white text-[10px] font-black px-2.5 py-1 rounded-lg shadow-sm tracking-tight">
            SESSION ${featured.session} 하이라이트
          </span>

          <div class="absolute inset-0 flex items-center justify-center">
            <div class="w-14 h-12 rounded-2xl bg-[#E76F51] group-hover:bg-[#EF7E62] group-hover:scale-105 transition flex items-center justify-center text-white shadow-lg border-2 border-[#FFFCF8]/30">
              <i class="fa-solid fa-play text-lg ml-0.5"></i>
            </div>
          </div>

          <span class="absolute bottom-3 right-3 bg-[#1A1513]/85 text-[#FFFCF8] text-[10px] font-extrabold px-2.5 py-1 rounded-lg">
            ${escapeHtml(featured.duration)}${featured.cleared ? ' (클리어)' : ''}
          </span>
        </div>

        <div class="w-full lg:w-[54%] space-y-2.5">
          <div>
            <span class="inline-flex items-center gap-1.5 bg-[#FBF0D4] border border-[#E9C46A] text-[#8A6116] text-[11px] font-black px-3 py-1 rounded-full">
              <i class="fa-solid fa-crown text-[10px] text-[#8A6116]"></i>
              <span>최신 세션 인기 영상</span>
            </span>
          </div>

          <h2 class="text-xl font-black text-[#2C2523] tracking-tight leading-snug">
            ${escapeHtml(featured.featuredTitle || ('【Session ' + featured.session + '】 영상 제목'))}
          </h2>

          <div class="space-y-1.5 pt-0.5 max-w-[320px]">
            <div class="flex items-center gap-3 px-2.5 py-1 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3]">
              <span class="w-8 h-8 rounded-xl bg-[#FAF4EC] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
                <img src="assets/icons/icon_view.png" alt="조회수" class="w-5 h-5 object-contain" />
              </span>
              <span class="text-xs font-bold text-[#7C6F64] min-w-[44px]">조회수</span>
              <span class="text-sm font-black text-[#2C2523] tabular-nums">${api.formatCompact(featured.views)}</span>
            </div>

            <div class="flex items-center gap-3 px-2.5 py-1 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3]">
              <span class="w-8 h-8 rounded-xl bg-[#FAF4EC] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
                <img src="assets/icons/icon_like.png" alt="좋아요" class="w-5 h-5 object-contain" />
              </span>
              <span class="text-xs font-bold text-[#7C6F64] min-w-[44px]">좋아요</span>
              <span class="text-sm font-black text-[#2C2523] tabular-nums">${api.formatCompact(featured.likes)}</span>
            </div>

            <div class="flex items-center gap-3 px-2.5 py-1 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3]">
              <span class="w-8 h-8 rounded-xl bg-[#FAF4EC] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
                <img src="assets/upgrade_icons/bell.png" alt="구독" class="w-5 h-5 object-contain" />
              </span>
              <span class="text-xs font-bold text-[#7C6F64] min-w-[44px]">구독</span>
              <span class="text-sm font-black text-[#2C2523] tabular-nums">${api.formatCompact(featured.subs)}</span>
            </div>

            <div class="flex items-center gap-3 px-2.5 py-1 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3]">
              <span class="w-8 h-8 rounded-xl bg-[#FAF4EC] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
                <img src="assets/icons/icon_comment.png" alt="댓글" class="w-5 h-5 object-contain" />
              </span>
              <span class="text-xs font-bold text-[#7C6F64] min-w-[44px]">댓글</span>
              <span class="text-sm font-black text-[#2C2523] tabular-nums">${api.formatCompact(featured.comments)}</span>
            </div>
          </div>
        </div>
      </section>
    ` : '';

    const videoCardsHtml = recentVideos.map((vid, idx) => {
      const isSelected = featured && vid.id === featured.id;
      const cViews = vid.cardViews != null ? vid.cardViews : vid.views;
      const cLikes = vid.cardLikes != null ? vid.cardLikes : vid.likes;
      const cSubs = vid.cardSubs != null ? vid.cardSubs : vid.subs;
      const cComments = vid.cardComments != null ? vid.cardComments : vid.comments;
      const badgeBg = vid.badgeColor || '#E76F51';

      return `
        <article
          data-select-video="${escapeHtml(vid.id)}"
          class="bg-[#FFFCF8] border-2 ${isSelected ? 'border-[#E76F51] ring-2 ring-[#E76F51]/20' : 'border-[#E2D4C3]'} rounded-2xl overflow-hidden hover:border-[#E76F51] transition cursor-pointer flex flex-col group"
        >
          <div class="relative aspect-video overflow-hidden bg-[#2A2220]">
            <div class="w-full h-full transition-transform duration-300 group-hover:scale-[1.04]">
              ${buildVideoThumbSvg(vid.thumbTheme, 'card-' + idx + '-' + escapeHtml(vid.id), vid.session)}
            </div>
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-black text-white shadow-xs" style="background-color: ${escapeHtml(badgeBg)};">
              SESSION ${vid.session}
            </span>
            <span class="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-[#1A1513]/85 text-[#FFFCF8] text-[10px] font-bold">
              ${escapeHtml(vid.duration)}
            </span>
          </div>

          <div class="p-3 flex-1 flex flex-col justify-between gap-2.5">
            <h4 class="text-[11px] font-black text-[#2C2523] line-clamp-2 leading-snug">
              ${escapeHtml(vid.title)}
            </h4>

            <div class="grid grid-cols-4 gap-1">
              <div class="border border-[#E2D4C3] bg-[#FAF4EC] rounded-md px-1 py-1 text-center text-[9px] font-bold text-[#7C6F64] truncate">
                <div class="text-[8px] text-[#8E8178] leading-tight">조회수</div>
                <div class="text-[9px] font-extrabold text-[#2C2523] leading-tight mt-0.5 truncate">${api.formatCompact(cViews)}</div>
              </div>
              <div class="border border-[#E2D4C3] bg-[#FAF4EC] rounded-md px-1 py-1 text-center text-[9px] font-bold text-[#7C6F64] truncate">
                <div class="text-[8px] text-[#8E8178] leading-tight">좋아요</div>
                <div class="text-[9px] font-extrabold text-[#2C2523] leading-tight mt-0.5 truncate">${api.formatCompact(cLikes)}</div>
              </div>
              <div class="border border-[#E2D4C3] bg-[#FAF4EC] rounded-md px-1 py-1 text-center text-[9px] font-bold text-[#7C6F64] truncate">
                <div class="text-[8px] text-[#8E8178] leading-tight">구독</div>
                <div class="text-[9px] font-extrabold text-[#2C2523] leading-tight mt-0.5 truncate">${api.formatCompact(cSubs)}</div>
              </div>
              <div class="border border-[#E2D4C3] bg-[#FAF4EC] rounded-md px-1 py-1 text-center text-[9px] font-bold text-[#7C6F64] truncate">
                <div class="text-[8px] text-[#8E8178] leading-tight">댓글</div>
                <div class="text-[9px] font-extrabold text-[#2C2523] leading-tight mt-0.5 truncate">${api.formatCompact(cComments)}</div>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    dashboardContainer.innerHTML = `
      <div class="max-w-6xl mx-auto space-y-4 pb-6">
        <!-- 1. Channel Banner -->
        <section class="relative h-36 rounded-3xl overflow-hidden border-2 border-[#E2D4C3] bg-gradient-to-br from-[#C4B49F] via-[#B9A791] to-[#A6937C] p-4 sm:p-5 flex items-end justify-between shadow-xs">
          <!-- Soft Studio Light & Gradient Overlay -->
          <div class="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-white/15 pointer-events-none"></div>
          <div class="absolute -top-12 -left-10 w-64 h-64 rounded-full bg-[#FFFCF8]/10 blur-2xl pointer-events-none"></div>

          <div class="relative z-10 flex items-center gap-4 min-w-0">
            <div class="w-20 h-20 rounded-2xl ring-4 ring-[#FFFCF8] shadow-md overflow-hidden shrink-0">
              ${buildCreatorAvatarSvg(profile.avatarColor, 'banner')}
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2.5 flex-wrap">
                <h1 id="ch-profile-name" class="text-2xl sm:text-3xl font-black text-[#FFFCF8] tracking-tight drop-shadow-xs truncate">
                  ${escapeHtml(profile.name)}
                </h1>
                <span id="ch-profile-badge" class="bg-[#E9C46A] text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-md shadow-2xs shrink-0">
                  ${escapeHtml(profile.badge)}
                </span>
              </div>
              <p id="ch-profile-meta" class="text-xs text-[#FFFCF8]/90 font-semibold mt-1">
                ${escapeHtml(metaText)}
              </p>
            </div>
          </div>

          <div class="relative z-10 shrink-0">
            <button type="button" id="ch-btn-edit-profile" class="cozy-btn-coral px-5 py-2.5 rounded-xl font-black text-xs text-[#FFFCF8] flex items-center gap-2 cursor-pointer">
              <i class="fa-solid fa-wrench text-xs"></i>
              <span>프로필 수정하기</span>
            </button>
          </div>
        </section>

        <!-- 2. Featured Video Showcase Card -->
        ${featuredSectionHtml}

        <!-- 3. Recent Uploaded Session Videos Section -->
        <section class="space-y-3.5">
          <h3 class="text-sm font-black text-[#2C2523] flex items-center gap-2">
            <i class="fa-solid fa-clapperboard text-[#E76F51]"></i>
            <span>최근 업로드된 세션 영상 목록</span>
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${videoCardsHtml}
          </div>
        </section>
      </div>
    `;
  }

  function handleDashboardClick(e) {
    const editBtn = e.target.closest('#ch-btn-edit-profile');
    if (editBtn) {
      openProfileEditModal();
      return;
    }

    const featuredThumb = e.target.closest('#ch-featured-thumb');
    if (featuredThumb) {
      const api = getApi();
      const sessionNum = Number(featuredThumb.getAttribute('data-launch-session')) || 1;
      if (api) {
        api.state.session.selected = Math.max(1, Math.min(20, sessionNum));
        renderHeaderResources();
      }
      if (window.TopCreatorApp && typeof window.TopCreatorApp.startSession === 'function') {
        window.TopCreatorApp.startSession(sessionNum);
      } else if (api) {
        api.showToast(`Session ${sessionNum} 영상 하이라이트를 선택했습니다!`, 'coral');
      }
      return;
    }

    const videoCard = e.target.closest('[data-select-video]');
    if (videoCard) {
      const vidId = videoCard.getAttribute('data-select-video');
      if (vidId && vidId !== selectedVideoId) {
        selectedVideoId = vidId;
        renderDashboard();
      }
    }
  }

  function mountDashboard(containerEl) {
    if (!containerEl) return;

    if (dashboardContainer && dashboardContainer !== containerEl) {
      dashboardContainer.removeEventListener('click', handleDashboardClick);
    }
    dashboardContainer = containerEl;
    dashboardContainer.removeEventListener('click', handleDashboardClick);
    dashboardContainer.addEventListener('click', handleDashboardClick);

    ensureProfileEditModal();

    const api = getApi();
    if (api && !unsubState) {
      unsubState = api.subscribe((event) => {
        if (event === 'sessionComplete' || event === 'newGame' || event === 'load' || event === 'reset') {
          const vids = api.state.videos;
          selectedVideoId = vids && vids.length > 0 ? vids[0].id : null;
        }
        renderHeaderResources();
        renderMemoPopover();
        if (dashboardContainer) renderDashboard();
      });
    }

    renderHeaderResources();
    renderMemoPopover();
    renderDashboard();
  }

  window.TopCreatorModules.channel = {
    renderHeaderResources,
    renderMemoPopover,
    mountDashboard,
    renderDashboard,
    openProfileEditModal,
    closeProfileEditModal
  };
})();
