// ============================================================================
// Top Creator - In-Game Session Screen (Crown-Jewel Interactive Canvas Module)
// Progressive World Map Zoom-Out (Session 1 South Korea -> Session 20 Global),
// Cozy Animated Viewer Sprites, Auto+Click Attack Aura, Organic Day-to-Night
// Brightness Progression (NO timer UI), Minimal Non-Intrusive Bottom-Left HUD,
// and Cozy Session Result Overlay -> Return to Channel Studio.
// ============================================================================
(function () {
  'use strict';

  window.TopCreatorModules = window.TopCreatorModules || {};

  // --------------------------------------------------------------------------
  // Sprite Manifest (Exact pixel dimensions verified against assets/viewers/)
  // --------------------------------------------------------------------------
  const MAP_SRC = 'assets/world_map_cozy.png';
  const SPRITE_SPECS = {
    // 4-frame horizontal sprite sheets (1024x341 -> 256x341 per frame)
    bed:            { src: 'assets/viewers/bed.png',            frames: 4, fw: 256, fh: 341, fps: 2.6, mobile: false, defaultFacing: 1,  scaleBoost: 1.08 },
    hammock:        { src: 'assets/viewers/hammock.png',        frames: 4, fw: 256, fh: 341, fps: 3.1, mobile: false, defaultFacing: 1,  scaleBoost: 1.32 },
    walk_yellow:    { src: 'assets/viewers/walk_yellow.png',    frames: 4, fw: 256, fh: 341, fps: 6.8, mobile: true,  defaultFacing: 1,  scaleBoost: 1.06 },
    walk_green:     { src: 'assets/viewers/walk_green.png',     frames: 4, fw: 256, fh: 341, fps: 6.8, mobile: true,  defaultFacing: 1,  scaleBoost: 1.06 },
    walk_purple:    { src: 'assets/viewers/walk_purple.png',    frames: 4, fw: 256, fh: 341, fps: 6.8, mobile: true,  defaultFacing: -1, scaleBoost: 1.06 },
    // Static top-down cozy illustrations (256x256)
    armchair:       { src: 'assets/viewers/armchair.png',       frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 1.04 },
    desk_chair:     { src: 'assets/viewers/desk_chair.png',     frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 1.04 },
    sofa_red:       { src: 'assets/viewers/sofa_red.png',       frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 1.10 },
    beanbag_purple: { src: 'assets/viewers/beanbag_purple.png', frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 0.98 },
    beanbag_green:  { src: 'assets/viewers/beanbag_green.png',  frames: 1, fw: 256, fh: 256, fps: 0,   mobile: false, defaultFacing: 1,  scaleBoost: 0.98 }
  };

  const NORMAL_SPRITES = ['bed', 'armchair', 'desk_chair', 'sofa_red', 'beanbag_purple', 'beanbag_green'];
  const COZY_CONFETTI = ['#E76F51', '#E9C46A', '#63A389', '#4A90E2', '#F4A261', '#FFFCF8'];

  // Shared preloaded images
  let worldMapImg = null;
  const spriteImages = {};
  let assetsInitialized = false;

  function preloadAssets() {
    if (assetsInitialized) return;
    assetsInitialized = true;

    worldMapImg = new Image();
    worldMapImg.src = MAP_SRC;

    Object.keys(SPRITE_SPECS).forEach((key) => {
      const img = new Image();
      img.src = SPRITE_SPECS[key].src;
      spriteImages[key] = img;
    });
  }

  // --------------------------------------------------------------------------
  // Module DOM & Runtime State
  // --------------------------------------------------------------------------
  let rootEl = null;
  let canvas = null;
  let ctx = null;
  let hudEl = null;
  let hudSessionEl = null;
  let hudSubsEl = null;
  let hudLikesEl = null;
  let hudCommentsEl = null;
  let hudViewsEl = null;
  let escOverlayEl = null;
  let resultOverlayEl = null;
  let resultCardEl = null;

  let listenersBound = false;
  let rafId = null;
  let lastFrameTime = 0;

  let canvasW = 1280;
  let canvasH = 720;
  let dpr = 1;

  // Active session state
  let running = false;
  let paused = false;
  let ended = false;
  let hasCommittedResult = false;
  let sessionNumber = 1;
  let combat = null;
  let targetCam = null;
  let ownedSet = new Set();

  // Camera intro settle glide (0.65s ease-out from scale * 1.12 -> scale)
  const GLIDE_DURATION = 0.65;
  let sessionElapsed = 0;
  let curCamScale = 8.2;
  let curCamCx = 0.793;
  let curCamCy = 0.406;

  // Time (strictly represented via daylight -> night brightness, NEVER a timer UI)
  let maxDuration = 25;
  let remainingTime = 25;
  let totalRegenAdded = 0;
  let energyDrinkUsed = false;
  let sunBurstFlash = 0;
  let algorithmBurstActive = false;

  // Cursor & combat timers
  let pointerX = 640;
  let pointerY = 360;
  let trailX = 640;
  let trailY = 360;
  let pointerInside = true;
  let autoAttackTimer = 0;
  let clickCooldown = 0;
  let spawnTimer = 0;
  let bombTimer = 2.8;
  let cursorPulse = 0;

  // Internal cozy fever momentum (visual aura only, zero HUD clutter)
  let feverCharge = 0;
  let feverTimeLeft = 0;
  let feverPowerBonus = 0;
  let subAttackMult = 1;

  // Session counters
  let earned = {
    views: 0,
    likes: 0,
    comments: 0,
    subs: 0,
    gold: 0,
    kills: 0,
    subKills: 0,
    attacks: 0,
    crits: 0
  };
  let displayedHud = {
    views: 0,
    likes: 0,
    comments: 0,
    subs: 0
  };
  let finalResultPayload = null;

  // Dynamic entities & visual effects
  let nextViewerId = 1;
  let viewers = [];
  let popGhosts = [];
  let particles = [];
  let ripples = [];
  let floatingTexts = [];
  let flyingOrbs = [];
  let chainArcs = [];
  let bombBursts = [];

  // --------------------------------------------------------------------------
  // Helpers
  // --------------------------------------------------------------------------
  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function fmtCompact(n) {
    if (window.TopCreatorState && window.TopCreatorState.formatCompact) {
      return window.TopCreatorState.formatCompact(n);
    }
    return Math.floor(n).toLocaleString('ko-KR');
  }

  function fmtNumber(n) {
    if (window.TopCreatorState && window.TopCreatorState.formatNumber) {
      return window.TopCreatorState.formatNumber(n);
    }
    return Math.floor(n).toLocaleString('ko-KR');
  }

  // --------------------------------------------------------------------------
  // Aspect-Correct World Map Projection (Norm <-> Screen)
  // --------------------------------------------------------------------------
  function getMapMetrics(scaleOverride, cxOverride, cyOverride) {
    const md = window.TopCreatorMapData || { imageWidth: 1920, imageHeight: 1080 };
    const mapW = md.imageWidth || 1920;
    const mapH = md.imageHeight || 1080;
    const sc = scaleOverride !== undefined ? scaleOverride : curCamScale;
    const cx = cxOverride !== undefined ? cxOverride : curCamCx;
    const cy = cyOverride !== undefined ? cyOverride : curCamCy;

    // Fit full 1920x1080 world map cleanly at Session 20 (scale = 1.0) without
    // distortion or clipping continents; seamless #F5EFE6 ocean fills any extra margin.
    // At early sessions (scale > 1), map fills 100% of viewport and centers Korea dead-center.
    const baseScale = Math.min(canvasW / mapW, canvasH / mapH);
    const drawW = mapW * baseScale * sc;
    const drawH = mapH * baseScale * sc;
    const imgX = canvasW * 0.5 - cx * drawW;
    const imgY = canvasH * 0.5 - cy * drawH;
    return { mapW, mapH, baseScale, drawW, drawH, imgX, imgY, cx, cy, sc };
  }

  function normToScreen(nx, ny, metrics) {
    const m = metrics || getMapMetrics();
    return {
      x: canvasW * 0.5 + (nx - m.cx) * m.drawW,
      y: canvasH * 0.5 + (ny - m.cy) * m.drawH
    };
  }

  function screenToNorm(sx, sy, metrics) {
    const m = metrics || getMapMetrics();
    return {
      x: m.cx + (sx - canvasW * 0.5) / m.drawW,
      y: m.cy + (sy - canvasH * 0.5) / m.drawH
    };
  }

  function getViewerBaseSize() {
    const t = targetCam ? targetCam.t : 0;
    // Cozy ~64px in Session 1 (South Korea), smoothly tightening to ~44px by Session 20 (Global)
    const responsiveScale = clamp(Math.min(canvasW / 1280, canvasH / 720), 0.78, 1.18);
    return Math.round(lerp(64, 44, t) * responsiveScale);
  }

  function getMaxViewersOnMap() {
    const t = targetCam ? targetCam.t : 0;
    return Math.round(lerp(42, 96, t));
  }

  function isInsideHudAvoidZone(sx, sy) {
    // Keep spawns clear of the compact bottom-left HUD rectangle
    return sx < 192 && sy > canvasH - 186;
  }

  function getHudOrbTarget() {
    if (hudEl) {
      const rect = hudEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.5 };
      }
    }
    return { x: 86, y: canvasH - 86 };
  }

  // --------------------------------------------------------------------------
  // Viewer Spawning (Land-Aware inside Visible Bounds)
  // --------------------------------------------------------------------------
  function pickViewerArchetype() {
    const subUpgradeLv = (window.TopCreatorState && window.TopCreatorState.state.upgradeLevels.sub_unlock) || 0;
    const subChance = clamp(0.13 + subUpgradeLv * 0.01, 0.13, 0.24);
    const likeChance = 0.12;
    const commentChance = 0.11;
    const r = Math.random();

    if (r < subChance) {
      const spriteKey = Math.random() < 0.52 ? 'walk_yellow' : 'hammock';
      return { type: 'sub_bonus', spriteKey };
    }
    if (r < subChance + likeChance) {
      const spriteKey = Math.random() < 0.58 ? 'walk_green' : (Math.random() < 0.5 ? 'beanbag_green' : 'armchair');
      return { type: 'like_bonus', spriteKey };
    }
    if (r < subChance + likeChance + commentChance) {
      const spriteKey = Math.random() < 0.58 ? 'walk_purple' : (Math.random() < 0.5 ? 'beanbag_purple' : 'sofa_red');
      return { type: 'comment_bonus', spriteKey };
    }

    const spriteKey = NORMAL_SPRITES[Math.floor(Math.random() * NORMAL_SPRITES.length)];
    return { type: 'normal', spriteKey };
  }

  function findSpawnNormPoint(viewerSize) {
    const md = window.TopCreatorMapData;
    const settledMetrics = getMapMetrics(targetCam.scale, targetCam.cx, targetCam.cy);
    const margin = Math.max(42, viewerSize * 0.72);
    const minSpacing = viewerSize * 0.52;
    const isEarlyKorea = sessionNumber <= 2;

    let bestFallback = null;

    for (let attempt = 0; attempt < 24; attempt++) {
      let sx;
      let sy;

      // For Session 1..2 gently bias ~35% of attempts near center (Korean peninsula)
      if (isEarlyKorea && attempt < 8 && Math.random() < 0.45) {
        sx = canvasW * 0.5 + randRange(-canvasW * 0.24, canvasW * 0.24);
        sy = canvasH * 0.5 + randRange(-canvasH * 0.24, canvasH * 0.24);
      } else {
        sx = randRange(margin, Math.max(margin + 10, canvasW - margin));
        sy = randRange(margin, Math.max(margin + 10, canvasH - margin));
      }

      if (isInsideHudAvoidZone(sx, sy)) continue;

      const norm = screenToNorm(sx, sy, settledMetrics);
      if (norm.x < 0.015 || norm.x > 0.985 || norm.y < 0.02 || norm.y > 0.98) continue;

      const onLand = md && typeof md.isLand === 'function' ? md.isLand(norm.x, norm.y) : true;
      if (!onLand) continue;

      if (!bestFallback) bestFallback = norm;

      // Prefer cozy spacing away from existing viewers on early attempts
      if (attempt < 14) {
        let tooClose = false;
        for (let i = 0; i < viewers.length; i++) {
          const vp = normToScreen(viewers[i].nx, viewers[i].ny, settledMetrics);
          const dx = vp.x - sx;
          const dy = vp.y - sy;
          if (dx * dx + dy * dy < minSpacing * minSpacing) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;
      }

      return norm;
    }

    if (bestFallback) return bestFallback;

    // Clean center-biased fallback if land mask sampling was crowded
    for (let k = 0; k < 8; k++) {
      const fx = canvasW * 0.5 + randRange(-canvasW * 0.30, canvasW * 0.30);
      const fy = canvasH * 0.5 + randRange(-canvasH * 0.28, canvasH * 0.28);
      if (!isInsideHudAvoidZone(fx, fy)) {
        const n = screenToNorm(fx, fy, settledMetrics);
        return { x: clamp(n.x, 0.04, 0.96), y: clamp(n.y, 0.05, 0.95) };
      }
    }
    return { x: targetCam.cx, y: targetCam.cy };
  }

  function spawnViewer(forcedType, forcedSpriteKey) {
    if (viewers.length >= getMaxViewersOnMap()) return null;

    const arch = forcedType
      ? { type: forcedType, spriteKey: forcedSpriteKey || NORMAL_SPRITES[0] }
      : pickViewerArchetype();
    const spec = SPRITE_SPECS[arch.spriteKey] || SPRITE_SPECS.bed;
    const baseSize = getViewerBaseSize();
    const size = baseSize * randRange(0.93, 1.07);
    const pos = findSpawnNormPoint(size);

    const hpBase = combat.session.viewerHp || 2;
    const typeHpMult = arch.type === 'normal' ? 1.0 : 1.35;
    const maxHp = Math.max(1, hpBase * typeHpMult);
    const isLuckyCat = Boolean(combat.hasLuckyCat && Math.random() < 0.04);

    // Velocity in screen pixels/sec for walking viewers (converted to norm coords each frame)
    let vxPx = 0;
    let vyPx = 0;
    let facing = Math.random() < 0.5 ? 1 : -1;
    if (spec.mobile) {
      const angle = randRange(0, Math.PI * 2);
      const speed = randRange(24, 38);
      vxPx = Math.cos(angle) * speed;
      vyPx = Math.sin(angle) * speed;
      facing = vxPx >= 0 ? 1 : -1;
    }

    const v = {
      id: nextViewerId++,
      type: arch.type,
      spriteKey: arch.spriteKey,
      nx: pos.x,
      ny: pos.y,
      vxPx,
      vyPx,
      facing,
      walkSteerTimer: randRange(1.8, 3.8),
      size,
      hitRadius: size * 0.36,
      maxHp,
      hp: maxHp,
      isLuckyCat,
      spawnScale: 0.05,
      animPhase: randRange(0, Math.PI * 2),
      animTime: randRange(0, 4),
      hitFlash: 0,
      squash: 0,
      knockX: 0,
      knockY: 0
    };

    viewers.push(v);
    return v;
  }

  // --------------------------------------------------------------------------
  // Combat, Conversions, Chain, Viral Bomb & Rewards
  // --------------------------------------------------------------------------
  function getEffectiveAttackRadius() {
    const feverScale = feverTimeLeft > 0 ? (1 + 0.12 + feverPowerBonus * 0.003) : 1;
    return combat.attackRadius * feverScale;
  }

  function performAttack(cx, cy, isManualClick) {
    if (!running || paused || ended || !combat) return;

    const radius = getEffectiveAttackRadius();
    const metrics = getMapMetrics();
    const isFever = feverTimeLeft > 0;
    const feverDmgMult = isFever ? (1.3 + feverPowerBonus * 0.005) : 1.0;

    earned.attacks += 1;
    cursorPulse = isManualClick ? 1.0 : 0.72;

    // Cozy expanding attack ripple
    ripples.push({
      x: cx,
      y: cy,
      r: radius * 0.18,
      maxR: radius * (isManualClick ? 1.08 : 1.0),
      alpha: isManualClick ? 0.65 : 0.44,
      color: isFever ? '#E9A825' : '#E76F51',
      lineWidth: isManualClick ? 3.2 : 2.2
    });
    if (isManualClick) {
      ripples.push({
        x: cx,
        y: cy,
        r: radius * 0.08,
        maxR: radius * 0.78,
        alpha: 0.45,
        color: '#FFFCF8',
        lineWidth: 2
      });
    }

    // Iterate backwards because conversions remove viewers from array
    for (let i = viewers.length - 1; i >= 0; i--) {
      const v = viewers[i];
      const sp = normToScreen(v.nx, v.ny, metrics);
      const dx = sp.x - cx;
      const dy = sp.y - cy;
      const reach = radius + v.hitRadius;
      if (dx * dx + dy * dy <= reach * reach) {
        const isCrit = Math.random() * 100 < combat.critChance;
        const dmg = combat.damage * feverDmgMult * (isCrit ? combat.critMult : 1) * (isManualClick ? 1.05 : 1.0);
        damageViewer(v, dmg, isCrit, cx, cy, 0);
      }
    }
  }

  function damageViewer(v, dmg, isCrit, srcX, srcY, chainDepth) {
    if (!v || v.hp <= 0) return;

    const metrics = getMapMetrics();
    const sp = normToScreen(v.nx, v.ny, metrics);

    if (isCrit) {
      earned.crits += 1;
    }

    // Visual hit reaction
    v.hitFlash = 0.14;
    v.squash = 1.0;
    const dx = sp.x - srcX;
    const dy = sp.y - srcY;
    const dist = Math.hypot(dx, dy) || 1;
    v.knockX = (dx / dist) * 5.5;
    v.knockY = (dy / dist) * 5.5;

    // Lucky Cat artifact: instant 1-hit conversion!
    if (v.isLuckyCat) {
      v.hp = 0;
      spawnFloatingText(sp.x, sp.y - v.size * 0.46, '★ LUCKY!', true, '#E76F51');
      convertViewer(v, sp.x, sp.y, chainDepth);
      return;
    }

    v.hp -= dmg;
    const dmgLabel = dmg >= 100 ? fmtCompact(dmg) : (dmg >= 10 ? String(Math.round(dmg)) : dmg.toFixed(1).replace(/\.0$/, ''));
    spawnFloatingText(
      sp.x + randRange(-10, 10),
      sp.y - v.size * 0.42,
      isCrit ? `${dmgLabel}!` : dmgLabel,
      isCrit,
      isCrit ? '#E76F51' : '#3E322C'
    );

    if (v.hp <= 0) {
      convertViewer(v, sp.x, sp.y, chainDepth);
    }
  }

  function convertViewer(v, sx, sy, chainDepth) {
    const idx = viewers.indexOf(v);
    if (idx !== -1) viewers.splice(idx, 1);

    earned.kills += 1;
    if (v.type === 'sub_bonus') earned.subKills += 1;

    // Kill time regeneration (bounded so night always eventually arrives naturally)
    if (combat.killTimeRegen > 0 && remainingTime > 0) {
      const maxRegenAllowed = maxDuration * 0.45;
      if (totalRegenAdded < maxRegenAllowed) {
        const gain = Math.min(combat.killTimeRegen, maxRegenAllowed - totalRegenAdded);
        remainingTime = Math.min(maxDuration, remainingTime + gain);
        totalRegenAdded += gain;
      }
    }

    // Internal Fever momentum (no noisy HUD gauge)
    if (feverTimeLeft <= 0) {
      feverCharge += 1;
      if (feverCharge >= 12) {
        feverCharge = 0;
        const baseFever = 3.0 * (ownedSet.has('premium_mic') ? 1.05 : 1.0);
        feverTimeLeft = baseFever;
        // Subtle cozy golden burst around cursor
        ripples.push({
          x: pointerX,
          y: pointerY,
          r: 18,
          maxR: getEffectiveAttackRadius() * 1.45,
          alpha: 0.72,
          color: '#E9C46A',
          lineWidth: 4
        });
      }
    }

    // Calculate resource drops
    const mult = combat.resourceMult;
    const subMult = combat.subBonusMult;
    let viewsDrop = 0;
    let likesDrop = 0;
    let commentsDrop = 0;
    let subsDrop = 0;
    let goldDrop = 0;

    if (v.type === 'sub_bonus') {
      viewsDrop = Math.round(randRange(20, 32) * mult);
      subsDrop = Math.max(2, Math.round(randRange(4, 7) * subMult * Math.pow(mult, 0.72)));
      likesDrop = Math.max(1, Math.round(1.6 * Math.sqrt(mult)));
      goldDrop = Math.round(randRange(145, 215) * mult);
    } else if (v.type === 'like_bonus') {
      viewsDrop = Math.round(randRange(18, 28) * mult);
      likesDrop = Math.max(3, Math.round(randRange(6, 10) * Math.pow(mult, 0.72)));
      subsDrop = Math.random() < 0.28 ? Math.max(1, Math.round(1.2 * subMult)) : 0;
      goldDrop = Math.round(randRange(125, 185) * mult);
    } else if (v.type === 'comment_bonus') {
      viewsDrop = Math.round(randRange(18, 28) * mult);
      commentsDrop = Math.max(2, Math.round(randRange(4, 7) * Math.pow(mult, 0.72)));
      likesDrop = Math.random() < 0.30 ? Math.max(1, Math.round(1.5 * Math.sqrt(mult))) : 0;
      goldDrop = Math.round(randRange(135, 195) * mult);
    } else {
      viewsDrop = Math.round(randRange(11, 21) * mult);
      goldDrop = Math.round(randRange(62, 102) * mult);
      if (Math.random() < 0.36) likesDrop = Math.max(1, Math.round(randRange(1, 2.5) * Math.sqrt(mult)));
      if (Math.random() < 0.22) subsDrop = Math.max(1, Math.round(1 * subMult * Math.sqrt(mult)));
      if (Math.random() < 0.18) commentsDrop = Math.max(1, Math.round(1 * Math.sqrt(mult)));
    }

    // Artifact bonuses
    if (v.isLuckyCat) {
      goldDrop = Math.round(goldDrop * 2.5);
      viewsDrop = Math.round(viewsDrop * 1.5);
      subsDrop += Math.max(1, Math.round(2 * subMult));
    }
    if (ownedSet.has('sponsorship_contract') && Math.random() < 0.005) {
      viewsDrop = Math.round(viewsDrop * 1.2);
      likesDrop = Math.round(likesDrop * 1.2);
      commentsDrop = Math.round(commentsDrop * 1.2);
      subsDrop = Math.round(subsDrop * 1.2);
      goldDrop = Math.round(goldDrop * 1.2);
    }
    if (ownedSet.has('captivating_font') && earned.kills % 30 === 0) {
      viewsDrop = Math.round(viewsDrop * 1.1);
      likesDrop = Math.round(likesDrop * 1.1);
      commentsDrop = Math.round(commentsDrop * 1.1);
      subsDrop = Math.round(subsDrop * 1.1);
      goldDrop = Math.round(goldDrop * 1.1);
    }

    // Credit immediately so no rewards are ever lost if night falls mid-flight
    earned.views += viewsDrop;
    earned.likes += likesDrop;
    earned.comments += commentsDrop;
    earned.subs += subsDrop;
    earned.gold += goldDrop;

    // Pop-out ghost of the converted viewer sprite
    popGhosts.push({
      spriteKey: v.spriteKey,
      x: sx,
      y: sy,
      size: v.size,
      facing: v.facing,
      age: 0,
      duration: 0.24
    });

    // Cozy confetti / sparkle burst
    const count = v.type === 'normal' ? 7 : 12;
    for (let p = 0; p < count; p++) {
      const ang = (Math.PI * 2 * p) / count + randRange(-0.28, 0.28);
      const spd = randRange(48, 128);
      particles.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - randRange(12, 34),
        size: randRange(3.2, 6.2),
        color: COZY_CONFETTI[Math.floor(Math.random() * COZY_CONFETTI.length)],
        rot: randRange(0, Math.PI * 2),
        vrot: randRange(-6, 6),
        age: 0,
        duration: randRange(0.38, 0.68),
        shape: Math.random() < 0.5 ? 'circle' : 'diamond'
      });
    }

    // Launch flying icon orbs curving cleanly toward the bottom-left HUD
    const orbSpecs = [];
    if (subsDrop > 0)     orbSpecs.push({ kind: 'subs',     amount: subsDrop,     color: '#E9A825' });
    if (likesDrop > 0)    orbSpecs.push({ kind: 'likes',    amount: likesDrop,    color: '#4A90E2' });
    if (commentsDrop > 0) orbSpecs.push({ kind: 'comments', amount: commentsDrop, color: '#E76F51' });
    orbSpecs.push({ kind: 'views', amount: viewsDrop, color: '#C9B39A' });

    const target = getHudOrbTarget();
    orbSpecs.forEach((os, oi) => {
      const startX = sx + randRange(-10, 10);
      const startY = sy + randRange(-10, 10);
      const midX = (startX + target.x) * 0.5 + randRange(-75, 55);
      const midY = Math.min(startY, target.y) - randRange(35, 115);
      flyingOrbs.push({
        kind: os.kind,
        amount: os.amount,
        color: os.color,
        sx: startX,
        sy: startY,
        cx: midX,
        cy: midY,
        tx: target.x,
        ty: target.y,
        age: -oi * 0.045,
        duration: randRange(0.52, 0.72)
      });
    });

    // Addictive BGM artifact: 1% chance to respawn same type at random visible land
    if (combat.hasAddictiveBgm && Math.random() < 0.01) {
      spawnViewer(v.type, v.spriteKey);
    }

    // Chain Kill upgrade: golden-coral arc jumps to nearest viewer!
    if (combat.chainChance > 0 && chainDepth < 3 && viewers.length > 0 && Math.random() * 100 < combat.chainChance) {
      const metrics = getMapMetrics();
      let nearest = null;
      let nearestDistSq = 220 * 220;
      let nearestPos = null;
      for (let i = 0; i < viewers.length; i++) {
        const cand = viewers[i];
        if (cand.hp <= 0) continue;
        const cp = normToScreen(cand.nx, cand.ny, metrics);
        const dx = cp.x - sx;
        const dy = cp.y - sy;
        const d2 = dx * dx + dy * dy;
        if (d2 < nearestDistSq) {
          nearestDistSq = d2;
          nearest = cand;
          nearestPos = cp;
        }
      }
      if (nearest && nearestPos) {
        chainArcs.push({
          x1: sx,
          y1: sy,
          x2: nearestPos.x,
          y2: nearestPos.y,
          age: 0,
          duration: 0.28
        });
        const chainDmg = combat.damage * 1.18 * subAttackMult;
        damageViewer(nearest, chainDmg, false, sx, sy, chainDepth + 1);
      }
    }
  }

  function triggerViralBomb() {
    if (!combat || combat.bombLevel <= 0 || viewers.length === 0) return;

    const metrics = getMapMetrics();
    const bombRadius = 86 + combat.bombLevel * 12;

    // Pick densest cluster of surviving viewers
    let bestTarget = null;
    let bestCount = -1;
    const sampleLimit = Math.min(viewers.length, 16);
    for (let i = 0; i < sampleLimit; i++) {
      const v = viewers[Math.floor(Math.random() * viewers.length)];
      const vp = normToScreen(v.nx, v.ny, metrics);
      let near = 0;
      for (let j = 0; j < viewers.length; j++) {
        const vp2 = normToScreen(viewers[j].nx, viewers[j].ny, metrics);
        const dx = vp2.x - vp.x;
        const dy = vp2.y - vp.y;
        if (dx * dx + dy * dy <= bombRadius * bombRadius) near++;
      }
      if (near > bestCount) {
        bestCount = near;
        bestTarget = vp;
      }
    }

    if (!bestTarget) return;

    bombBursts.push({
      x: bestTarget.x,
      y: bestTarget.y,
      maxR: bombRadius,
      age: 0,
      duration: 0.45
    });

    const bombDmg = combat.damage * (1.75 + combat.bombLevel * 0.55) * subAttackMult;
    for (let i = viewers.length - 1; i >= 0; i--) {
      const v = viewers[i];
      const vp = normToScreen(v.nx, v.ny, metrics);
      const dx = vp.x - bestTarget.x;
      const dy = vp.y - bestTarget.y;
      if (dx * dx + dy * dy <= (bombRadius + v.hitRadius) * (bombRadius + v.hitRadius)) {
        damageViewer(v, bombDmg, true, bestTarget.x, bestTarget.y, 1);
      }
    }
  }

  function spawnFloatingText(x, y, text, isCrit, color) {
    if (floatingTexts.length > 48) floatingTexts.shift();
    floatingTexts.push({
      x,
      y,
      text,
      isCrit,
      color,
      age: 0,
      duration: isCrit ? 0.68 : 0.52,
      vy: isCrit ? -48 : -34
    });
  }

  // --------------------------------------------------------------------------
  // HUD Updates & Proximity Ghosting (NEVER Obscures Gameplay)
  // --------------------------------------------------------------------------
  function refreshHudNumbers() {
    if (!hudSubsEl) return;
    hudSubsEl.textContent = fmtCompact(displayedHud.subs);
    hudLikesEl.textContent = fmtCompact(displayedHud.likes);
    hudCommentsEl.textContent = fmtCompact(displayedHud.comments);
    hudViewsEl.textContent = fmtCompact(displayedHud.views);
  }

  function updateHudGhosting() {
    if (!hudEl) return;
    if (!pointerInside || ended || paused) {
      hudEl.classList.remove('is-ghosted');
      return;
    }
    const rect = hudEl.getBoundingClientRect();
    // Closest point distance from pointer to the bottom-left HUD card
    const nearestX = clamp(pointerX, rect.left, rect.right);
    const nearestY = clamp(pointerY, rect.top, rect.bottom);
    const dist = Math.hypot(pointerX - nearestX, pointerY - nearestY);
    if (dist < 150) {
      hudEl.classList.add('is-ghosted');
    } else {
      hudEl.classList.remove('is-ghosted');
    }
  }

  // --------------------------------------------------------------------------
  // Update Simulation Step
  // --------------------------------------------------------------------------
  function update(dt) {
    if (!running || paused) return;

    // Smooth camera settle glide (0.65s ease-out from scale * 1.12 -> scale)
    sessionElapsed += dt;
    const glideT = clamp(sessionElapsed / GLIDE_DURATION, 0, 1);
    const glideEased = easeOutCubic(glideT);
    curCamScale = lerp(targetCam.scale * 1.12, targetCam.scale, glideEased);
    curCamCx = targetCam.cx;
    curCamCy = targetCam.cy;

    // Smooth trailing aura
    const trailLerp = 1 - Math.exp(-20 * dt);
    trailX = lerp(trailX, pointerX, trailLerp);
    trailY = lerp(trailY, pointerY, trailLerp);

    if (sunBurstFlash > 0) sunBurstFlash = Math.max(0, sunBurstFlash - dt * 0.9);
    if (cursorPulse > 0) cursorPulse = Math.max(0, cursorPulse - dt * 4.5);
    if (clickCooldown > 0) clickCooldown = Math.max(0, clickCooldown - dt);

    // Update active gameplay when night has not completely fallen
    if (!ended) {
      // Progress daylight -> twilight -> night
      const mildScaleDecay = 1 + (sessionNumber - 1) * 0.01;
      remainingTime = Math.max(0, remainingTime - dt * mildScaleDecay);

      // Energy Drink artifact: once when <= 5% daylight left, restore a warm sliver of daylight
      const timeRatio = maxDuration > 0 ? remainingTime / maxDuration : 0;
      if (combat.hasEnergyDrink && !energyDrinkUsed && timeRatio <= 0.05 && remainingTime > 0) {
        energyDrinkUsed = true;
        remainingTime = Math.min(maxDuration, remainingTime + maxDuration * 0.14);
        sunBurstFlash = 1.0;
      }

      // Fever decay
      if (feverTimeLeft > 0) {
        feverTimeLeft = Math.max(0, feverTimeLeft - dt);
      } else if (feverCharge > 0) {
        feverCharge = Math.max(0, feverCharge - dt * 1.35);
      }

      // Auto-attack pulse
      const feverSpd = feverTimeLeft > 0 ? 1.3 : 1.0;
      const attackInterval = 1 / Math.max(0.5, combat.attackSpeed * feverSpd);
      autoAttackTimer += dt;
      if (autoAttackTimer >= attackInterval) {
        autoAttackTimer -= attackInterval;
        if (pointerInside) {
          performAttack(pointerX, pointerY, false);
        }
      }

      // Periodic viewer spawns
      spawnTimer += dt;
      const interval = combat.session.spawnInterval || 1.0;
      if (spawnTimer >= interval) {
        spawnTimer -= interval;
        const batch = (combat.session.periodicSpawn || 2) + (algorithmBurstActive ? 3 : 0);
        for (let b = 0; b < batch; b++) {
          spawnViewer();
        }
      }

      // Viral Shorts Bomb auxiliary attack
      if (combat.bombLevel > 0) {
        bombTimer -= dt;
        if (bombTimer <= 0) {
          bombTimer = Math.max(2.5, 5.1 - combat.bombLevel * 0.32);
          triggerViralBomb();
        }
      }

      // Check session end when daylight reaches full night (0)
      if (remainingTime <= 0) {
        finishSession();
      }
    }

    // Update viewers (animations, gentle walking, hit recovery)
    const metrics = getMapMetrics();
    const md = window.TopCreatorMapData;
    const pad = 42;
    for (let i = 0; i < viewers.length; i++) {
      const v = viewers[i];
      const spec = SPRITE_SPECS[v.spriteKey] || SPRITE_SPECS.bed;
      v.animTime += dt;
      if (v.spawnScale < 1) {
        v.spawnScale = Math.min(1, v.spawnScale + dt * 5.2);
      }
      if (v.hitFlash > 0) v.hitFlash = Math.max(0, v.hitFlash - dt);
      if (v.squash > 0) v.squash = Math.max(0, v.squash - dt * 6.5);
      if (Math.abs(v.knockX) > 0.05 || Math.abs(v.knockY) > 0.05) {
        const decay = Math.exp(-14 * dt);
        v.knockX *= decay;
        v.knockY *= decay;
      }

      // Walking viewers gently roam across visible land
      if (spec.mobile && !ended) {
        v.walkSteerTimer -= dt;
        if (v.walkSteerTimer <= 0) {
          v.walkSteerTimer = randRange(1.8, 4.0);
          const curAng = Math.atan2(v.vyPx, v.vxPx) + randRange(-0.9, 0.9);
          const spd = Math.hypot(v.vxPx, v.vyPx) || 30;
          v.vxPx = Math.cos(curAng) * spd;
          v.vyPx = Math.sin(curAng) * spd;
        }

        const nextNx = v.nx + (v.vxPx * dt) / metrics.drawW;
        const nextNy = v.ny + (v.vyPx * dt) / metrics.drawH;
        const nextSp = normToScreen(nextNx, nextNy, metrics);

        let bounced = false;
        if (nextSp.x < pad || nextSp.x > canvasW - pad) {
          v.vxPx = -v.vxPx;
          bounced = true;
        }
        if (nextSp.y < pad || nextSp.y > canvasH - pad) {
          v.vyPx = -v.vyPx;
          bounced = true;
        }
        if (isInsideHudAvoidZone(nextSp.x, nextSp.y)) {
          v.vxPx = Math.abs(v.vxPx);
          v.vyPx = -Math.abs(v.vyPx);
          bounced = true;
        }

        // Gently keep walkers on land when feasible
        if (!bounced && md && typeof md.isLand === 'function') {
          const curOnLand = md.isLand(v.nx, v.ny);
          const nextOnLand = md.isLand(nextNx, nextNy);
          if (curOnLand && !nextOnLand) {
            const turnAng = Math.atan2(v.vyPx, v.vxPx) + Math.PI * randRange(0.7, 1.3);
            const spd = Math.hypot(v.vxPx, v.vyPx) || 30;
            v.vxPx = Math.cos(turnAng) * spd;
            v.vyPx = Math.sin(turnAng) * spd;
            bounced = true;
          }
        }

        if (!bounced) {
          v.nx = clamp(nextNx, 0.01, 0.99);
          v.ny = clamp(nextNy, 0.01, 0.99);
        }
        if (Math.abs(v.vxPx) > 1) {
          v.facing = v.vxPx >= 0 ? 1 : -1;
        }
      }
    }

    // Update pop ghosts
    for (let i = popGhosts.length - 1; i >= 0; i--) {
      popGhosts[i].age += dt;
      if (popGhosts[i].age >= popGhosts[i].duration) popGhosts.splice(i, 1);
    }

    // Update confetti particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt;
      if (p.age >= p.duration) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 155 * dt;
      p.vx *= Math.exp(-2.8 * dt);
      p.rot += p.vrot * dt;
    }

    // Update cursor attack ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 13);
      rp.alpha -= dt * 2.15;
      if (rp.alpha <= 0.01) ripples.splice(i, 1);
    }

    // Update floating damage texts
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.age += dt;
      ft.y += ft.vy * dt;
      ft.vy *= Math.exp(-3.2 * dt);
      if (ft.age >= ft.duration) floatingTexts.splice(i, 1);
    }

    // Update chain arcs
    for (let i = chainArcs.length - 1; i >= 0; i--) {
      chainArcs[i].age += dt;
      if (chainArcs[i].age >= chainArcs[i].duration) chainArcs.splice(i, 1);
    }

    // Update viral bomb bursts
    for (let i = bombBursts.length - 1; i >= 0; i--) {
      bombBursts[i].age += dt;
      if (bombBursts[i].age >= bombBursts[i].duration) bombBursts.splice(i, 1);
    }

    // Update flying resource orbs toward bottom-left HUD
    let hudDirty = false;
    for (let i = flyingOrbs.length - 1; i >= 0; i--) {
      const orb = flyingOrbs[i];
      orb.age += dt;
      if (orb.age >= orb.duration) {
        displayedHud[orb.kind] = Math.min(earned[orb.kind], displayedHud[orb.kind] + orb.amount);
        flyingOrbs.splice(i, 1);
        hudDirty = true;
      }
    }
    if (flyingOrbs.length === 0 && (
      displayedHud.views !== earned.views ||
      displayedHud.likes !== earned.likes ||
      displayedHud.comments !== earned.comments ||
      displayedHud.subs !== earned.subs
    )) {
      displayedHud.views = earned.views;
      displayedHud.likes = earned.likes;
      displayedHud.comments = earned.comments;
      displayedHud.subs = earned.subs;
      hudDirty = true;
    }
    if (hudDirty) refreshHudNumbers();

    updateHudGhosting();
  }

  // --------------------------------------------------------------------------
  // Rendering Pipeline (Cozy Map -> Grid -> Viewers -> FX -> Day/Night Light -> Aura)
  // --------------------------------------------------------------------------
  function drawWorldMapAndGrid(metrics) {
    // 1. Warm cozy parchment ocean fill (exact #F5EFE6 match with world_map_cozy.png)
    ctx.fillStyle = '#F5EFE6';
    ctx.fillRect(0, 0, canvasW, canvasH);

    // 2. Cozy World Map image
    if (worldMapImg && worldMapImg.complete && worldMapImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(worldMapImg, metrics.imgX, metrics.imgY, metrics.drawW, metrics.drawH);
    }

    // 3. Subtle cartographic latitude/longitude hairlines (~4.2% mocha alpha)
    ctx.save();
    const step = curCamScale > 3.6 ? 0.025 : 0.05;
    ctx.strokeStyle = 'rgba(124, 111, 100, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    // Visible normalized bounds
    const topLeft = screenToNorm(0, 0, metrics);
    const botRight = screenToNorm(canvasW, canvasH, metrics);
    const startX = Math.floor(topLeft.x / step) * step;
    const endX = Math.ceil(botRight.x / step) * step;
    const startY = Math.floor(topLeft.y / step) * step;
    const endY = Math.ceil(botRight.y / step) * step;

    for (let nx = startX; nx <= endX + 0.0001; nx += step) {
      const sx = Math.round(normToScreen(nx, 0.5, metrics).x) + 0.5;
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, canvasH);
    }
    for (let ny = startY; ny <= endY + 0.0001; ny += step) {
      const sy = Math.round(normToScreen(0.5, ny, metrics).y) + 0.5;
      ctx.moveTo(0, sy);
      ctx.lineTo(canvasW, sy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawViewerSprite(spriteKey, x, y, drawSize, facing, animTime, alpha, hitFlash, squash, isStaticBreathing, animPhase) {
    const spec = SPRITE_SPECS[spriteKey] || SPRITE_SPECS.bed;
    const img = spriteImages[spriteKey];

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;

    // Gentle alive breathing + tiny tilt bobbing for static sprites, plus hit squash-bounce
    let sx = 1;
    let sy = 1;
    let rot = 0;

    if (isStaticBreathing && spec.frames === 1) {
      const breath = Math.sin(animTime * 2.5 + animPhase);
      sx = 1 + breath * 0.028;
      sy = 1 - breath * 0.024;
      rot = Math.sin(animTime * 1.85 + animPhase) * 0.032;
    } else if (spec.mobile) {
      rot = Math.sin(animTime * 10 + animPhase) * 0.035;
    }

    if (squash > 0) {
      const sq = Math.sin(squash * Math.PI);
      sx *= 1 + sq * 0.19;
      sy *= 1 - sq * 0.16;
    }

    // Horizontal facing flip for walking sprites
    const flipX = spec.mobile && (facing * spec.defaultFacing < 0) ? -1 : 1;

    ctx.rotate(rot);
    ctx.scale(sx * flipX, sy);

    const finalH = drawSize * (spec.scaleBoost || 1);
    const finalW = finalH * (spec.fw / spec.fh);

    if (img && img.complete && img.naturalWidth > 0) {
      const frameIdx = spec.frames > 1 ? (Math.floor(animTime * spec.fps) % spec.frames) : 0;
      const srcX = frameIdx * spec.fw;
      ctx.drawImage(
        img,
        srcX, 0, spec.fw, spec.fh,
        -finalW * 0.5, -finalH * 0.5, finalW, finalH
      );

      // Warm white hit flash highlight
      if (hitFlash > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = clamp(hitFlash * 3.8, 0, 0.55);
        ctx.drawImage(
          img,
          srcX, 0, spec.fw, spec.fh,
          -finalW * 0.5, -finalH * 0.5, finalW, finalH
        );
      }
    } else {
      // Fallback cozy circle while PNG loads
      ctx.fillStyle = '#E2D4C3';
      ctx.beginPath();
      ctx.arc(0, 0, drawSize * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawPawBadge(x, y, r) {
    ctx.save();
    ctx.translate(x, y);

    // Coral circular badge with cream border
    ctx.fillStyle = '#E76F51';
    ctx.strokeStyle = '#FFFCF8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute tiny cream paw pad inside
    ctx.fillStyle = '#FFFCF8';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.16, r * 0.36, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    const toes = [
      { tx: -r * 0.36, ty: -r * 0.20 },
      { tx: 0,         ty: -r * 0.34 },
      { tx: r * 0.36,  ty: -r * 0.20 }
    ];
    for (let t = 0; t < toes.length; t++) {
      ctx.beginPath();
      ctx.arc(toes[t].tx, toes[t].ty, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawViewers(metrics) {
    // Sort by vertical Y for cozy top-down overlap depth
    const sorted = viewers.slice().sort((a, b) => a.ny - b.ny);

    for (let i = 0; i < sorted.length; i++) {
      const v = sorted[i];
      const sp = normToScreen(v.nx, v.ny, metrics);
      const drawX = sp.x + v.knockX;
      const drawY = sp.y + v.knockY;
      const scaleIn = easeOutCubic(v.spawnScale);
      const curSize = v.size * scaleIn;

      // Soft warm ground contact shadow
      ctx.save();
      ctx.fillStyle = 'rgba(74, 58, 45, 0.15)';
      ctx.beginPath();
      ctx.ellipse(drawX, drawY + curSize * 0.34, curSize * 0.34, curSize * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle cozy type halo (without clutter)
      if (v.type !== 'normal' || v.isLuckyCat) {
        const pulse = 0.92 + Math.sin(sessionElapsed * 4.2 + v.animPhase) * 0.08;
        const haloR = curSize * 0.48 * pulse;
        let fillCol = 'rgba(233, 196, 106, 0.28)';
        let strokeCol = 'rgba(233, 168, 37, 0.72)';

        if (v.type === 'like_bonus') {
          fillCol = 'rgba(74, 144, 226, 0.22)';
          strokeCol = 'rgba(74, 144, 226, 0.65)';
        } else if (v.type === 'comment_bonus') {
          fillCol = 'rgba(231, 111, 81, 0.22)';
          strokeCol = 'rgba(231, 111, 81, 0.68)';
        }

        ctx.save();
        ctx.fillStyle = fillCol;
        ctx.beginPath();
        ctx.ellipse(drawX, drawY + curSize * 0.18, haloR, haloR * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(drawX, drawY + curSize * 0.18, haloR, haloR * 0.62, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw actual viewer sprite
      drawViewerSprite(
        v.spriteKey,
        drawX,
        drawY,
        curSize,
        v.facing,
        v.animTime,
        clamp(v.spawnScale * 1.3, 0, 1),
        v.hitFlash,
        v.squash,
        true,
        v.animPhase
      );

      // Cute coral paw badge for Lucky Cat artifact marked viewers
      if (v.isLuckyCat) {
        const bob = Math.sin(sessionElapsed * 5.0 + v.animPhase) * 2.5;
        drawPawBadge(drawX + curSize * 0.34, drawY - curSize * 0.32 + bob, Math.max(7.5, curSize * 0.15));
      }

      // Ultra-slim rounded HP bar ONLY under damaged viewers (< 100% HP)
      if (v.hp < v.maxHp && v.hp > 0) {
        const hpRatio = clamp(v.hp / v.maxHp, 0, 1);
        const barW = Math.max(28, curSize * 0.56);
        const barH = 4.5;
        const bx = drawX - barW * 0.5;
        const by = drawY + curSize * 0.44;
        const rad = barH * 0.5;

        ctx.save();
        ctx.fillStyle = 'rgba(44, 37, 35, 0.38)';
        roundRectPath(ctx, bx, by, barW, barH, rad);
        ctx.fill();

        const fillCol = v.type === 'sub_bonus' ? '#E9C46A' : (v.type === 'like_bonus' ? '#4A90E2' : '#E76F51');
        ctx.fillStyle = fillCol;
        roundRectPath(ctx, bx, by, Math.max(barH, barW * hpRatio), barH, rad);
        ctx.fill();
        ctx.restore();
      }
    }

    // Pop-out ghosts on conversion
    for (let i = 0; i < popGhosts.length; i++) {
      const g = popGhosts[i];
      const p = clamp(g.age / g.duration, 0, 1);
      const popScale = p < 0.35 ? lerp(1.0, 1.26, p / 0.35) : lerp(1.26, 0.25, (p - 0.35) / 0.65);
      drawViewerSprite(g.spriteKey, g.x, g.y - p * 12, g.size * popScale, g.facing, 0, (1 - p) * 0.85, 0.2, 0, false, 0);
    }
  }

  function roundRectPath(c, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.lineTo(x + w - rr, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rr);
    c.lineTo(x + w, y + h - rr);
    c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    c.lineTo(x + rr, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rr);
    c.lineTo(x, y + rr);
    c.quadraticCurveTo(x, y, x + rr, y);
    c.closePath();
  }

  function drawCombatEffects() {
    // 1. Expanding attack ripples
    for (let i = 0; i < ripples.length; i++) {
      const rp = ripples[i];
      ctx.save();
      ctx.globalAlpha = clamp(rp.alpha, 0, 1);
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = rp.lineWidth;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Viral Shorts Bomb bursts
    for (let i = 0; i < bombBursts.length; i++) {
      const b = bombBursts[i];
      const p = clamp(b.age / b.duration, 0, 1);
      const eased = easeOutCubic(p);
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.34;
      ctx.fillStyle = '#E76F51';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.maxR * eased, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = (1 - p) * 0.85;
      ctx.strokeStyle = '#E9C46A';
      ctx.lineWidth = 4 * (1 - p * 0.6);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.maxR * eased, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Golden-coral Chain Kill arcs
    for (let i = 0; i < chainArcs.length; i++) {
      const arc = chainArcs[i];
      const p = clamp(arc.age / arc.duration, 0, 1);
      const midX = (arc.x1 + arc.x2) * 0.5;
      const midY = (arc.y1 + arc.y2) * 0.5 - 26;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = '#E9C46A';
      ctx.lineWidth = 3.5 * (1 - p * 0.5);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(arc.x1, arc.y1);
      ctx.quadraticCurveTo(midX, midY, arc.x2, arc.y2);
      ctx.stroke();

      ctx.strokeStyle = '#E76F51';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // 4. Cozy confetti / sparkle particles
    for (let i = 0; i < particles.length; i++) {
      const pt = particles[i];
      const p = clamp(pt.age / pt.duration, 0, 1);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = pt.color;
      if (pt.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size * 0.5 * (1 - p * 0.35), 0, Math.PI * 2);
        ctx.fill();
      } else {
        const s = pt.size * (1 - p * 0.3);
        ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
      }
      ctx.restore();
    }

    // 5. Flying icon orbs curving smoothly into the bottom-left HUD card
    for (let i = 0; i < flyingOrbs.length; i++) {
      const orb = flyingOrbs[i];
      if (orb.age < 0) continue;
      const t = clamp(orb.age / orb.duration, 0, 1);
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const inv = 1 - ease;
      const x = inv * inv * orb.sx + 2 * inv * ease * orb.cx + ease * ease * orb.tx;
      const y = inv * inv * orb.sy + 2 * inv * ease * orb.cy + ease * ease * orb.ty;

      const r = orb.kind === 'views' ? 4.2 : 6.2;
      ctx.save();
      ctx.globalAlpha = t > 0.85 ? (1 - (t - 0.85) / 0.15) : 0.94;
      ctx.fillStyle = orb.color;
      ctx.strokeStyle = '#FFFCF8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tiny inner sparkle highlight
      ctx.fillStyle = 'rgba(255, 252, 248, 0.85)';
      ctx.beginPath();
      ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Floating damage popups
    for (let i = 0; i < floatingTexts.length; i++) {
      const ft = floatingTexts[i];
      const p = clamp(ft.age / ft.duration, 0, 1);
      const pop = p < 0.2 ? lerp(0.7, 1.15, p / 0.2) : lerp(1.15, 0.96, (p - 0.2) / 0.8);
      ctx.save();
      ctx.translate(ft.x, ft.y);
      ctx.scale(pop, pop);
      ctx.globalAlpha = p > 0.55 ? (1 - (p - 0.55) / 0.45) : 1;
      ctx.font = ft.isCrit ? '900 17px Pretendard, sans-serif' : '800 13px Pretendard, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = ft.isCrit ? 3.8 : 3.0;
      ctx.strokeStyle = '#FFFCF8';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // CRITICAL: Organic Daylight -> Golden Hour -> Dusk -> Twilight -> Night
  // Lighting Pass (Replaces any timer UI cleanly and intuitively!)
  // --------------------------------------------------------------------------
  function drawDaylightToNightLighting() {
    const timeRatio = maxDuration > 0 ? clamp(remainingTime / maxDuration, 0, 1) : 0;
    const maxDim = Math.hypot(canvasW, canvasH);

    // 1. Gentle warm sunlight wash at the start of the session (fading smoothly toward golden hour)
    if (timeRatio > 0.45) {
      const sunStrength = clamp((timeRatio - 0.45) / 0.55, 0, 1);
      const sunGrad = ctx.createRadialGradient(
        canvasW * 0.52, canvasH * 0.16, 10,
        canvasW * 0.52, canvasH * 0.35, maxDim * 0.65
      );
      sunGrad.addColorStop(0, `rgba(255, 246, 220, ${(0.18 * sunStrength).toFixed(3)})`);
      sunGrad.addColorStop(1, 'rgba(255, 246, 220, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    // 2. Energy drink brief warm daylight recovery glow
    if (sunBurstFlash > 0) {
      const flashGrad = ctx.createRadialGradient(
        canvasW * 0.5, canvasH * 0.5, 20,
        canvasW * 0.5, canvasH * 0.5, maxDim * 0.58
      );
      flashGrad.addColorStop(0, `rgba(255, 234, 178, ${(sunBurstFlash * 0.38).toFixed(3)})`);
      flashGrad.addColorStop(1, 'rgba(255, 224, 150, 0)');
      ctx.fillStyle = flashGrad;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    // 3. Continuous Day -> Sunset -> Dusk -> Night tint & dimming curve
    let dimR = 62;
    let dimG = 38;
    let dimB = 26;
    let dimAlpha = 0;
    let sunsetAlpha = 0;
    let vigInner = maxDim * 0.48;
    let vigOuterAlpha = 0.08;
    let vigColor = 'rgba(92, 72, 54, ';

    if (timeRatio >= 0.65) {
      // Bright sunlit cozy parchment -> very subtle afternoon warmth
      const p = (1 - timeRatio) / 0.35; // 0..1
      dimR = 84; dimG = 58; dimB = 38;
      dimAlpha = p * 0.08;
      vigOuterAlpha = 0.07 + p * 0.07;
      vigInner = maxDim * lerp(0.54, 0.48, p);
      vigColor = 'rgba(86, 64, 46, ';
    } else if (timeRatio >= 0.30) {
      // Golden Hour / Late afternoon peach-amber -> cozy dusk dimming
      const p = (0.65 - timeRatio) / 0.35; // 0..1
      sunsetAlpha = Math.sin(p * Math.PI) * 0.14;
      dimR = Math.round(lerp(84, 44, p));
      dimG = Math.round(lerp(58, 28, p));
      dimB = Math.round(lerp(38, 24, p));
      dimAlpha = lerp(0.08, 0.36, p);
      vigOuterAlpha = lerp(0.14, 0.40, p);
      vigInner = maxDim * lerp(0.48, 0.36, p);
      vigColor = 'rgba(42, 24, 18, ';
    } else {
      // Twilight -> Deep Cozy Night (reaches ~0.76 overall darkness + closing vignette)
      const p = (0.30 - timeRatio) / 0.30; // 0..1
      dimR = Math.round(lerp(44, 15, p));
      dimG = Math.round(lerp(28, 12, p));
      dimB = Math.round(lerp(24, 19, p));
      dimAlpha = lerp(0.36, 0.76, p);
      vigOuterAlpha = lerp(0.40, 0.80, p);
      vigInner = maxDim * lerp(0.36, 0.16, p);
      vigColor = 'rgba(12, 10, 16, ';

      // Intuitive gentle breathing vignette in final 15% of daylight
      if (timeRatio < 0.15 && timeRatio > 0 && !ended) {
        const urgency = (0.15 - timeRatio) / 0.15;
        const breath = (Math.sin(sessionElapsed * 5.0) * 0.5 + 0.5) * 0.075 * urgency;
        vigOuterAlpha = clamp(vigOuterAlpha + breath, 0, 0.88);
        dimAlpha = clamp(dimAlpha + breath * 0.45, 0, 0.82);
      }
    }

    // Apply subtle amber sunset tint during golden hour
    if (sunsetAlpha > 0.002) {
      ctx.fillStyle = `rgba(218, 126, 62, ${sunsetAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    // Apply continuous atmospheric darkness veil
    if (dimAlpha > 0.002) {
      ctx.fillStyle = `rgba(${dimR}, ${dimG}, ${dimB}, ${dimAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }

    // Apply soft cozy border vignette -> closing night vignette
    const vigGrad = ctx.createRadialGradient(
      canvasW * 0.5, canvasH * 0.5, vigInner,
      canvasW * 0.5, canvasH * 0.5, maxDim * 0.56
    );
    vigGrad.addColorStop(0, vigColor + '0)');
    vigGrad.addColorStop(1, vigColor + vigOuterAlpha.toFixed(3) + ')');
    ctx.fillStyle = vigGrad;
    ctx.fillRect(0, 0, canvasW, canvasH);
  }

  function drawCursorAttackAura() {
    if (!pointerInside || ended || paused || !combat) return;

    const radius = getEffectiveAttackRadius();
    const isFever = feverTimeLeft > 0;
    const pulseScale = 1 + cursorPulse * 0.055;
    const r = radius * pulseScale;

    ctx.save();

    // Subtle warm lamp glow at dusk/night so cursor stays comfortably legible
    const timeRatio = maxDuration > 0 ? clamp(remainingTime / maxDuration, 0, 1) : 0;
    if (timeRatio < 0.5) {
      const lampAlpha = (1 - timeRatio / 0.5) * 0.15;
      const lamp = ctx.createRadialGradient(pointerX, pointerY, 4, pointerX, pointerY, r * 1.45);
      lamp.addColorStop(0, `rgba(255, 232, 184, ${lampAlpha.toFixed(3)})`);
      lamp.addColorStop(1, 'rgba(255, 232, 184, 0)');
      ctx.fillStyle = lamp;
      ctx.beginPath();
      ctx.arc(pointerX, pointerY, r * 1.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft translucent fill inside cursor attack zone
    const fillGrad = ctx.createRadialGradient(pointerX, pointerY, 4, pointerX, pointerY, r);
    if (isFever) {
      fillGrad.addColorStop(0, 'rgba(233, 196, 106, 0.22)');
      fillGrad.addColorStop(0.75, 'rgba(231, 111, 81, 0.12)');
      fillGrad.addColorStop(1, 'rgba(233, 196, 106, 0.04)');
    } else {
      fillGrad.addColorStop(0, 'rgba(255, 252, 248, 0.12)');
      fillGrad.addColorStop(0.75, 'rgba(231, 111, 81, 0.09)');
      fillGrad.addColorStop(1, 'rgba(231, 111, 81, 0.02)');
    }
    ctx.fillStyle = fillGrad;
    ctx.beginPath();
    ctx.arc(pointerX, pointerY, r, 0, Math.PI * 2);
    ctx.fill();

    // Gentle trailing echo ring
    ctx.strokeStyle = isFever ? 'rgba(233, 196, 106, 0.28)' : 'rgba(231, 111, 81, 0.20)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(trailX, trailY, r * 0.96, 0, Math.PI * 2);
    ctx.stroke();

    // Main rotating cozy dashed outer ring
    ctx.save();
    ctx.translate(pointerX, pointerY);
    ctx.rotate(sessionElapsed * (isFever ? 1.5 : 0.45));
    ctx.strokeStyle = isFever ? 'rgba(233, 196, 106, 0.92)' : 'rgba(231, 111, 81, 0.72)';
    ctx.lineWidth = isFever ? 2.8 : 2.1;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Fever orbiting cozy sparkles (visual-only cue, zero HUD gauge)
    if (isFever) {
      for (let k = 0; k < 4; k++) {
        const ang = (Math.PI * 0.5) * k + sessionElapsed * 2.2;
        const sx = Math.cos(ang) * (r + 5);
        const sy = Math.sin(ang) * (r + 5);
        ctx.fillStyle = k % 2 === 0 ? '#E9C46A' : '#E76F51';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Crisp cozy cream-coral center pointer dot
    ctx.fillStyle = '#FFFCF8';
    ctx.strokeStyle = isFever ? '#E9A825' : '#E76F51';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(pointerX, pointerY, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function render() {
    if (!ctx || !canvas) return;
    ensureCanvasSize();

    const metrics = getMapMetrics();
    drawWorldMapAndGrid(metrics);
    drawViewers(metrics);
    drawCombatEffects();
    drawDaylightToNightLighting();
    drawCursorAttackAura();
  }

  // --------------------------------------------------------------------------
  // Animation Loop
  // --------------------------------------------------------------------------
  function loop(now) {
    if (!running) return;
    if (!lastFrameTime) lastFrameTime = now;
    const rawDt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    update(dt);
    render();

    rafId = window.requestAnimationFrame(loop);
  }

  // --------------------------------------------------------------------------
  // Session End & Return to Channel Studio
  // --------------------------------------------------------------------------
  function finishSession() {
    if (ended) return;
    ended = true;
    remainingTime = 0;

    // Snap displayed HUD counters to final exact earned amounts
    displayedHud.views = earned.views;
    displayedHud.likes = earned.likes;
    displayedHud.comments = earned.comments;
    displayedHud.subs = earned.subs;
    refreshHudNumbers();

    if (canvas) canvas.classList.remove('cursor-none');
    if (hudEl) hudEl.classList.remove('is-ghosted');
    if (escOverlayEl) escOverlayEl.classList.add('hidden');

    // Compute final MCP & bonus ticket rewards
    const mcpMult = combat ? combat.mcpMult : 1;
    const mcpEarned = Math.max(15, Math.round((18 + earned.kills * 1.8 + earned.subKills * 3.5 + sessionNumber * 6) * mcpMult));
    const rerollDropped = (earned.kills >= 12 && Math.random() < 0.35) ? 1 : 0;
    const levelTicketDropped = (earned.kills >= 30 && Math.random() < 0.16) ? 1 : 0;

    finalResultPayload = {
      session: sessionNumber,
      views: earned.views,
      likes: earned.likes,
      comments: earned.comments,
      subs: earned.subs,
      goldEarned: earned.gold,
      mcpEarned,
      kills: earned.kills,
      subKills: earned.subKills,
      attacks: earned.attacks,
      crits: earned.crits,
      durationSec: Math.max(1, Math.round(sessionElapsed)),
      rerollDropped,
      levelTicketDropped
    };

    renderSessionResultCard(finalResultPayload);
  }

  function renderSessionResultCard(res) {
    if (!resultOverlayEl || !resultCardEl) return;

    const regionLabel = targetCam ? targetCam.regionLabel : `Session ${res.session}`;
    const expansionNote = res.session < 20
      ? `다음 세션(Session ${res.session + 1})에서는 지도가 더 넓게 펼쳐집니다!`
      : '전 세계 모든 대륙에 채널이 송출되었습니다!';

    const ticketBadges = [];
    if (res.rerollDropped > 0) {
      ticketBadges.push('<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF4EC] border border-[#E2D4C3] text-[11px] font-extrabold text-[#588157]"><i class="fa-solid fa-rotate"></i>리롤권 +1</span>');
    }
    if (res.levelTicketDropped > 0) {
      ticketBadges.push('<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF4EC] border border-[#E2D4C3] text-[11px] font-extrabold text-[#E76F51]"><i class="fa-solid fa-ticket"></i>레벨권 +1</span>');
    }

    resultCardEl.innerHTML = `
      <div class="flex flex-col items-center text-center">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF4EC] border border-[#E2D4C3] text-[11px] font-extrabold text-[#7C6F64] mb-3">
          <i class="fa-solid fa-earth-asia text-[#E76F51]"></i>
          <span>${regionLabel}</span>
        </div>

        <h2 class="text-2xl font-black text-[#2C2523] tracking-tight mb-1.5">
          Session ${res.session} 업로드 완료!
        </h2>
        <p class="text-xs font-bold text-[#7C6F64] mb-5">
          ${expansionNote}
        </p>

        <div class="grid grid-cols-2 gap-2.5 w-full mb-4">
          <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-2xl px-3.5 py-3 flex items-center justify-between">
            <span class="flex items-center gap-2 text-xs font-bold text-[#7C6F64]">
              <i class="fa-solid fa-eye text-[#7C6F64]"></i>조회수
            </span>
            <span class="text-sm font-black text-[#2C2523] tabular-nums">+${fmtCompact(res.views)}</span>
          </div>
          <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-2xl px-3.5 py-3 flex items-center justify-between">
            <span class="flex items-center gap-2 text-xs font-bold text-[#7C6F64]">
              <i class="fa-solid fa-users text-[#E9A825]"></i>구독자
            </span>
            <span class="text-sm font-black text-[#2C2523] tabular-nums">+${fmtCompact(res.subs)}</span>
          </div>
          <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-2xl px-3.5 py-3 flex items-center justify-between">
            <span class="flex items-center gap-2 text-xs font-bold text-[#7C6F64]">
              <i class="fa-solid fa-thumbs-up text-[#4A90E2]"></i>좋아요
            </span>
            <span class="text-sm font-black text-[#2C2523] tabular-nums">+${fmtCompact(res.likes)}</span>
          </div>
          <div class="bg-[#FAF4EC] border border-[#E2D4C3] rounded-2xl px-3.5 py-3 flex items-center justify-between">
            <span class="flex items-center gap-2 text-xs font-bold text-[#7C6F64]">
              <i class="fa-solid fa-comment-dots text-[#E76F51]"></i>댓글
            </span>
            <span class="text-sm font-black text-[#2C2523] tabular-nums">+${fmtCompact(res.comments)}</span>
          </div>
        </div>

        <div class="w-full bg-[#F0E6D8]/75 border border-[#E2D4C3] rounded-2xl px-4 py-3 mb-5">
          <div class="flex items-center justify-between text-xs font-extrabold">
            <span class="text-[#7C6F64]">전환 시청자 <strong class="text-[#2C2523]">${fmtNumber(res.kills)}명</strong></span>
            <div class="flex items-center gap-2.5 tabular-nums">
              <span class="text-[#B87D14]"><i class="fa-solid fa-coins mr-1 text-[#E9A825]"></i>+${fmtCompact(res.goldEarned)} G</span>
              <span class="text-[#588157]"><i class="fa-solid fa-star mr-1"></i>+${fmtCompact(res.mcpEarned)} MCP</span>
            </div>
          </div>
          ${ticketBadges.length > 0 ? `<div class="flex items-center justify-center gap-2 mt-2 pt-2 border-t border-[#E2D4C3]/80">${ticketBadges.join('')}</div>` : ''}
        </div>

        <button id="ingame-return-btn" type="button" class="cozy-btn-coral w-full py-3.5 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer">
          <i class="fa-solid fa-house"></i>
          <span>채널창으로 돌아가기</span>
        </button>
      </div>
    `;

    resultOverlayEl.classList.remove('hidden');
    // Smooth fade-in on next frame
    resultOverlayEl.style.opacity = '0';
    window.requestAnimationFrame(() => {
      if (resultOverlayEl) {
        resultOverlayEl.style.opacity = '1';
      }
    });

    const returnBtn = document.getElementById('ingame-return-btn');
    if (returnBtn) {
      returnBtn.addEventListener('click', commitAndReturnToChannel);
    }
  }

  function commitAndReturnToChannel() {
    if (hasCommittedResult) return;
    hasCommittedResult = true;

    const payload = finalResultPayload;
    stopSession();

    if (payload && window.TopCreatorState && typeof window.TopCreatorState.recordSessionResult === 'function') {
      window.TopCreatorState.recordSessionResult(payload);
    }
    if (window.TopCreatorApp && typeof window.TopCreatorApp.openChannel === 'function') {
      window.TopCreatorApp.openChannel('dashboard');
    }
  }

  // --------------------------------------------------------------------------
  // Quiet ESC Pause Confirm Overlay (Invisible During Normal Play)
  // --------------------------------------------------------------------------
  function toggleEscConfirm(forceState) {
    if (!running || ended || !escOverlayEl) return;
    const nextPaused = typeof forceState === 'boolean' ? forceState : !paused;
    paused = nextPaused;
    if (paused) {
      escOverlayEl.classList.remove('hidden');
      if (canvas) canvas.classList.remove('cursor-none');
    } else {
      escOverlayEl.classList.add('hidden');
      if (canvas) canvas.classList.add('cursor-none');
      lastFrameTime = performance.now();
    }
  }

  // --------------------------------------------------------------------------
  // Canvas Sizing & DOM Mounting
  // --------------------------------------------------------------------------
  function ensureCanvasSize() {
    if (!canvas || !rootEl) return;
    const w = rootEl.clientWidth || window.innerWidth || 1280;
    const h = rootEl.clientHeight || window.innerHeight || 720;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

    if (w !== canvasW || h !== canvasH || nextDpr !== dpr) {
      canvasW = w;
      canvasH = h;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.floor(canvasW * dpr));
      canvas.height = Math.max(1, Math.floor(canvasH * dpr));
      canvas.style.width = `${canvasW}px`;
      canvas.style.height = `${canvasH}px`;
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }
  }

  function handlePointerMove(e) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerX = e.clientX - rect.left;
    pointerY = e.clientY - rect.top;
    pointerInside = true;
    updateHudGhosting();
  }

  function handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    handlePointerMove(e);
    if (!running || paused || ended) return;
    if (clickCooldown <= 0) {
      clickCooldown = 0.15;
      performAttack(pointerX, pointerY, true);
    }
  }

  function handlePointerLeave() {
    pointerInside = false;
    updateHudGhosting();
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape' && running && !ended) {
      e.preventDefault();
      toggleEscConfirm();
    }
  }

  function handleResize() {
    ensureCanvasSize();
    if (running) render();
  }

  function mount(containerEl) {
    rootEl = containerEl;
    if (!rootEl) return;

    preloadAssets();

    rootEl.innerHTML = `
      <div class="relative w-full h-full overflow-hidden bg-[#F5EFE6]">
        <canvas id="ingame-canvas" class="block w-full h-full cursor-none touch-none"></canvas>

        <!-- Minimal Non-Intrusive Bottom-Left HUD (NO timer UI, NO extra buttons) -->
        <div id="ingame-hud" class="fixed bottom-5 left-5 z-20 ingame-hud-card px-3.5 py-2.5 min-w-[128px]">
          <div id="ingame-hud-session" class="text-xs font-black text-[#2C2523] border-b border-[#E2D4C3] pb-1.5 mb-2">
            Session 1
          </div>
          <div class="flex flex-col gap-1.5 text-xs font-extrabold text-[#2C2523] tabular-nums">
            <div class="flex items-center justify-between gap-3">
              <i class="fa-solid fa-users text-[#E9A825] w-3.5 text-center"></i>
              <span id="ingame-res-subs">0</span>
            </div>
            <div class="flex items-center justify-between gap-3">
              <i class="fa-solid fa-thumbs-up text-[#4A90E2] w-3.5 text-center"></i>
              <span id="ingame-res-likes">0</span>
            </div>
            <div class="flex items-center justify-between gap-3">
              <i class="fa-solid fa-comment-dots text-[#E76F51] w-3.5 text-center"></i>
              <span id="ingame-res-comments">0</span>
            </div>
            <div class="flex items-center justify-between gap-3 pt-1 border-t border-[#E2D4C3]/75 text-[11px] font-bold text-[#7C6F64]">
              <i class="fa-solid fa-eye text-[#7C6F64] w-3.5 text-center"></i>
              <span id="ingame-res-views">0</span>
            </div>
          </div>
        </div>

        <!-- Quiet ESC Abort Confirm Overlay (Hidden during normal play) -->
        <div id="ingame-esc-overlay" class="hidden fixed inset-0 z-30 flex items-center justify-center bg-[#100D12]/55 backdrop-blur-[2px]">
          <div class="bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl p-6 max-w-xs w-[88%] shadow-2xl text-center">
            <div class="w-11 h-11 rounded-2xl bg-[#FAF4EC] border border-[#E2D4C3] flex items-center justify-center mx-auto mb-3 text-[#E76F51]">
              <i class="fa-solid fa-door-open text-lg"></i>
            </div>
            <p class="text-sm font-black text-[#2C2523] mb-1.5">세션을 종료하고 채널창으로 돌아갈까요?</p>
            <p class="text-xs font-semibold text-[#7C6F64] mb-5">진행 중인 세션 기록은 저장되지 않습니다.</p>
            <div class="flex gap-2.5">
              <button id="ingame-esc-resume" type="button" class="cozy-btn-normal flex-1 py-2.5 rounded-xl text-xs font-black text-[#2C2523] cursor-pointer">계속 플레이</button>
              <button id="ingame-esc-leave" type="button" class="cozy-btn-coral flex-1 py-2.5 rounded-xl text-xs font-black text-white cursor-pointer">돌아가기</button>
            </div>
          </div>
        </div>

        <!-- Session End Result Overlay (Fades in gently as night settles) -->
        <div id="ingame-result-overlay" class="hidden fixed inset-0 z-30 flex items-center justify-center transition-opacity duration-500">
          <div id="ingame-result-card" class="bg-[#FFFCF8] border-2 border-[#E2D4C3] rounded-3xl p-7 max-w-md w-[92%] shadow-2xl"></div>
        </div>
      </div>
    `;

    canvas = document.getElementById('ingame-canvas');
    ctx = canvas ? canvas.getContext('2d') : null;
    hudEl = document.getElementById('ingame-hud');
    hudSessionEl = document.getElementById('ingame-hud-session');
    hudSubsEl = document.getElementById('ingame-res-subs');
    hudLikesEl = document.getElementById('ingame-res-likes');
    hudCommentsEl = document.getElementById('ingame-res-comments');
    hudViewsEl = document.getElementById('ingame-res-views');
    escOverlayEl = document.getElementById('ingame-esc-overlay');
    resultOverlayEl = document.getElementById('ingame-result-overlay');
    resultCardEl = document.getElementById('ingame-result-card');

    if (canvas) {
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointerleave', handlePointerLeave);
    }

    const escResumeBtn = document.getElementById('ingame-esc-resume');
    const escLeaveBtn = document.getElementById('ingame-esc-leave');
    if (escResumeBtn) {
      escResumeBtn.addEventListener('click', () => toggleEscConfirm(false));
    }
    if (escLeaveBtn) {
      escLeaveBtn.addEventListener('click', () => {
        stopSession();
        if (window.TopCreatorApp && typeof window.TopCreatorApp.openChannel === 'function') {
          window.TopCreatorApp.openChannel('dashboard');
        }
      });
    }

    if (!listenersBound) {
      listenersBound = true;
      window.addEventListener('resize', handleResize);
      window.addEventListener('keydown', handleKeyDown);
    }

    ensureCanvasSize();
  }

  // --------------------------------------------------------------------------
  // Start / Stop Session Public API
  // --------------------------------------------------------------------------
  function startSession(sessionNumArg) {
    stopSession();

    if (!rootEl) {
      const fallbackEl = document.getElementById('screen-ingame');
      if (fallbackEl) mount(fallbackEl);
    }
    if (!canvas || !ctx) return;

    preloadAssets();
    ensureCanvasSize();

    const stateApi = window.TopCreatorState;
    const mapApi = window.TopCreatorMapData;
    const st = stateApi ? stateApi.state : null;

    const chosen = sessionNumArg !== undefined && sessionNumArg !== null
      ? Number(sessionNumArg)
      : (st && st.session ? st.session.selected : 1);
    sessionNumber = clamp(Math.round(chosen || 1), 1, 20);

    combat = stateApi ? stateApi.getCombatStats(sessionNumber) : {
      session: { level: sessionNumber, viewerHp: 2, dropMult: 1, startSpawn: 14, spawnInterval: 1.2, periodicSpawn: 2, baseDuration: 24, timeDecay: 1 },
      damage: 3, attackSpeed: 2.2, attackRadius: 68, critChance: 15, critMult: 1.8,
      sessionLength: 25, killTimeRegen: 0.06, resourceMult: 1, subBonusMult: 1, mcpMult: 1,
      chainChance: 6, bombLevel: 0, startSpawn: 16, hasEnergyDrink: true, hasLuckyCat: true, hasAddictiveBgm: true
    };

    ownedSet = new Set((st && st.ownedArtifacts) ? st.ownedArtifacts : []);
    feverPowerBonus = (st && st.upgradeLevels ? (st.upgradeLevels.fever_power || 0) : 0) * 10;
    subAttackMult = ownedSet.has('streaming_pc') ? 1.05 : 1.0;

    targetCam = mapApi
      ? mapApi.getCameraForSession(sessionNumber)
      : { session: sessionNumber, scale: 8.2, cx: 0.793, cy: 0.406, t: 0, regionLabel: '대한민국 (한국)' };

    // Initialize intro settle glide (from 1.12x down to target scale over 0.65s)
    sessionElapsed = 0;
    curCamScale = targetCam.scale * 1.12;
    curCamCx = targetCam.cx;
    curCamCy = targetCam.cy;

    // Initialize daylight duration (no timer UI — screen brightness shows time)
    maxDuration = Math.max(12, combat.sessionLength || 24);
    remainingTime = maxDuration;
    totalRegenAdded = 0;
    energyDrinkUsed = false;
    algorithmBurstActive = Boolean(ownedSet.has('mysterious_algorithm') && Math.random() < 0.10);
    sunBurstFlash = algorithmBurstActive ? 0.55 : 0;

    // Reset combat & pointer state
    pointerX = canvasW * 0.5;
    pointerY = canvasH * 0.5;
    trailX = pointerX;
    trailY = pointerY;
    pointerInside = true;
    autoAttackTimer = 0;
    clickCooldown = 0;
    spawnTimer = 0;
    bombTimer = 2.4;
    cursorPulse = 0;
    feverCharge = 0;
    feverTimeLeft = 0;

    // Reset earned counters & entities
    earned = { views: 0, likes: 0, comments: 0, subs: 0, gold: 0, kills: 0, subKills: 0, attacks: 0, crits: 0 };
    displayedHud = { views: 0, likes: 0, comments: 0, subs: 0 };
    finalResultPayload = null;
    hasCommittedResult = false;
    viewers = [];
    popGhosts = [];
    particles = [];
    ripples = [];
    floatingTexts = [];
    flyingOrbs = [];
    chainArcs = [];
    bombBursts = [];

    // Update minimal bottom-left HUD
    if (hudSessionEl) hudSessionEl.textContent = `Session ${sessionNumber}`;
    refreshHudNumbers();
    if (hudEl) hudEl.classList.remove('is-ghosted');

    // Reset overlays & cursor
    if (escOverlayEl) escOverlayEl.classList.add('hidden');
    if (resultOverlayEl) {
      resultOverlayEl.classList.add('hidden');
      resultOverlayEl.style.opacity = '0';
    }
    if (canvas) canvas.classList.add('cursor-none');

    // Initial cozy viewer spawns across visible land
    const initialCount = clamp(combat.startSpawn || 16, 10, getMaxViewersOnMap());
    for (let i = 0; i < initialCount; i++) {
      spawnViewer();
    }

    // Begin silky 60 FPS loop
    running = true;
    paused = false;
    ended = false;
    lastFrameTime = performance.now();
    render();
    rafId = window.requestAnimationFrame(loop);
  }

  function stopSession() {
    running = false;
    paused = false;
    ended = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (escOverlayEl) escOverlayEl.classList.add('hidden');
    if (resultOverlayEl) resultOverlayEl.classList.add('hidden');
    if (canvas) canvas.classList.remove('cursor-none');
  }

  function isRunning() {
    return running;
  }

  window.TopCreatorModules.ingame = {
    mount,
    startSession,
    stopSession,
    isRunning
  };
})();
