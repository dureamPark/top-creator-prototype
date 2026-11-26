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
        icon: 'fa-coins',
        iconBg: 'bg-[#FBF0D4] text-[#C48B1E] border-[#E9C46A]/60',
        label: '수익 (Gold)',
        totalLabel: '총 획득량',
        totalVal: `${api.formatNumber(st.totalGoldEarned)} G`,
        currentVal: `현재 보유 ${api.formatNumber(r.gold)} G`
      },
      {
        icon: 'fa-microchip',
        iconBg: 'bg-[#E6F1FA] text-[#4A90E2] border-[#4A90E2]/30',
        label: '스튜디오 MCP',
        totalLabel: '총 획득량',
        totalVal: `${api.formatNumber(st.totalMcpEarned)} P`,
        currentVal: `현재 보유 ${api.formatNumber(r.mcp)} P`
      },
      {
        icon: 'fa-arrows-rotate',
        iconBg: 'bg-[#FBE9E3] text-[#E76F51] border-[#E76F51]/30',
        label: '상점 새로고침 티켓',
        totalLabel: '누적 획득',
        totalVal: `${api.formatNumber(st.totalRerollTickets)}장`,
        currentVal: `현재 보유 ${api.formatNumber(r.rerollTickets)}장`
      },
      {
        icon: 'fa-ticket',
        iconBg: 'bg-[#EBF3EB] text-[#588157] border-[#588157]/30',
        label: '상점 강화 티켓',
        totalLabel: '누적 획득',
        totalVal: `${api.formatNumber(st.totalLevelTickets)}장`,
        currentVal: `현재 보유 ${api.formatNumber(r.levelTickets)}장`
      }
    ];

    const videoPerfRows = [
      {
        icon: 'fa-eye',
        iconColor: 'text-[#4A90E2]',
        label: '총 누적 조회수 (View)',
        value: `${api.formatNumber(st.totalViews)}회`,
        badge: api.formatCompact(st.totalViews)
      },
      {
        icon: 'fa-thumbs-up',
        iconColor: 'text-[#4A90E2]',
        label: '총 누적 좋아요 (Like)',
        value: `${api.formatNumber(st.totalLikes)}개`,
        badge: api.formatCompact(st.totalLikes)
      },
      {
        icon: 'fa-user-plus',
        iconColor: 'text-[#588157]',
        label: '총 누적 구독자 (Subscribe)',
        value: `${api.formatNumber(st.totalSubscribersEarned)}명`,
        badge: api.formatSubscribersKorean(st.totalSubscribersEarned)
      },
      {
        icon: 'fa-comment-dots',
        iconColor: 'text-[#E76F51]',
        label: '총 누적 댓글 (Comment)',
        value: `${api.formatNumber(st.totalComments)}개`,
        badge: api.formatCompact(st.totalComments)
      }
    ];

    const currencyCardsHtml = currencyCards.map((item) => `
      <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-xl px-4 py-3.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-10 h-10 rounded-xl border ${item.iconBg} flex items-center justify-center shrink-0">
            <i class="fa-solid ${item.icon} text-sm"></i>
          </span>
          <div class="min-w-0">
            <div class="text-xs font-black text-[#2C2523] truncate">${item.label}</div>
            <div class="text-[11px] font-bold text-[#7C6F64] mt-0.5">${item.currentVal}</div>
          </div>
        </div>
        <div class="text-right shrink-0">
          <div class="text-[10px] font-bold text-[#8E8178]">${item.totalLabel}</div>
          <div class="text-sm font-black text-[#2C2523] tracking-tight">${item.totalVal}</div>
        </div>
      </div>
    `).join('');

    const videoPerfHtml = videoPerfRows.map((row) => `
      <div class="px-4 py-3 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-8 h-8 rounded-lg bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center shrink-0">
            <i class="fa-solid ${row.icon} text-xs ${row.iconColor}"></i>
          </span>
          <span class="text-xs sm:text-sm font-extrabold text-[#2C2523] truncate">${row.label}</span>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="text-xs sm:text-sm font-black text-[#2C2523] tracking-tight">${row.value}</span>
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
              <span class="w-11 h-11 rounded-2xl bg-[#FAF4EC] border-2 border-[#E2D4C3] text-[#E76F51] flex items-center justify-center shrink-0">
                <i class="fa-solid fa-chart-column text-lg"></i>
              </span>
              <div>
                <h2 class="text-lg sm:text-xl font-black text-[#2C2523] tracking-tight">누적 획득 자원 &amp; 채널 통계</h2>
                <p class="text-xs font-semibold text-[#7C6F64] mt-0.5">지금까지 채널을 운영하며 획득한 모든 자원 기록</p>
              </div>
            </div>
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAF4EC] border border-[#E2D4C3]">
              <i class="fa-solid fa-trophy text-xs text-[#D59A2B]"></i>
              <span class="text-xs font-black text-[#2C2523]">최고 도달 Session ${st.highestSession}</span>
            </div>
          </header>

          <!-- Section A: Cumulative Currencies -->
          <div class="space-y-3">
            <h3 class="text-xs font-black text-[#7C6F64] tracking-wide flex items-center gap-2">
              <i class="fa-solid fa-wallet text-[#D59A2B]"></i>
              <span>누적 획득 재화 (보유 / 총 획득)</span>
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${currencyCardsHtml}
            </div>
          </div>

          <!-- Section B: Cumulative Video Performance Resources -->
          <div class="space-y-3">
            <h3 class="text-xs font-black text-[#7C6F64] tracking-wide flex items-center gap-2">
              <i class="fa-solid fa-film text-[#E76F51]"></i>
              <span>누적 영상 성과 자원</span>
            </h3>
            <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-xl divide-y divide-[#E2D4C3]">
              ${videoPerfHtml}
            </div>
          </div>

          <!-- Section C: Broadcast Play Records -->
          <div class="space-y-3">
            <h3 class="text-xs font-black text-[#7C6F64] tracking-wide flex items-center gap-2">
              <i class="fa-solid fa-tower-broadcast text-[#588157]"></i>
              <span>방송 플레이 기록</span>
            </h3>
            <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-xl divide-y divide-[#E2D4C3]">
              <div class="px-4 py-3 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-lg bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-users text-xs text-[#588157]"></i>
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-[#2C2523]">총 전환 시청자 수</span>
                </div>
                <span class="text-xs sm:text-sm font-black text-[#2C2523]">${api.formatNumber(st.totalViewersConverted)}명</span>
              </div>

              <div class="px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-lg bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-bolt text-xs text-[#E76F51]"></i>
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-[#2C2523]">총 공격 횟수 / 치명타 횟수</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs sm:text-sm font-black text-[#2C2523]">${api.formatNumber(st.totalAttacks)}회 / ${api.formatNumber(st.totalCrits)}회</span>
                  <span class="px-2 py-0.5 rounded-md bg-[#FBE9E3] border border-[#E76F51]/30 text-[10px] font-black text-[#BA4F36]">치명타율 ${critRate}%</span>
                </div>
              </div>

              <div class="px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-lg bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-clock text-xs text-[#D59A2B]"></i>
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-[#2C2523]">누적 방송 시간</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs sm:text-sm font-black text-[#2C2523]">${duration.primary}</span>
                  <span class="px-2 py-0.5 rounded-md bg-[#FFFCF8] border border-[#E2D4C3] text-[10px] font-extrabold text-[#7C6F64]">${duration.secondary}</span>
                </div>
              </div>

              <div class="px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-8 h-8 rounded-lg bg-[#FFFCF8] border border-[#E2D4C3] flex items-center justify-center shrink-0">
                    <i class="fa-solid fa-flag-checkered text-xs text-[#4A90E2]"></i>
                  </span>
                  <span class="text-xs sm:text-sm font-extrabold text-[#2C2523]">완료 세션 수 / 최고 도달 세션</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs sm:text-sm font-black text-[#2C2523]">총 ${api.formatNumber(st.sessionsCompleted)}회 완료</span>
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
