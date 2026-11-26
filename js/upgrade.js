// ============================================================================
// Top Creator - Upgrade Tree Module (Pan & Zoom Node Tree + Hover Help Memo)
// PDF Page 1-2 Spec: Full-bleed deep black canvas, pan/zoom skill tree,
// crisp vector icons, floating node tooltip, bottom-right brown '?' help memo.
// ============================================================================
(function () {
  window.TopCreatorModules = window.TopCreatorModules || {};

  const MIN_SCALE = 0.55;
  const MAX_SCALE = 1.55;
  const DOT_GRID_BASE = 28;
  const SVG_HALF = 1200;

  let container = null;
  let viewportEl = null;
  let worldEl = null;
  let svgEl = null;
  let nodesLayerEl = null;
  let effectsLayerEl = null;
  let tooltipEl = null;
  let helpWrapperEl = null;
  let helpPopoverEl = null;

  const nodeMap = new Map();
  const nodeDomMap = new Map();
  const edgeDomList = [];

  let panX = 0;
  let panY = 0;
  let scale = 1;
  let hasCentered = false;

  let isDragging = false;
  let dragButton = -1;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragOriginPanX = 0;
  let dragOriginPanY = 0;
  let didRightDrag = false;

  let hoveredNodeId = null;
  let cleanupFns = [];

  function injectStylesOnce() {
    if (document.getElementById('top-creator-upgrade-inline-styles')) return;
    const style = document.createElement('style');
    style.id = 'top-creator-upgrade-inline-styles';
    style.textContent = `
      @keyframes upgradePulseRing {
        0% {
          transform: translate(-50%, -50%) scale(0.85);
          opacity: 0.92;
        }
        100% {
          transform: translate(-50%, -50%) scale(1.95);
          opacity: 0;
        }
      }
      @keyframes upgradeNodeShake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-5px); }
        40% { transform: translateX(5px); }
        60% { transform: translateX(-4px); }
        80% { transform: translateX(4px); }
      }
      .upgrade-pulse-ring {
        position: absolute;
        width: 68px;
        height: 68px;
        border-radius: 18px;
        border: 3px solid #E9C46A;
        box-shadow: 0 0 18px rgba(233, 196, 106, 0.7);
        pointer-events: none;
        animation: upgradePulseRing 0.48s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .upgrade-pulse-ring.is-max {
        border-color: #63A389;
        box-shadow: 0 0 22px rgba(99, 163, 137, 0.75);
      }
      .upgrade-node-shake {
        animation: upgradeNodeShake 0.32s ease;
      }
      .upgrade-world-smooth {
        transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
      }
    `;
    document.head.appendChild(style);
  }

  function getNodeIconSvg(iconName, color) {
    const stroke = color || '#FFF9F0';
    const common = `width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"`;
    switch (iconName) {
      case 'play':
        return `<svg width="28" height="28" viewBox="0 0 24 24" fill="${stroke}"><path d="M7.5 5.4c0-1.1 1.2-1.8 2.2-1.2l9.6 5.9c.9.6.9 1.9 0 2.5l-9.6 5.9c-1 .6-2.2-.1-2.2-1.2V5.4z"/></svg>`;
      case 'sword':
        return `<svg ${common}><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>`;
      case 'bullseye':
        return `<svg ${common}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="${stroke}"/></svg>`;
      case 'bolt':
        return `<svg width="28" height="28" viewBox="0 0 24 24" fill="${stroke}"><path d="M13.2 2.4L4.8 13.1c-.4.5 0 1.2.6 1.2h5.2l-1.4 7.3c-.1.7.7 1.1 1.2.6l8.8-10.9c.4-.5 0-1.2-.6-1.2h-5.3l1.1-7.1c.1-.7-.7-1.1-1.2-.6z"/></svg>`;
      case 'slash':
        return `<svg ${common}><path d="M4 19L19 4"/><path d="M9 20L20 9"/><path d="M4 13L13 4"/></svg>`;
      case 'expand':
        return `<svg ${common}><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/><polyline points="3 9 3 3 9 3"/><polyline points="21 15 21 21 15 21"/></svg>`;
      case 'skull':
        return `<svg ${common}><circle cx="9" cy="11" r="1.2" fill="${stroke}"/><circle cx="15" cy="11" r="1.2" fill="${stroke}"/><path d="M12 3a8 8 0 0 0-8 8c0 2.5 1.2 4.6 3 5.9V19a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 19v-2.1c1.8-1.3 3-3.4 3-5.9a8 8 0 0 0-8-8z"/><path d="M10 17.5v3"/><path d="M14 17.5v3"/></svg>`;
      case 'bomb':
        return `<svg ${common}><circle cx="10.5" cy="14" r="6.5"/><path d="M15 9.5l2.2-2.2"/><path d="M13.5 7.5l2.5 2.5"/><path d="M18.5 5.5l1.5-1.5"/><path d="M16 4v1.5"/><path d="M20 8h-1.5"/></svg>`;
      case 'clock':
        return `<svg ${common}><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`;
      case 'heart':
        return `<svg width="28" height="28" viewBox="0 0 24 24" fill="${stroke}"><path d="M12 20.6l-1.3-1.2C5.6 14.8 2.5 12 2.5 8.4 2.5 5.6 4.7 3.5 7.4 3.5c1.6 0 3.1.8 4.1 2 1-1.2 2.5-2 4.1-2 2.7 0 4.9 2.1 4.9 4.9 0 3.6-3.1 6.4-8.2 11L12 20.6z"/></svg>`;
      case 'stop':
        return `<svg ${common}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8.5-3 8.5h18s-3-1.5-3-8.5"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/></svg>`;
      case 'users':
        return `<svg ${common}><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5H6.5A3.5 3.5 0 0 0 3 18.5V20"/><circle cx="9.5" cy="8" r="3.5"/><path d="M21 20v-1.5a3.5 3.5 0 0 0-2.6-3.4"/><path d="M15.8 4.7a3.5 3.5 0 0 1 0 6.6"/></svg>`;
      case 'fire':
        return `<svg width="28" height="28" viewBox="0 0 24 24" fill="${stroke}"><path d="M12.9 2.3c.3 2.5-1.1 4.2-2.4 5.6-1.4 1.5-2.6 2.9-2.6 5.2 0 1.3.6 2.5 1.6 3.2-.3-.9-.1-2 .6-2.8.8-.9 1.6-1.5 1.8-2.8 1.5 1.2 2.3 2.7 2.3 4.4 0 .6-.1 1.1-.3 1.6 2.1-.9 3.6-3 3.6-5.5 0-3.3-2-6.7-4.6-8.9zM12 21.5a6.5 6.5 0 0 1-6.5-6.5c0-3.1 2-5.4 3.8-7.2 1.1-1.1 2.1-2.2 2.2-3.9 3.9 2.4 7 6.8 7 11.1a6.5 6.5 0 0 1-6.5 6.5z" fill-opacity="0.25"/><path d="M12.6 2.6c.4 2.7-1.2 4.6-2.7 6.1-1.3 1.4-2.4 2.6-2.4 4.8A4.5 4.5 0 0 0 12 18a4.5 4.5 0 0 0 4.5-4.5c0-2.6-1.5-5.2-3.9-7.1-.1 1.2-.5 2.1-1.3 2.9-.5.5-.8 1.1-.7 1.8-.9-.6-1.3-1.5-1.3-2.5 0-1.4.8-2.4 1.7-3.4.7-.8 1.3-1.6 1.6-2.6z"/></svg>`;
      case 'rankup':
        return `<svg ${common}><polyline points="5 15 12 8 19 15"/><polyline points="5 20 12 13 19 20"/><line x1="12" y1="8" x2="12" y2="4"/></svg>`;
      case 'mcp':
        return `<svg ${common}><rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><circle cx="12" cy="12" r="2" fill="${stroke}"/></svg>`;
      case 'gem':
        return `<svg ${common}><polygon points="6 4 18 4 22 9.5 12 20.5 2 9.5 6 4"/><line x1="2" y1="9.5" x2="22" y2="9.5"/><polyline points="12 20.5 8.5 9.5 10.5 4"/><polyline points="12 20.5 15.5 9.5 13.5 4"/></svg>`;
      default:
        return `<svg ${common}><circle cx="12" cy="12" r="7"/></svg>`;
    }
  }

  function applyTransform(smooth) {
    if (!worldEl || !viewportEl) return;
    if (smooth) {
      worldEl.classList.add('upgrade-world-smooth');
      window.setTimeout(() => {
        if (worldEl) worldEl.classList.remove('upgrade-world-smooth');
      }, 300);
    } else {
      worldEl.classList.remove('upgrade-world-smooth');
    }
    worldEl.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;

    const gridSize = Math.max(12, DOT_GRID_BASE * scale);
    viewportEl.style.backgroundSize = `${gridSize}px ${gridSize}px`;
    viewportEl.style.backgroundPosition = `${panX}px ${panY}px`;
  }

  function centerOnCore(smooth) {
    if (!viewportEl) return false;
    const rect = viewportEl.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return false;

    const fitScale = Math.min(1.0, Math.max(0.8, Math.min((rect.width - 120) / 980, (rect.height - 120) / 760)));
    scale = Number(fitScale.toFixed(2));
    // Center Core Node 'start' (0,0) horizontally, with slight upward offset for bottom floating session bar
    panX = Math.round(rect.width / 2);
    panY = Math.round((rect.height - 44) / 2);
    hasCentered = true;
    applyTransform(Boolean(smooth));
    if (hoveredNodeId) positionTooltip(hoveredNodeId);
    return true;
  }

  function getNodeState(node) {
    const S = window.TopCreatorState;
    const lv = S.state.upgradeLevels[node.id] || 0;
    const isCore = node.id === 'start';
    const isMaxed = lv >= node.maxLv;
    const unlocked = S.isNodeUnlocked(node);
    const cost = S.getNodeCost(node, lv);
    const balance = node.currency === 'mcp' ? S.state.resources.mcp : S.state.resources.gold;
    const affordable = unlocked && !isMaxed && balance >= cost;
    return { lv, isCore, isMaxed, unlocked, cost, balance, affordable };
  }

  function spawnPulseRing(node, isMaxNow) {
    if (!effectsLayerEl) return;
    const ring = document.createElement('div');
    ring.className = `upgrade-pulse-ring${isMaxNow ? ' is-max' : ''}`;
    ring.style.left = `${node.x}px`;
    ring.style.top = `${node.y}px`;
    effectsLayerEl.appendChild(ring);
    window.setTimeout(() => ring.remove(), 520);
  }

  function shakeNode(nodeId) {
    const entry = nodeDomMap.get(nodeId);
    if (!entry) return;
    entry.cardEl.classList.remove('upgrade-node-shake');
    void entry.cardEl.offsetWidth;
    entry.cardEl.classList.add('upgrade-node-shake');
  }

  function handleNodeClick(node) {
    const S = window.TopCreatorState;
    const info = getNodeState(node);

    if (!info.unlocked) {
      shakeNode(node.id);
      S.showToast('선행 노드를 먼저 업그레이드하세요!', 'coral');
      return;
    }

    if (info.isMaxed) {
      S.showToast('이미 최대 레벨에 도달한 노드입니다.', 'gold');
      return;
    }

    if (!info.affordable) {
      shakeNode(node.id);
      const unit = node.currency === 'mcp' ? 'MCP' : 'G';
      S.showToast(`재화가 부족합니다! (${S.formatNumber(info.cost)} ${unit} 필요)`, 'coral');
      return;
    }

    if (node.currency === 'mcp') {
      S.state.resources.mcp = Math.max(0, S.state.resources.mcp - info.cost);
    } else {
      S.state.resources.gold = Math.max(0, S.state.resources.gold - info.cost);
    }

    const nextLv = info.lv + 1;
    S.state.upgradeLevels[node.id] = nextLv;
    S.save();
    S.emit('upgrade', {
      nodeId: node.id,
      level: nextLv,
      cost: info.cost,
      currency: node.currency
    });
    S.emit('change', 'upgrade');

    const nowMaxed = nextLv >= node.maxLv;
    spawnPulseRing(node, nowMaxed);
    render();

    if (hoveredNodeId === node.id) {
      updateTooltipContent(node);
      positionTooltip(node.id);
    }

    if (nowMaxed) {
      S.showToast(`${node.name} MAX 달성!`, 'teal');
    } else {
      S.showToast(`${node.name} Lv.${nextLv} 업그레이드!`, 'gold');
    }
  }

  function updateTooltipContent(node) {
    if (!tooltipEl || !node) return;
    const S = window.TopCreatorState;
    const info = getNodeState(node);
    const unit = node.currency === 'mcp' ? 'P' : 'G';
    const unitFull = node.currency === 'mcp' ? 'MCP' : 'G';

    const levelBadgeClass = info.isCore
      ? 'bg-[#E9C46A] text-[#2C2523]'
      : info.isMaxed
      ? 'bg-[#63A389] text-white'
      : info.unlocked
      ? 'bg-[#EAE1D3] text-[#2C2523]'
      : 'bg-[#403732] text-[#C8BBAE]';

    const iconBg = info.isCore
      ? 'bg-[#2B2418] border-[#E9C46A]'
      : info.isMaxed
      ? 'bg-[#1D2A24] border-[#63A389]'
      : info.unlocked
      ? 'bg-[#2B221E] border-[#E76F51]'
      : 'bg-[#201C1A] border-[#4A413B]';

    const iconColor = info.isCore
      ? '#F5D680'
      : info.isMaxed
      ? '#9FD8BF'
      : info.unlocked
      ? '#FFF9F0'
      : '#85786E';

    const currEffectText = info.lv > 0 ? node.effectText(info.lv) : '미강화 (Lv.0)';
    const nextEffectText = !info.isMaxed ? node.effectText(info.lv + 1) : '';

    const parentNames = (node.parents || [])
      .map((pid) => {
        const p = nodeMap.get(pid);
        return p ? p.name : pid;
      })
      .join(', ');

    let costRowHtml = '';
    let hintHtml = '';

    if (info.isMaxed) {
      costRowHtml = `
        <div class="flex items-center justify-between pt-2 border-t border-[#E6DACB]">
          <span class="text-[11px] font-bold text-[#7C6F64]">강화 상태</span>
          <span class="px-2 py-0.5 rounded-md bg-[#63A389] text-white text-xs font-black tracking-wide">MAX</span>
        </div>
      `;
      hintHtml = info.isCore
        ? `<span class="text-[#8E7B56]">채널 운영의 기본 코어 노드입니다</span>`
        : `<span class="text-[#4F8A70]">최대 레벨까지 강화를 완료했습니다</span>`;
    } else {
      const costColor = !info.unlocked
        ? 'text-[#8C7F75]'
        : info.affordable
        ? node.currency === 'mcp'
          ? 'text-[#3D8268]'
          : 'text-[#C2851E]'
        : 'text-[#D65136]';

      const currencyDot = node.currency === 'mcp'
        ? `<span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#63A389] text-white text-[9px] font-black">P</span>`
        : `<span class="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#E9C46A] text-[#2C2523] text-[9px] font-black">G</span>`;

      costRowHtml = `
        <div class="flex items-center justify-between pt-2 border-t border-[#E6DACB]">
          <span class="text-[11px] font-bold text-[#7C6F64]">업그레이드 비용</span>
          <div class="flex items-center gap-1.5 ${costColor} text-sm font-black">
            ${currencyDot}
            <span>${S.formatNumber(info.cost)} ${unit}</span>
          </div>
        </div>
      `;

      if (!info.unlocked) {
        hintHtml = `<span class="text-[#D65136]">선행 노드 [${parentNames}] Lv.${node.unlockParentLv || 1} 필요</span>`;
      } else if (info.affordable) {
        hintHtml = `<span class="text-[#4F8A70]">좌클릭으로 업그레이드</span>`;
      } else {
        hintHtml = `<span class="text-[#D65136]">보유 ${unitFull} 부족 (현재 ${S.formatNumber(info.balance)} ${unit})</span>`;
      }
    }

    const effectBlockHtml = info.isMaxed
      ? `
        <div class="bg-[#F4ECE1] border border-[#E2D4C3] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold text-[#7C6F64]">현재 효과</span>
          <span class="text-xs font-black text-[#3F7B62] text-right">${currEffectText}</span>
        </div>
      `
      : `
        <div class="bg-[#F4ECE1] border border-[#E2D4C3] rounded-xl px-3 py-2 space-y-1">
          <div class="flex items-center justify-between gap-2 text-[11px]">
            <span class="font-bold text-[#7C6F64]">현재 효과</span>
            <span class="font-bold text-[#4A3F3A] text-right">${currEffectText}</span>
          </div>
          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="font-bold text-[#7C6F64]">다음 레벨 →</span>
            <span class="font-black text-[#E76F51] text-right">${nextEffectText}</span>
          </div>
        </div>
      `;

    tooltipEl.innerHTML = `
      <div class="flex items-center gap-2.5 mb-2">
        <div class="w-9 h-9 rounded-xl border-2 ${iconBg} flex items-center justify-center shrink-0">
          ${getNodeIconSvg(node.icon, iconColor).replace(/width="28" height="28"/, 'width="19" height="19"')}
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-[13px] font-black text-[#2C2523] leading-tight truncate">${node.name}</h4>
            <span class="px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0 ${levelBadgeClass}">
              Lv.${info.lv}/${node.maxLv}
            </span>
          </div>
        </div>
      </div>
      <p class="text-[11.5px] font-semibold text-[#6E6156] leading-relaxed break-keep mb-2.5">${node.desc}</p>
      ${effectBlockHtml}
      <div class="mt-2.5">${costRowHtml}</div>
      <div class="mt-2 pt-1.5 border-t border-dashed border-[#DFD2C2] text-[11px] font-extrabold text-center">
        ${hintHtml}
      </div>
    `;
  }

  function positionTooltip(nodeId) {
    if (!tooltipEl || !viewportEl) return;
    const entry = nodeDomMap.get(nodeId);
    if (!entry) return;

    const hostRect = viewportEl.getBoundingClientRect();
    const cardRect = entry.cardEl.getBoundingClientRect();
    if (hostRect.width <= 0 || hostRect.height <= 0) return;

    // Measure exact unscaled layout dimensions of tooltip
    const tipW = tooltipEl.offsetWidth || 288;
    const tipH = tooltipEl.offsetHeight || 190;
    const pad = 14;

    const cardLeft = cardRect.left - hostRect.left;
    const cardRight = cardRect.right - hostRect.left;
    const cardCenterY = (cardRect.top + cardRect.bottom) / 2 - hostRect.top;

    // Prefer right side of node; flip left if overflows right edge
    let left = cardRight + 14;
    if (left + tipW > hostRect.width - pad) {
      left = cardLeft - tipW - 14;
    }
    left = Math.max(pad, Math.min(hostRect.width - tipW - pad, left));

    // Vertically centered on node, clamped away from top/bottom edges
    let top = cardCenterY - tipH / 2;
    const maxTop = Math.max(pad, hostRect.height - tipH - 76);
    top = Math.max(pad, Math.min(maxTop, top));

    tooltipEl.style.left = `${Math.round(left)}px`;
    tooltipEl.style.top = `${Math.round(top)}px`;
  }

  function showTooltip(node) {
    if (!tooltipEl || isDragging) return;
    hoveredNodeId = node.id;
    updateTooltipContent(node);
    tooltipEl.classList.remove('opacity-0', 'scale-95');
    tooltipEl.classList.add('opacity-100', 'scale-100');
    positionTooltip(node.id);
  }

  function hideTooltip() {
    hoveredNodeId = null;
    if (!tooltipEl) return;
    tooltipEl.classList.add('opacity-0', 'scale-95');
    tooltipEl.classList.remove('opacity-100', 'scale-100');
  }

  function buildTreeDom() {
    const S = window.TopCreatorState;
    const nodes = S.UPGRADE_NODES || [];

    nodeMap.clear();
    nodeDomMap.clear();
    edgeDomList.length = 0;
    svgEl.innerHTML = '';
    nodesLayerEl.innerHTML = '';

    nodes.forEach((n) => nodeMap.set(n.id, n));

    // 1. Build SVG connecting edges
    const svgNS = 'http://www.w3.org/2000/svg';
    nodes.forEach((node) => {
      (node.parents || []).forEach((pid) => {
        const parent = nodeMap.get(pid);
        if (!parent) return;

        const glowLine = document.createElementNS(svgNS, 'line');
        glowLine.setAttribute('x1', String(parent.x));
        glowLine.setAttribute('y1', String(parent.y));
        glowLine.setAttribute('x2', String(node.x));
        glowLine.setAttribute('y2', String(node.y));
        glowLine.setAttribute('stroke-linecap', 'round');

        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', String(parent.x));
        line.setAttribute('y1', String(parent.y));
        line.setAttribute('x2', String(node.x));
        line.setAttribute('y2', String(node.y));
        line.setAttribute('stroke-linecap', 'round');

        svgEl.appendChild(glowLine);
        svgEl.appendChild(line);
        edgeDomList.push({ node, parent, line, glowLine });
      });
    });

    // 2. Build interactive node cards
    nodes.forEach((node) => {
      const wrapper = document.createElement('div');
      wrapper.dataset.nodeId = node.id;
      wrapper.className = 'absolute -translate-x-1/2 -translate-y-1/2 select-none';
      wrapper.style.left = `${node.x}px`;
      wrapper.style.top = `${node.y}px`;

      const levelLabel = document.createElement('div');
      levelLabel.className =
        'absolute bottom-[calc(100%+7px)] left-1/2 -translate-x-1/2 whitespace-nowrap flex items-center gap-1 text-xs font-black tracking-tight pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]';

      const cardEl = document.createElement('button');
      cardEl.type = 'button';
      cardEl.setAttribute('aria-label', node.name);
      cardEl.className =
        'w-16 h-16 rounded-2xl bg-[#241F1C] border-[3px] flex items-center justify-center relative cursor-pointer focus:outline-none cozy-node-card';

      const iconHolder = document.createElement('span');
      iconHolder.className = 'flex items-center justify-center pointer-events-none';
      cardEl.appendChild(iconHolder);

      // Currency tag for MCP nodes
      let currencyTag = null;
      if (node.currency === 'mcp') {
        currencyTag = document.createElement('span');
        currencyTag.className =
          'absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-md bg-[#4F8E75] border border-[#171412] text-[9px] font-black text-[#FFFCF8] leading-none pointer-events-none shadow';
        currencyTag.textContent = 'P';
        cardEl.appendChild(currencyTag);
      }

      // Lock overlay badge
      const lockBadge = document.createElement('span');
      lockBadge.className =
        'absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#141110] border border-[#524842] items-center justify-center pointer-events-none';
      lockBadge.style.display = 'none';
      lockBadge.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#9A8E84" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;
      cardEl.appendChild(lockBadge);

      cardEl.addEventListener('mouseenter', () => showTooltip(node));
      cardEl.addEventListener('mouseleave', () => {
        if (hoveredNodeId === node.id) hideTooltip();
      });
      cardEl.addEventListener('click', (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        handleNodeClick(node);
      });

      wrapper.appendChild(levelLabel);
      wrapper.appendChild(cardEl);
      nodesLayerEl.appendChild(wrapper);

      nodeDomMap.set(node.id, {
        node,
        wrapper,
        levelLabel,
        cardEl,
        iconHolder,
        lockBadge,
        currencyTag
      });
    });
  }

  function render() {
    if (!container || !nodesLayerEl) return;

    // Update SVG connecting lines
    edgeDomList.forEach(({ node, line, glowLine }) => {
      const info = getNodeState(node);
      if (info.unlocked) {
        line.setAttribute('stroke', '#FFFBF5');
        line.setAttribute('stroke-width', '4');
        line.removeAttribute('stroke-dasharray');

        if (info.lv > 0) {
          glowLine.setAttribute('stroke', 'rgba(255, 251, 245, 0.2)');
          glowLine.setAttribute('stroke-width', '9');
        } else {
          glowLine.setAttribute('stroke', 'transparent');
          glowLine.setAttribute('stroke-width', '0');
        }
      } else {
        line.setAttribute('stroke', '#4A423C');
        line.setAttribute('stroke-width', '2.5');
        line.setAttribute('stroke-dasharray', '6 6');
        glowLine.setAttribute('stroke', 'transparent');
        glowLine.setAttribute('stroke-width', '0');
      }
    });

    // Update node states
    nodeDomMap.forEach((entry) => {
      const { node, levelLabel, cardEl, iconHolder, lockBadge } = entry;
      const info = getNodeState(node);

      // Reset state styling classes
      cardEl.classList.remove(
        'border-[#E9C46A]',
        'border-[#63A389]',
        'border-[#E76F51]',
        'border-[#7A6355]',
        'border-[#3C3530]',
        'cozy-node-gold',
        'cozy-node-maxed',
        'cozy-node-red',
        'cozy-node-locked',
        'shadow-[0_4px_0_#3E332D]'
      );

      let iconColor = '#FFF9F0';

      if (info.isCore) {
        cardEl.classList.add('border-[#E9C46A]', 'cozy-node-gold');
        iconColor = '#F5D680';
        levelLabel.innerHTML = `<span class="text-[#F5D680] text-[13px] font-black">Lv.${info.lv}</span>`;
        lockBadge.style.display = 'none';
      } else if (info.isMaxed) {
        cardEl.classList.add('border-[#63A389]', 'cozy-node-maxed');
        iconColor = '#9FD8BF';
        levelLabel.innerHTML = `
          <span class="text-[#A8DFC6] text-[13px] font-black">Lv.${info.lv}</span>
          <span class="px-1.5 py-0.5 rounded-full bg-[#E9C46A] text-[#2C2523] text-[9px] font-black leading-none">MAX</span>
        `;
        lockBadge.style.display = 'none';
      } else if (info.unlocked && info.affordable) {
        cardEl.classList.add('border-[#E76F51]', 'cozy-node-red');
        iconColor = '#FFF9F0';
        levelLabel.innerHTML = `
          <span class="text-[#FFF9F0] text-[13px] font-black">Lv.${info.lv}</span>
          <span class="text-[#9E9086] text-[10px] font-bold">/${node.maxLv}</span>
        `;
        lockBadge.style.display = 'none';
      } else if (info.unlocked) {
        cardEl.classList.add('border-[#7A6355]', 'shadow-[0_4px_0_#3E332D]');
        iconColor = '#C4B5A7';
        levelLabel.innerHTML = `
          <span class="text-[#D8CCC0] text-[13px] font-black">Lv.${info.lv}</span>
          <span class="text-[#7C6F64] text-[10px] font-bold">/${node.maxLv}</span>
        `;
        lockBadge.style.display = 'none';
      } else {
        cardEl.classList.add('border-[#3C3530]', 'cozy-node-locked');
        iconColor = '#6B6058';
        levelLabel.innerHTML = `<span class="text-[#6B6058] text-[11px] font-bold">Lv.0/${node.maxLv}</span>`;
        lockBadge.style.display = 'flex';
      }

      iconHolder.innerHTML = getNodeIconSvg(node.icon, iconColor);
    });

    if (hoveredNodeId && nodeMap.has(hoveredNodeId)) {
      updateTooltipContent(nodeMap.get(hoveredNodeId));
      positionTooltip(hoveredNodeId);
    }
  }

  function setupInteractions() {
    // 1. Mouse Pan (left-drag on empty canvas, or middle/right drag anywhere on canvas)
    const onMouseDown = (e) => {
      if (e.target.closest('[data-upgrade-help]')) return;
      const onNode = Boolean(e.target.closest('[data-node-id]'));

      const allowPan =
        (e.button === 0 && !onNode) ||
        e.button === 1 ||
        e.button === 2;

      if (!allowPan) return;

      e.preventDefault();
      isDragging = true;
      dragButton = e.button;
      didRightDrag = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragOriginPanX = panX;
      dragOriginPanY = panY;
      viewportEl.style.cursor = 'grabbing';
      hideTooltip();
    };

    const onMouseMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (dragButton === 2 && (Math.abs(dx) > 3 || Math.abs(dy) > 3)) {
        didRightDrag = true;
      }
      panX = dragOriginPanX + dx;
      panY = dragOriginPanY + dy;
      applyTransform(false);
    };

    const onMouseUp = () => {
      if (!isDragging) return;
      isDragging = false;
      dragButton = -1;
      if (viewportEl) viewportEl.style.cursor = 'grab';
    };

    const onContextMenu = (e) => {
      if (didRightDrag) {
        e.preventDefault();
        didRightDrag = false;
      }
    };

    // 2. Mouse Wheel Zoom (anchored cleanly around pointer)
    const onWheel = (e) => {
      if (e.target.closest('[data-upgrade-help]')) return;
      e.preventDefault();

      const rect = viewportEl.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      const worldX = (mx - panX) / scale;
      const worldY = (my - panY) / scale;

      const clampedDelta = Math.max(-160, Math.min(160, e.deltaY));
      const zoomFactor = Math.exp(-clampedDelta * 0.0016);
      const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale * zoomFactor));

      scale = nextScale;
      panX = mx - worldX * scale;
      panY = my - worldY * scale;
      applyTransform(false);

      if (hoveredNodeId) {
        positionTooltip(hoveredNodeId);
      }
    };

    // 3. Double-click empty canvas to smoothly re-center on Core Node 1
    const onDblClick = (e) => {
      if (e.target.closest('[data-node-id]') || e.target.closest('[data-upgrade-help]')) return;
      centerOnCore(true);
    };

    // 4. Touch pan on empty space
    let touchActive = false;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchOriginX = 0;
    let touchOriginY = 0;

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      if (e.target.closest('[data-node-id]') || e.target.closest('[data-upgrade-help]')) return;
      touchActive = true;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchOriginX = panX;
      touchOriginY = panY;
      hideTooltip();
    };

    const onTouchMove = (e) => {
      if (!touchActive || e.touches.length !== 1) return;
      e.preventDefault();
      panX = touchOriginX + (e.touches[0].clientX - touchStartX);
      panY = touchOriginY + (e.touches[0].clientY - touchStartY);
      applyTransform(false);
    };

    const onTouchEnd = () => {
      touchActive = false;
    };

    // 5. Space or R shortcut to re-center when upgrade tab is visible
    const onKeyDown = (e) => {
      if (!container || container.offsetParent === null) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' || e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        centerOnCore(true);
      }
    };

    // 6. Help '?' hover popover with smooth show/hide
    let helpHideTimer = null;
    const showHelp = () => {
      if (helpHideTimer) {
        clearTimeout(helpHideTimer);
        helpHideTimer = null;
      }
      if (!helpPopoverEl) return;
      helpPopoverEl.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
      helpPopoverEl.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
    };
    const scheduleHideHelp = () => {
      if (helpHideTimer) clearTimeout(helpHideTimer);
      helpHideTimer = window.setTimeout(() => {
        if (!helpPopoverEl) return;
        helpPopoverEl.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
        helpPopoverEl.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
      }, 90);
    };

    viewportEl.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    viewportEl.addEventListener('contextmenu', onContextMenu);
    viewportEl.addEventListener('wheel', onWheel, { passive: false });
    viewportEl.addEventListener('dblclick', onDblClick);
    viewportEl.addEventListener('touchstart', onTouchStart, { passive: true });
    viewportEl.addEventListener('touchmove', onTouchMove, { passive: false });
    viewportEl.addEventListener('touchend', onTouchEnd);
    window.addEventListener('keydown', onKeyDown);

    helpWrapperEl.addEventListener('mouseenter', showHelp);
    helpWrapperEl.addEventListener('mouseleave', scheduleHideHelp);
    helpWrapperEl.addEventListener('focusin', showHelp);
    helpWrapperEl.addEventListener('focusout', scheduleHideHelp);

    // ResizeObserver ensures centering once tab transitions from hidden -> visible
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (!hasCentered) {
          centerOnCore(false);
        }
      });
      resizeObserver.observe(viewportEl);
    }

    const unsub = window.TopCreatorState.subscribe(() => {
      render();
    });

    cleanupFns.push(
      () => viewportEl && viewportEl.removeEventListener('mousedown', onMouseDown),
      () => window.removeEventListener('mousemove', onMouseMove),
      () => window.removeEventListener('mouseup', onMouseUp),
      () => viewportEl && viewportEl.removeEventListener('contextmenu', onContextMenu),
      () => viewportEl && viewportEl.removeEventListener('wheel', onWheel),
      () => viewportEl && viewportEl.removeEventListener('dblclick', onDblClick),
      () => viewportEl && viewportEl.removeEventListener('touchstart', onTouchStart),
      () => viewportEl && viewportEl.removeEventListener('touchmove', onTouchMove),
      () => viewportEl && viewportEl.removeEventListener('touchend', onTouchEnd),
      () => window.removeEventListener('keydown', onKeyDown),
      () => helpWrapperEl && helpWrapperEl.removeEventListener('mouseenter', showHelp),
      () => helpWrapperEl && helpWrapperEl.removeEventListener('mouseleave', scheduleHideHelp),
      () => helpWrapperEl && helpWrapperEl.removeEventListener('focusin', showHelp),
      () => helpWrapperEl && helpWrapperEl.removeEventListener('focusout', scheduleHideHelp),
      () => resizeObserver && resizeObserver.disconnect(),
      () => unsub && unsub()
    );
  }

  function cleanup() {
    cleanupFns.forEach((fn) => {
      try { fn(); } catch (e) {}
    });
    cleanupFns = [];
  }

  function mount(containerEl) {
    if (!containerEl) return;
    cleanup();
    injectStylesOnce();

    container = containerEl;
    hasCentered = false;
    hoveredNodeId = null;

    container.innerHTML = `
      <div id="upgrade-viewport" class="w-full h-full relative overflow-hidden upgrade-canvas-bg cursor-grab select-none">
        <!-- Pan & Zoom World Layer -->
        <div id="upgrade-world" class="absolute top-0 left-0 origin-top-left will-change-transform">
          <svg
            id="upgrade-edges-svg"
            width="${SVG_HALF * 2}"
            height="${SVG_HALF * 2}"
            viewBox="${-SVG_HALF} ${-SVG_HALF} ${SVG_HALF * 2} ${SVG_HALF * 2}"
            class="absolute pointer-events-none overflow-visible"
            style="left:${-SVG_HALF}px; top:${-SVG_HALF}px;"
          ></svg>
          <div id="upgrade-effects-layer" class="absolute top-0 left-0 pointer-events-none"></div>
          <div id="upgrade-nodes-layer" class="absolute top-0 left-0"></div>
        </div>

        <!-- Floating Node Hover Tooltip (Unity UpgradeTooltip style) -->
        <div
          id="upgrade-node-tooltip"
          class="absolute z-40 w-72 bg-[#FFFCF8] border-2 border-[#D8C7B2] rounded-2xl p-3.5 shadow-[0_16px_36px_rgba(0,0,0,0.6)] pointer-events-none opacity-0 scale-95 transition-[opacity,transform] duration-150"
          style="left:0; top:0;"
        ></div>

        <!-- Bottom-Right Brown Square '?' Help Button + Hover Memo Popover (PDF Page 1-2) -->
        <div id="upgrade-help-wrapper" data-upgrade-help="true" class="absolute bottom-5 right-5 z-30">
          <!-- Hover Memo Popover directly above '?' matching Top-Right Message Memo -->
          <div
            id="upgrade-help-popover"
            class="absolute bottom-[64px] right-0 w-80 opacity-0 translate-y-2 pointer-events-none transition-all duration-200 origin-bottom-right"
          >
            <div class="cozy-memo-popover cozy-memo-tail-bottom p-4">
              <div class="flex items-center gap-2 pb-2.5 mb-2.5 border-b-2 border-[#D7C7B2]">
                <span class="w-6 h-6 rounded-lg bg-[#D9C8B2] border border-[#C2AE95] flex items-center justify-center text-xs font-black text-[#3A3029]">?</span>
                <h4 class="text-sm font-black text-[#2C2523] tracking-tight">노드 업그레이드 안내</h4>
              </div>
              <ul class="space-y-2 text-[12px] leading-relaxed text-[#4A3F3A] break-keep">
                <li class="flex items-start gap-2">
                  <span class="shrink-0 mt-0.5">🖱️</span>
                  <span><strong class="text-[#2C2523] font-black">좌클릭 (업그레이드)</strong>: 해금된 노드를 클릭하여 수익(Gold) 또는 MCP로 능력을 강화합니다.</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="shrink-0 mt-0.5">✋</span>
                  <span><strong class="text-[#2C2523] font-black">드래그 (화면 이동)</strong>: 빈 검은 배경을 드래그하여 넓은 노드 트리를 자유롭게 탐색합니다.</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="shrink-0 mt-0.5">🔍</span>
                  <span><strong class="text-[#2C2523] font-black">마우스 휠 (확대/축소)</strong>: 스크롤로 트리를 확대하거나 한눈에 축소해 볼 수 있습니다.</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="shrink-0 mt-0.5">🔗</span>
                  <span><strong class="text-[#2C2523] font-black">노드 해금 규칙</strong>: 중앙 코어(▶)에서 연결된 선행 노드를 강화하면 다음 단계 노드가 열립니다.</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="shrink-0 mt-0.5">✨</span>
                  <span><strong class="text-[#2C2523] font-black">단축 팁</strong>: 빈 공간 더블클릭 시 중앙 코어로 시점이 정렬됩니다.</span>
                </li>
              </ul>
            </div>
          </div>

          <!-- Invisible hover bridge between '?' button and popover -->
          <div class="absolute bottom-12 right-0 w-16 h-5"></div>

          <!-- Brown Square '?' Button -->
          <button
            type="button"
            aria-label="노드 업그레이드 도움말"
            class="w-12 h-12 rounded-xl upgrade-help-btn flex items-center justify-center text-xl font-black cursor-help focus:outline-none"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9.1 9a3.1 3.1 0 0 1 5.9 1c0 2-3 2.7-3 4.3"/>
              <circle cx="12" cy="18.2" r="1.2" fill="currentColor" stroke="none"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    viewportEl = container.querySelector('#upgrade-viewport');
    worldEl = container.querySelector('#upgrade-world');
    svgEl = container.querySelector('#upgrade-edges-svg');
    effectsLayerEl = container.querySelector('#upgrade-effects-layer');
    nodesLayerEl = container.querySelector('#upgrade-nodes-layer');
    tooltipEl = container.querySelector('#upgrade-node-tooltip');
    helpWrapperEl = container.querySelector('#upgrade-help-wrapper');
    helpPopoverEl = container.querySelector('#upgrade-help-popover');

    buildTreeDom();
    setupInteractions();
    render();
    centerOnCore(false);
  }

  function onShow() {
    window.requestAnimationFrame(() => {
      if (!hasCentered) {
        centerOnCore(false);
      } else {
        applyTransform(false);
      }
      render();
    });
  }

  window.TopCreatorModules.upgrade = {
    mount,
    render,
    onShow
  };
})();
