// ============================================================================
// Top Creator - Upgrade Tree Module (Pan & Zoom Node Tree + Hover Help Memo)
// PDF Page 1-3 + Revision Items 3 & 4: Full-bleed deep black canvas, pan/zoom
// 24-node skill tree, exact 4-state node frames (Sky Blue / Gray / Yellow / Red)
// with official sliced UpgradeIcons.png icons, tooltip, and '?' help legend.
// ============================================================================
(function () {
  window.TopCreatorModules = window.TopCreatorModules || {};

  const MIN_SCALE = 0.52;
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
  let scale = 0.86;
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
        width: 74px;
        height: 74px;
        border-radius: 20px;
        border: 4px solid #EDE354;
        box-shadow: 0 0 20px rgba(237, 227, 84, 0.72);
        pointer-events: none;
        animation: upgradePulseRing 0.48s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .upgrade-pulse-ring.is-max {
        border-color: #56B4E9;
        box-shadow: 0 0 24px rgba(86, 180, 233, 0.8);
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

  function centerView(smooth) {
    if (!viewportEl) return false;
    const rect = viewportEl.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return false;

    const fitScale = Math.min(0.86, Math.max(0.58, Math.min((rect.width - 80) / 1040, (rect.height - 96) / 700)));
    scale = Number(fitScale.toFixed(2));
    // Center Core Node 'start' (0,0) horizontally, with slight upward offset for bottom floating session bar
    panX = Math.round(rect.width / 2);
    panY = Math.round((rect.height - 56) / 2);
    hasCentered = true;
    applyTransform(Boolean(smooth));
    if (hoveredNodeId) positionTooltip(hoveredNodeId);
    return true;
  }

  function getNodeState(node) {
    const S = window.TopCreatorState;
    const lv = S.state.upgradeLevels[node.id] || 0;
    const isMaxed = lv >= node.maxLv;
    const unlocked = S.isNodeUnlocked(node);
    const cost = S.getNodeCost(node, lv);
    const balance = node.currency === 'mcp' ? S.state.resources.mcp : S.state.resources.gold;
    const canAfford = unlocked && !isMaxed && balance >= cost;
    return { lv, isMaxed, unlocked, cost, balance, canAfford };
  }

  function getNodeStateClass(info) {
    if (info.isMaxed) return 'cozy-node-maxed';
    if (!info.unlocked) return 'cozy-node-locked';
    if (info.canAfford) return 'cozy-node-affordable';
    return 'cozy-node-unaffordable';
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

    if (!info.canAfford) {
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

    const levelBadgeClass = info.isMaxed
      ? 'bg-[#56B4E9] text-[#0B1E2A]'
      : !info.unlocked
      ? 'bg-[#D4D4D4] text-[#46423E]'
      : info.canAfford
      ? 'bg-[#EDE354] text-[#2C2523]'
      : 'bg-[#E35656] text-white';

    const iconFrameBorder = info.isMaxed
      ? 'border-[#56B4E9]'
      : !info.unlocked
      ? 'border-[#D4D4D4]'
      : info.canAfford
      ? 'border-[#EDE354]'
      : 'border-[#E35656]';

    const iconImgFilterClass = !info.unlocked ? ' grayscale brightness-50 opacity-75' : '';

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
          <span class="px-2 py-0.5 rounded-md bg-[#56B4E9] text-[#0B1E2A] text-xs font-black tracking-wide">MAX</span>
        </div>
      `;
      hintHtml = `<span class="text-[#2277A8]">최대 레벨까지 강화를 완료했습니다</span>`;
    } else {
      const costColor = !info.unlocked
        ? 'text-[#8C7F75]'
        : info.canAfford
        ? node.currency === 'mcp'
          ? 'text-[#3D8268]'
          : 'text-[#B58214]'
        : 'text-[#C93B3B]';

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
        hintHtml = `<span class="text-[#78706A]">선행 노드 [${parentNames}] Lv.${node.unlockParentLv || 1} 필요</span>`;
      } else if (info.canAfford) {
        hintHtml = `<span class="text-[#8E7C0C]">좌클릭으로 업그레이드 가능</span>`;
      } else {
        hintHtml = `<span class="text-[#C93B3B]">보유 ${unitFull} 부족 (현재 ${S.formatNumber(info.balance)} ${unit})</span>`;
      }
    }

    const effectBlockHtml = info.isMaxed
      ? `
        <div class="bg-[#F4ECE1] border border-[#E2D4C3] rounded-xl px-3 py-2 flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold text-[#7C6F64]">현재 효과</span>
          <span class="text-xs font-black text-[#2277A8] text-right">${currEffectText}</span>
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
        <div class="w-10 h-10 rounded-xl bg-[#000000] border-[3px] ${iconFrameBorder} flex items-center justify-center shrink-0">
          <img src="${node.iconImg}" alt="${node.name}" draggable="false" class="w-6 h-6 object-contain pointer-events-none select-none${iconImgFilterClass}" />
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
        'w-[70px] h-[70px] flex items-center justify-center relative cursor-pointer focus:outline-none cozy-node-card';

      cardEl.innerHTML = `<img src="${node.iconImg}" alt="${node.name}" draggable="false" class="w-11 h-11 object-contain pointer-events-none select-none" />`;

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
        cardEl
      });
    });
  }

  function render() {
    if (!container || !nodesLayerEl) return;

    // Update SVG connecting lines (#FFFBF5 solid for unlocked, #5A544E dashed for locked)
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
        line.setAttribute('stroke', '#5A544E');
        line.setAttribute('stroke-width', '2.5');
        line.setAttribute('stroke-dasharray', '6 6');
        glowLine.setAttribute('stroke', 'transparent');
        glowLine.setAttribute('stroke-width', '0');
      }
    });

    // Update node states (EXACTLY ONE of the 4 official border state classes)
    nodeDomMap.forEach((entry) => {
      const { node, levelLabel, cardEl } = entry;
      const info = getNodeState(node);

      cardEl.classList.remove(
        'cozy-node-maxed',
        'cozy-node-locked',
        'cozy-node-affordable',
        'cozy-node-unaffordable'
      );

      const stateClass = getNodeStateClass(info);
      cardEl.classList.add(stateClass);

      if (info.isMaxed) {
        levelLabel.innerHTML = `
          <span class="text-[#7CCBF4] text-[13px] font-black">Lv.${info.lv}</span>
          <span class="px-1.5 py-0.5 rounded-full bg-[#56B4E9] text-[#0B1E2A] text-[9px] font-black leading-none">MAX</span>
        `;
      } else if (!info.unlocked) {
        levelLabel.innerHTML = `<span class="text-[#A8A4A0] text-[11px] font-bold">Lv.0/${node.maxLv}</span>`;
      } else if (info.canAfford) {
        levelLabel.innerHTML = `
          <span class="text-[#F5EC72] text-[13px] font-black">Lv.${info.lv}</span>
          <span class="text-[#B8B09C] text-[10px] font-bold">/${node.maxLv}</span>
        `;
      } else {
        levelLabel.innerHTML = `
          <span class="text-[#F07A7A] text-[13px] font-black">Lv.${info.lv}</span>
          <span class="text-[#9E8B8B] text-[10px] font-bold">/${node.maxLv}</span>
        `;
      }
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
      centerView(true);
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
        centerView(true);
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
          centerView(false);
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

              <!-- Compact 4-Color Node Frame Legend (PDF Revision Item 3) -->
              <div class="mt-3 pt-2.5 border-t-2 border-[#D7C7B2]">
                <div class="text-[11px] font-black text-[#2C2523] mb-2">노드 테두리 상태</div>
                <div class="grid grid-cols-2 gap-1.5 text-[11px] font-bold text-[#4A3F3A]">
                  <div class="flex items-center gap-1.5 bg-[#F5EFE6]/85 border border-[#D8C8B4] rounded-lg px-2 py-1">
                    <span class="w-4 h-4 rounded-[5px] bg-[#000000] border-[2.5px] border-[#E35656] shrink-0"></span>
                    <span class="truncate"><strong class="text-[#B83232]">빨강</strong> 재화 부족</span>
                  </div>
                  <div class="flex items-center gap-1.5 bg-[#F5EFE6]/85 border border-[#D8C8B4] rounded-lg px-2 py-1">
                    <span class="w-4 h-4 rounded-[5px] bg-[#000000] border-[2.5px] border-[#D4D4D4] shrink-0"></span>
                    <span class="truncate"><strong class="text-[#6B6560]">회색</strong> 미해금</span>
                  </div>
                  <div class="flex items-center gap-1.5 bg-[#F5EFE6]/85 border border-[#D8C8B4] rounded-lg px-2 py-1">
                    <span class="w-4 h-4 rounded-[5px] bg-[#000000] border-[2.5px] border-[#EDE354] shrink-0"></span>
                    <span class="truncate"><strong class="text-[#8E7F0B]">노랑</strong> 구매 가능</span>
                  </div>
                  <div class="flex items-center gap-1.5 bg-[#F5EFE6]/85 border border-[#D8C8B4] rounded-lg px-2 py-1">
                    <span class="w-4 h-4 rounded-[5px] bg-[#000000] border-[2.5px] border-[#56B4E9] shrink-0"></span>
                    <span class="truncate"><strong class="text-[#2277A8]">하늘색</strong> 최대 강화</span>
                  </div>
                </div>
              </div>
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
    centerView(false);
  }

  function onShow() {
    window.requestAnimationFrame(() => {
      if (!hasCentered) {
        centerView(false);
      } else {
        applyTransform(false);
      }
      render();
    });
  }

  window.TopCreatorModules.upgrade = {
    mount,
    render,
    onShow,
    centerView
  };
})();
