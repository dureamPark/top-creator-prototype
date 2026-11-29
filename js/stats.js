// ============================================================================
// Top Creator - Cumulative Resources & Channel Statistics Tab (PDF Page 3-4)
// Registers: window.TopCreatorModules.stats
// ============================================================================
(function () {
  'use strict';

  window.TopCreatorModules = window.TopCreatorModules || {};

  let statsContainer = null;
  let unsubState = null;

  function getApi() {
    return window.TopCreatorState;
  }

  // Bespoke flat-matte cozy SVGs matching UpgradeIcons.png style & palette
  function buildStatsHeaderChartSvg() {
    return `
      <svg viewBox="0 0 36 36" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="4" y="27.5" width="28" height="3.5" rx="1.75" fill="#B7AAA0" />
        <rect x="6" y="17.5" width="6.5" height="9" rx="2.4" fill="#637E9F" />
        <rect x="14.75" y="12" width="6.5" height="14.5" rx="2.4" fill="#F6C344" />
        <rect x="23.5" y="6.5" width="6.5" height="20" rx="2.4" fill="#EF6E55" />
        <path d="M8.5 14 L18 8.5 L26.5 4.2" fill="none" stroke="#E59B28" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" opacity="0.85" />
        <circle cx="26.5" cy="4.2" r="2.1" fill="#F6C344" />
      </svg>
    `;
  }

  function buildRerollTicketSvg() {
    return `
      <svg viewBox="0 0 36 36" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M7 9.5 H29 A3.5 3.5 0 0 1 32.5 13 V15.2 A2.8 2.8 0 0 0 32.5 20.8 V23 A3.5 3.5 0 0 1 29 26.5 H7 A3.5 3.5 0 0 1 3.5 23 V20.8 A2.8 2.8 0 0 0 3.5 15.2 V13 A3.5 3.5 0 0 1 7 9.5 Z" fill="#D95D43" transform="translate(0, 1.5)" opacity="0.45" />
        <path d="M7 8.5 H29 A3.5 3.5 0 0 1 32.5 12 V14.6 A2.9 2.9 0 0 0 32.5 20.4 V23 A3.5 3.5 0 0 1 29 26.5 H7 A3.5 3.5 0 0 1 3.5 23 V20.4 A2.9 2.9 0 0 0 3.5 14.6 V12 A3.5 3.5 0 0 1 7 8.5 Z" fill="#EE7156" />
        <rect x="6.5" y="10.8" width="23" height="13.4" rx="2.2" fill="none" stroke="#F9D06B" stroke-width="1.4" stroke-dasharray="2.4 2" opacity="0.9" />
        <path d="M13.6 16.4 A4.8 4.8 0 0 1 22.1 15.1" fill="none" stroke="#FFFDF9" stroke-width="2.3" stroke-linecap="round" />
        <path d="M20.1 15.6 L22.7 15.9 L22.2 13.3" fill="none" stroke="#FFFDF9" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M22.4 18.6 A4.8 4.8 0 0 1 13.9 19.9" fill="none" stroke="#FFFDF9" stroke-width="2.3" stroke-linecap="round" />
        <path d="M15.9 19.4 L13.3 19.1 L13.8 21.7" fill="none" stroke="#FFFDF9" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
  }

  function buildLevelTicketSvg() {
    return `
      <svg viewBox="0 0 36 36" class="w-full h-full block" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M7 9.5 H29 A3.5 3.5 0 0 1 32.5 13 V15.2 A2.8 2.8 0 0 0 32.5 20.8 V23 A3.5 3.5 0 0 1 29 26.5 H7 A3.5 3.5 0 0 1 3.5 23 V20.8 A2.8 2.8 0 0 0 3.5 15.2 V13 A3.5 3.5 0 0 1 7 9.5 Z" fill="#3B7A57" transform="translate(0, 1.5)" opacity="0.45" />
        <path d="M7 8.5 H29 A3.5 3.5 0 0 1 32.5 12 V14.6 A2.9 2.9 0 0 0 32.5 20.4 V23 A3.5 3.5 0 0 1 29 26.5 H7 A3.5 3.5 0 0 1 3.5 23 V20.4 A2.9 2.9 0 0 0 3.5 14.6 V12 A3.5 3.5 0 0 1 7 8.5 Z" fill="#4BA272" />
        <rect x="6.5" y="10.8" width="23" height="13.4" rx="2.2" fill="none" stroke="#F8CE62" stroke-width="1.4" stroke-dasharray="2.4 2" opacity="0.92" />
        <path d="M18 12 L22.6 16.9 H19.7 V22.4 H16.3 V16.9 H13.4 Z" fill="#FFFDF9" stroke="#FFFDF9" stroke-width="1.2" stroke-linejoin="round" />
        <circle cx="24.2" cy="13.8" r="1.4" fill="#F8CE62" />
      </svg>
    `;
  }

  function formatPlayDuration(totalSeconds) {
    const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const totalMins = Math.floor(sec / 60);
    const remSecs = sec % 60;
    const hours = Math.floor(totalMins / 60);
    const remMins = totalMins % 60;

    if (hours > 0) {
      return {
        primary: `${totalMins.toLocaleString('ko-KR')}분 ${remSecs}초`,
        secondary: `${hours}시간 ${remMins}분 ${remSecs}초`
      };
    }
    return {
      primary: `${totalMins}분 ${remSecs}초`,
      secondary: `총 ${sec.toLocaleString('ko-KR')}초`
    };
  }

  function render() {
    const api = getApi();
    if (!statsContainer || !api) return;

    const state = api.state;
    const r = state.resources;
    const st = state.stats;

    const critRate = st.totalAttacks > 0
      ? ((st.totalCrits / st.totalAttacks) * 100).toFixed(1)
      : '0.0';
    const duration = formatPlayDuration(st.totalPlaySeconds);

    const currencyCards = [
      {
        iconHtml: '<img src="assets/icons/icon_gold.png" alt="수익 (Gold)" class="w-full h-full object-contain" />',
        iconBg: 'bg-[#FBF0D4] border-[#E9C46A]/65',
        label: '수익 (Gold)',
        totalLabel: '총 획득량',
        totalVal: `${api.formatNumber(st.totalGoldEarned)} G`,
        currentVal: `현재 보유 ${api.formatNumber(r.gold)} G`
      },
      {
        iconHtml: '<img src="assets/icons/icon_mcp.png" alt="스튜디오 MCP" class="w-full h-full object-contain" />',
        iconBg: 'bg-[#E7F4EC] border-[#48A072]/35',
        label: '스튜디오 MCP',
        totalLabel: '총 획득량',
        totalVal: `${api.formatNumber(st.totalMcpEarned)} P`,
        currentVal: `현재 보유 ${api.formatNumber(r.mcp)} P`
      },
      {
        iconHtml: buildRerollTicketSvg(),
        iconBg: 'bg-[#FBEBE5] border-[#E76F51]/35',
        label: '상점 새로고침 티켓',
        totalLabel: '누적 획득',
        totalVal: `${api.formatNumber(st.totalRerollTickets)}장`,
        currentVal: `현재 보유 ${api.formatNumber(r.rerollTickets)}장`
      },
      {
        iconHtml: buildLevelTicketSvg(),
        iconBg: 'bg-[#EBF4EC] border-[#588157]/35',
        label: '상점 강화 티켓',
        totalLabel: '누적 획득',
        totalVal: `${api.formatNumber(st.totalLevelTickets)}장`,
        currentVal: `현재 보유 ${api.formatNumber(r.levelTickets)}장`
      }
    ];

    const videoPerfRows = [
      {
        iconSrc: 'assets/icons/icon_view.png',
        iconAlt: '조회수',
        label: '총 누적 조회수 (View)',
        value: `${api.formatNumber(st.totalViews)}회`,
        badge: api.formatCompact(st.totalViews)
      },
      {
        iconSrc: 'assets/icons/icon_like.png',
        iconAlt: '좋아요',
        label: '총 누적 좋아요 (Like)',
        value: `${api.formatNumber(st.totalLikes)}개`,
        badge: api.formatCompact(st.totalLikes)
      },
      {
        iconSrc: 'assets/icons/icon_subscribers.png',
        iconAlt: '구독자',
        label: '총 누적 구독자 (Subscribe)',
        value: `${api.formatNumber(st.totalSubscribersEarned)}명`,
        badge: api.formatSubscribersKorean(st.totalSubscribersEarned)
      },
      {
        iconSrc: 'assets/icons/icon_comment.png',
        iconAlt: '댓글',
        label: '총 누적 댓글 (Comment)',
        value: `${api.formatNumber(st.totalComments)}개`,
        badge: api.formatCompact(st.totalComments)
      }
    ];

    const currencyCardsHtml = currencyCards.map((item) => `
      <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-xl px-4 py-3.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-10 h-10 rounded-xl border ${item.iconBg} flex items-center justify-center p-1.5 shadow-2xs shrink-0">
            ${item.iconHtml}
          </span>
          <div class="min-w-0">
            <div class="text-xs font-black text-[#2C2523] truncate">${item.label}</div>
            <div class="text-[11px] font-bold text-[#7C6F64] mt-0.5">${item.currentVal}</div>
          </div>
        </div>
        <div class="text-right shrink-0">
          <div class="text-[10px] font-bold text-[#8E8178]">${item.totalLabel}</div>
          <div class="text-sm font-black text-[#2C2523] tracking-tight tabular-nums">${item.totalVal}</div>
        </div>
      </div>
    `).join('');

    const videoPerfHtml = videoPerfRows.map((row) => `
      <div class="px-4 py-3 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-8 h-8 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
            <img src="${row.iconSrc}" alt="${row.iconAlt}" class="w-5 h-5 object-contain" />
          </span>
          <span class="text-xs sm:text-sm font-extrabold text-[#2C2523] truncate">${row.label}</span>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="text-xs sm:text-sm font-black text-[#2C2523] tracking-tight tabular-nums">${row.value}</span>
          <span class="hidden sm:inline-block px-2 py-0.5 rounded-md bg-[#FFFCF8] border border-[#E2D4C3] text-[10px] font-extrabold text-[#7C6F64]">${row.badge}</span>
        </div>
      </div>
    `).join('');

    statsContainer.innerHTML = `
      <div class="h-full max-w-5xl mx-auto pb-24 flex flex-col">
        <section class="h-full flex flex-col bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-2xl p-6 shadow-xs overflow-y-auto space-y-6">
          <!-- Header -->
          <header class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#EFE6D9]">
            <div class="flex items-center gap-3">
              <span class="w-11 h-11 rounded-2xl bg-[#FAF4EC] border-2 border-[#E2D4C3] flex items-center justify-center p-1.5 shadow-2xs shrink-0">
                ${buildStatsHeaderChartSvg()}
              </span>
              <div>
                <h2 class="text-lg sm:text-xl font-black text-[#2C2523] tracking-tight">누적 획득 자원 &amp; 채널 통계</h2>
                <p class="text-xs font-semibold text-[#7C6F64] mt-0.5">지금까지 채널을 운영하며 획득한 모든 자원 기록</p>
              </div>
            </div>
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAF4EC] border border-[#E2D4C3]">
              <img src="assets/upgrade_icons/crown.png" alt="최고 도달 세션" class="w-4 h-4 object-contain shrink-0" />
              <span class="text-xs font-black text-[#2C2523]">최고 도달 Session ${st.highestSession}</span>
            </div>
          </header>

          <!-- Section A: Cumulative Currencies -->
          <div class="space-y-3">
            <h3 class="text-xs font-black text-[#7C6F64] tracking-wide flex items-center gap-2">
              <span class="w-5 h-5 rounded-md bg-[#FAF4EC] border border-[#E5D8C7] inline-flex items-center justify-center p-0.5 shrink-0">
                <img src="assets/upgrade_icons/reward_box.png" alt="누적 획득 재화" class="w-full h-full object-contain" />
              </span>
              <span>누적 획득 재화 (보유 / 총 획득)</span>
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${currencyCardsHtml}
            </div>
          </div>

          <!-- Section B: Cumulative Video Performance Resources -->
          <div class="space-y-3">
            <h3 class="text-xs font-black text-[#7C6F64] tracking-wide flex items-center gap-2">
              <span class="w-5 h-5 rounded-md bg-[#FAF4EC] border border-[#E5D8C7] inline-flex items-center justify-center p-0.5 shrink-0">
                <img src="assets/icons/icon_view.png" alt="누적 영상 성과 자원" class="w-full h-full object-contain" />
              </span>
              <span>누적 영상 성과 자원</span>
            </h3>
            <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-xl divide-y divide-[#E2D4C3]">
              ${videoPerfHtml}
            </div>
          </div>

          <!-- Section C: Broadcast Play Records -->
          <div class="space-y-3">
            <h3 class="text-xs font-black text-[#7C6F64] tracking-wide flex items-center gap-2">
              <span class="w-5 h-5 rounded-md bg-[#FAF4EC] border border-[#E5D8C7] inline-flex items-center justify-center p-0.5 shrink-0">
                <img src="assets/upgrade_icons/collab_unlock.png" alt="방송 플레이 기록" class="w-full h-full object-contain" />
              </span>
              <span>방송 플레이 기록</span>
            </h3>
            <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-xl divide-y divide-[#E2D4C3]">
              <div class="px-4 py-3 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
                    <img src="assets/upgrade_icons/spawn_count.png" alt="총 전환 시청자 수" class="w-5 h-5 object-contain" />
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-[#2C2523]">총 전환 시청자 수</span>
                </div>
                <span class="text-xs sm:text-sm font-black text-[#2C2523] tabular-nums">${api.formatNumber(st.totalViewersConverted)}명</span>
              </div>

              <div class="px-4 py-3 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
                    <img src="assets/upgrade_icons/sword.png" alt="총 공격 횟수" class="w-5 h-5 object-contain drop-shadow-[0_1px_1px_rgba(44,37,35,0.22)]" />
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-[#2C2523]">총 공격 횟수</span>
                </div>
                <span class="text-xs sm:text-sm font-black text-[#2C2523] tabular-nums">${api.formatNumber(st.totalAttacks)}회</span>
              </div>

              <div class="px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
                    <img src="assets/upgrade_icons/crit_chance.png" alt="치명타 횟수" class="w-5 h-5 object-contain drop-shadow-[0_1px_1px_rgba(44,37,35,0.18)]" />
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-[#2C2523]">치명타 횟수 / 치명타율</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs sm:text-sm font-black text-[#2C2523] tabular-nums">${api.formatNumber(st.totalCrits)}회</span>
                  <span class="px-2 py-0.5 rounded-md bg-[#FBE9E3] border border-[#E76F51]/30 text-[10px] font-black text-[#BA4F36]">치명타율 ${critRate}%</span>
                </div>
              </div>

              <div class="px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
                    <img src="assets/upgrade_icons/session_time.png" alt="누적 방송 시간" class="w-5 h-5 object-contain" />
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-[#2C2523]">누적 방송 시간</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs sm:text-sm font-black text-[#2C2523] tabular-nums">${duration.primary}</span>
                  <span class="px-2 py-0.5 rounded-md bg-[#FFFCF8] border border-[#E2D4C3] text-[10px] font-extrabold text-[#7C6F64]">${duration.secondary}</span>
                </div>
              </div>

              <div class="px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-xl bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center p-1 shadow-2xs shrink-0">
                    <img src="assets/upgrade_icons/crown.png" alt="완료 세션 및 최고 도달 세션" class="w-5 h-5 object-contain" />
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-[#2C2523]">완료 세션 / 최고 도달 세션</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs sm:text-sm font-black text-[#2C2523] tabular-nums">총 ${api.formatNumber(st.sessionsCompleted)}회 완료</span>
                  <span class="px-2 py-0.5 rounded-md bg-[#FBF0D4] border border-[#E9C46A] text-[10px] font-black text-[#8A6116]">최고 Session ${st.highestSession} / 20</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function mount(containerEl) {
    if (!containerEl) return;
    statsContainer = containerEl;

    const api = getApi();
    if (api && !unsubState) {
      unsubState = api.subscribe(() => {
        if (statsContainer) render();
      });
    }

    render();
  }

  window.TopCreatorModules.stats = {
    mount,
    render
  };
})();
