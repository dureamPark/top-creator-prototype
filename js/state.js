// ============================================================================
// Top Creator - Shared Game State, Real Game Data & Event Bus
// Mirrors Unity ScriptableObjects (ArtifactData, SessionLevelData, MissionData,
// ResourceData, PlayerData) + Sub-Attack Design Spec (Bomb, Collab, Chain,
// Blackhole, HYPE! Mega Laser).
// ============================================================================
(function () {
  const STORAGE_KEY = 'top_creator_studio_proto_v2';

  // Exact 12 Artifacts in the 4x3 order from PDF Page 3 + ArtifactData.asset
  const ARTIFACTS = [
    {
      id: 'sponsorship_contract',
      name: '영광의 광고 계약서',
      shortName: '광고 계약서',
      icon: 'assets/artifacts/sponsorship_contract.png',
      desc: '시청자 전환 시 0.5% 확률로 해당 시청자가 주는 재화가 1.2배 상승합니다.',
      effectKey: 'rareRewardBonus',
      effectVal: 0.2
    },
    {
      id: 'captivating_font',
      name: '시청자를 끌어들이는 매혹의 폰트',
      shortName: '매혹의 폰트',
      icon: 'assets/artifacts/captivating_font.png',
      desc: '30번마다 시청자 전환 시 습득 재화가 +10% 증가합니다.',
      effectKey: 'periodicRewardBonus',
      effectVal: 0.1
    },
    {
      id: 'generative_ai',
      name: '인간에게 혹사당한 생성형 AI',
      shortName: '생성형 AI',
      icon: 'assets/artifacts/generative_ai.png',
      desc: '치명타 확률 +0.5% (기본 치명타 보정 +5%)',
      effectKey: 'critChance',
      effectVal: 5
    },
    {
      id: 'energy_drink',
      name: '편집자의 찌그러진 에너지 드링크',
      shortName: '에너지 드링크',
      icon: 'assets/artifacts/energy_drink.png',
      desc: '현재 영상 생존 시간(체력)이 최대 생존 시간의 5% 이하로 떨어졌을 때 1회 생존 시간을 회복시켜 줍니다.',
      effectKey: 'lowTimeRegen',
      effectVal: 0.12
    },
    {
      id: 'yellow_dollar',
      name: '공포의 첫 노란딱지',
      shortName: '첫 노란딱지',
      icon: 'assets/artifacts/yellow_dollar.png',
      desc: '치명타 데미지 배율 +5% 증가합니다.',
      effectKey: 'critMult',
      effectVal: 0.05
    },
    {
      id: 'mysterious_algorithm',
      name: '아무도 모르는 의문의 알고리즘',
      shortName: '의문의 알고리즘',
      icon: 'assets/artifacts/mysterious_algorithm.png',
      desc: '세션 시작 시 10% 확률로 알고리즘의 간택을 받습니다. 해당 세션 진행 동안 사용자 자동 스폰 개체 수 +3.',
      effectKey: 'algorithmBurst',
      effectVal: 3
    },
    {
      id: 'streaming_pc',
      name: '큰맘 먹고 투자한 고스펙 방송용 서브 PC',
      shortName: '방송용 서브 PC',
      icon: 'assets/artifacts/streaming_pc.png',
      desc: '보조 공격 피해량이 +5% 상승합니다.',
      effectKey: 'subAttackDamage',
      effectVal: 0.05
    },
    {
      id: 'editing_subscription',
      name: '편집툴 평생 구독권',
      shortName: '편집툴 구독권',
      icon: 'assets/artifacts/editing_subscription.png',
      desc: '세션 시작 시 사용자 초기 스폰 개체 수 +5 증가합니다.',
      effectKey: 'startSpawn',
      effectVal: 5
    },
    {
      id: 'addictive_bgm',
      name: '시청자를 다시 오게 만드는 마성의 BGM',
      shortName: '마성의 BGM',
      icon: 'assets/artifacts/addictive_bgm.png',
      desc: '시청자 전환 시 낮은 확률(1%)로 전환된 사용자와 같은 종류의 사용자가 무작위 장소에 다시 스폰됩니다.',
      effectKey: 'reviveChance',
      effectVal: 0.01
    },
    {
      id: 'lucky_cat',
      name: '주인보다 인기 좋은 행운의 애완 고양이',
      shortName: '행운의 고양이',
      icon: 'assets/artifacts/lucky_cat.png',
      desc: '낮은 확률(1%)로 스폰된 사용자에게 고양이 발바닥 마크가 생깁니다. 해당 사용자는 공격 시 즉사(즉시 전환)되며 재화를 추가 지급합니다.',
      effectKey: 'markedUnit',
      effectVal: 0.04
    },
    {
      id: 'premium_mic',
      name: '잡음 제거 깔끔한 음질 고급 마이크',
      shortName: '고급 마이크',
      icon: 'assets/artifacts/premium_mic.png',
      desc: '피버 게이지 지속시간이 +5% 증가합니다.',
      effectKey: 'feverDuration',
      effectVal: 0.05
    },
    {
      id: 'power_bank',
      name: '무한한 보조배터리',
      shortName: '무한 보조배터리',
      icon: 'assets/artifacts/power_bank.png',
      desc: '영상 생존 시간(세션 길이)이 +5% 증가합니다.',
      effectKey: 'sessionLength',
      effectVal: 0.05
    }
  ];

  // 22-Node Upgrade Tree using OFFICIAL UpgradeIcons.png slices + ALL 5 Sub-Attacks!
  // Initial levels intentionally display ALL 4 node frame states:
  //   - Sky Blue (MAX): start
  //   - Yellow (Affordable): damage, attack_speed, crit_chance, session_time, sub_bomb, sub_collab, sub_chain, sub_blackhole, sub_laser, etc.
  //   - Red (Unlocked but Unaffordable): crit_mult (high gold cost), artifact_luck (high MCP cost)
  //   - Light Gray (Locked child): sub_bomb_auto, sub_collab_power, sub_chain_bounce, sub_blackhole_power, sub_laser_power, kill_regen
  const UPGRADE_NODES = [
    {
      id: 'start', code: '1', name: '방송 송출 코어',
      category: 'core', iconImg: 'assets/upgrade_icons/core_network.png', x: 0, y: 0,
      parents: [], unlockParentLv: 0, maxLv: 1,
      baseCost: 0, costMult: 1, currency: 'gold',
      desc: '채널 운영의 시작점. 기본 송출 텐션과 모든 하위 업그레이드 트리를 활성화합니다.',
      statKey: 'damage', perLv: 1, effectText: (lv) => `기본 공격력 +${lv}`
    },

    // --- RIGHT BRANCH: 기본 공격 / 치명타 / 보조 공격 (폭탄·체인·광선) ---
    {
      id: 'damage', code: '2', name: '편집 임팩트 (공격력)',
      category: 'attack', iconImg: 'assets/upgrade_icons/sword.png', x: 155, y: 0,
      parents: ['start'], unlockParentLv: 1, maxLv: 20,
      baseCost: 1500, costMult: 1.45, currency: 'gold',
      desc: '플레이어 채널의 기본 공격 데미지를 강화합니다.',
      statKey: 'damage', perLv: 0.8, effectText: (lv) => `공격력 +${(lv * 0.8).toFixed(1)}`
    },
    {
      id: 'crit_chance', code: '3', name: '알고리즘 저격 (치명타 확률)',
      category: 'attack', iconImg: 'assets/upgrade_icons/crit_chance.png', x: 310, y: 0,
      parents: ['damage'], unlockParentLv: 1, maxLv: 15,
      baseCost: 4000, costMult: 1.5, currency: 'gold',
      desc: '치명타 적중 확률을 높여 시청자를 단숨에 전환시킵니다.',
      statKey: 'critChance', perLv: 4, effectText: (lv) => `치명타 확률 +${lv * 4}%`
    },
    {
      id: 'crit_mult', code: '4', name: '썸네일 어그로 (치명타 배율)',
      category: 'attack', iconImg: 'assets/upgrade_icons/crit_mult.png', x: 465, y: 0,
      parents: ['crit_chance'], unlockParentLv: 1, maxLv: 10,
      baseCost: 32000000, costMult: 1.6, currency: 'gold',
      desc: '치명타 적중 시 피해 배율을 대폭 끌어올립니다. (고급 투자 노드)',
      statKey: 'critMult', perLv: 0.25, effectText: (lv) => `치명타 배율 +${lv * 25}%`
    },
    {
      id: 'attack_speed', code: '5', name: '연속 컷편집 (공격 속도)',
      category: 'attack', iconImg: 'assets/upgrade_icons/attack_speed.png', x: 155, y: 145,
      parents: ['damage'], unlockParentLv: 1, maxLv: 15,
      baseCost: 3000, costMult: 1.45, currency: 'gold',
      desc: '자동 공격 주기를 단축하여 더 빠르게 시청자를 전환합니다.',
      statKey: 'attackSpeed', perLv: 0.25, effectText: (lv) => `초당 공격 횟수 +${(lv * 0.25).toFixed(2)}`
    },
    {
      id: 'attack_radius', code: '6', name: '광역 추천 노출 (공격 범위)',
      category: 'attack', iconImg: 'assets/upgrade_icons/attack_radius.png', x: 310, y: 145,
      parents: ['attack_speed'], unlockParentLv: 1, maxLv: 10,
      baseCost: 7500, costMult: 1.55, currency: 'gold',
      desc: '플레이어 채널의 알고리즘 공격 범위를 확장합니다.',
      statKey: 'attackRadius', perLv: 8, effectText: (lv) => `공격 범위 +${lv * 8}px`
    },

    // --- 보조 공격 1: 폭탄형 (슈퍼챗) ---
    {
      id: 'sub_bomb', code: 'B1', name: '보조공격: 슈퍼챗 폭탄',
      category: 'sub', iconImg: 'assets/upgrade_icons/bomb_unlock.png', x: 155, y: -145,
      parents: ['damage'], unlockParentLv: 1, maxLv: 8,
      baseCost: 6000, costMult: 1.6, currency: 'gold',
      desc: '주기적으로 맵에 슈퍼챗 폭탄이 생성되며, 커서 접촉 시 넓은 원형 폭발로 큰 피해를 줍니다.',
      statKey: 'bombLevel', perLv: 1, effectText: (lv) => lv > 0 ? `폭탄 Lv.${lv} (배율 ${(2.2 + lv * 0.4).toFixed(1)}x)` : '해금 시 슈퍼챗 폭탄 생성'
    },
    {
      id: 'sub_bomb_auto', code: 'B2', name: '슈퍼챗 자동 폭발',
      category: 'sub', iconImg: 'assets/upgrade_icons/bomb_auto.png', x: 155, y: -290,
      parents: ['sub_bomb'], unlockParentLv: 2, maxLv: 5,
      baseCost: 14000, costMult: 1.65, currency: 'gold',
      desc: '플레이어가 접촉하지 않아도 일정 시간 뒤 폭탄이 자동 폭발하며 폭발 범위가 넓어집니다.',
      statKey: 'bombAutoLevel', perLv: 1, effectText: (lv) => lv > 0 ? `자동 폭발 활성 · 범위 +${lv * 18}px` : '폭탄 Lv.2 달성 시 해금'
    },

    // --- 보조 공격 2: 체인(전이)형 (공유) ---
    {
      id: 'sub_chain', code: 'C1', name: '보조공격: 공유 체인',
      category: 'sub', iconImg: 'assets/upgrade_icons/chain_unlock.png', x: 310, y: -145,
      parents: ['sub_bomb'], unlockParentLv: 1, maxLv: 8,
      baseCost: 8000, costMult: 1.6, currency: 'gold',
      desc: '시청자 전환으로 게이지 충전 후 기본 공격 시 전류가 주변 시청자에게 연쇄 튕김 공격을 가합니다.',
      statKey: 'chainLevel', perLv: 1, effectText: (lv) => lv > 0 ? `체인 Lv.${lv} (${4 + lv}회 튕김)` : '해금 시 공유 체인 발동'
    },
    {
      id: 'sub_chain_bounce', code: 'C2', name: '공유 체인 튕기기 강화',
      category: 'sub', iconImg: 'assets/upgrade_icons/chain_bounce.png', x: 310, y: -290,
      parents: ['sub_chain'], unlockParentLv: 2, maxLv: 5,
      baseCost: 18000, costMult: 1.7, currency: 'gold',
      desc: '공유 체인의 최대 튕기기 횟수를 늘리고 필요 충전 게이지를 단축합니다.',
      statKey: 'chainBounceLevel', perLv: 1, effectText: (lv) => lv > 0 ? `튕김 +${lv * 2}회 · 충전 단축` : '공유 체인 Lv.2 달성 시 해금'
    },

    // --- 보조 공격 3: 대형 광선형 (인기 급상승 동영상 HYPE!) ---
    {
      id: 'sub_laser', code: 'L1', name: '보조공격: 인기 급상승 광선',
      category: 'sub', iconImg: 'assets/upgrade_icons/laser_unlock.png', x: 465, y: -145,
      parents: ['sub_chain'], unlockParentLv: 1, maxLv: 8,
      baseCost: 12000, costMult: 1.65, currency: 'gold',
      desc: '자동 + 시청자 전환 충전 시 화면 외곽에서 맵을 가로지르는 대형 HYPE! 광선을 순차 발사합니다.',
      statKey: 'laserLevel', perLv: 1, effectText: (lv) => lv > 0 ? `광선 Lv.${lv} (${1 + Math.min(3, Math.ceil(lv / 2))}회 순차 발사)` : '해금 시 HYPE! 광선 발동'
    },
    {
      id: 'sub_laser_power', code: 'L2', name: '광선 너비 & 출력 확장',
      category: 'sub', iconImg: 'assets/upgrade_icons/laser_width.png', x: 465, y: -290,
      parents: ['sub_laser'], unlockParentLv: 2, maxLv: 5,
      baseCost: 22000, costMult: 1.75, currency: 'gold',
      desc: '인기 급상승 광선의 굵기(너비)와 발사 개수를 추가로 확장합니다.',
      statKey: 'laserWidthLevel', perLv: 1, effectText: (lv) => lv > 0 ? `광선 너비 +${lv * 18}px · 개수 +${Math.ceil(lv / 2)}` : '광선 Lv.2 달성 시 해금'
    },

    // --- TOP BRANCH: 생존 (세션 시간 / 처치 시간 회복) ---
    {
      id: 'session_time', code: '7', name: '시청 지속 시간 연장',
      category: 'survival', iconImg: 'assets/upgrade_icons/session_time.png', x: 0, y: -145,
      parents: ['start'], unlockParentLv: 1, maxLv: 15,
      baseCost: 2200, costMult: 1.48, currency: 'gold',
      desc: '지구의 밤이 찾아오기까지의 최대 세션 생존 시간을 연장합니다.',
      statKey: 'sessionLength', perLv: 2.5, effectText: (lv) => `세션 시간 +${(lv * 2.5).toFixed(1)}초`
    },
    {
      id: 'kill_regen', code: '8', name: '시청자 리텐션 회복',
      category: 'survival', iconImg: 'assets/upgrade_icons/kill_regen.png', x: 0, y: -290,
      parents: ['session_time'], unlockParentLv: 3, maxLv: 10,
      baseCost: 9000, costMult: 1.6, currency: 'gold',
      desc: '시청자를 전환할 때마다 세션 생존 시간이 소폭 회복되어 낮이 길어집니다.',
      statKey: 'killTimeRegen', perLv: 0.08, effectText: (lv) => lv > 0 ? `전환당 시간 회복 +${(lv * 0.08).toFixed(2)}초` : '세션 시간 Lv.3 달성 시 해금'
    },

    // --- LEFT BRANCH: 유입·피버 + 보조 공격 (합방 / 블랙홀 게스트) ---
    {
      id: 'sub_unlock', code: '9', name: '구독 알림 유입',
      category: 'growth', iconImg: 'assets/upgrade_icons/subscribers.png', x: -155, y: 0,
      parents: ['start'], unlockParentLv: 1, maxLv: 12,
      baseCost: 2000, costMult: 1.45, currency: 'gold',
      desc: '구독 보너스 시청자의 등장 빈도와 구독자 전환 보상을 늘립니다.',
      statKey: 'subBonus', perLv: 15, effectText: (lv) => `구독 보너스 +${lv * 15}%`
    },
    {
      id: 'spawn_count', code: '10', name: '초기 노출 부스트 (스폰)',
      category: 'growth', iconImg: 'assets/upgrade_icons/spawn_count.png', x: -310, y: 0,
      parents: ['sub_unlock'], unlockParentLv: 1, maxLv: 12,
      baseCost: 5000, costMult: 1.5, currency: 'gold',
      desc: '세션 시작 시 및 주기적으로 스폰되는 시청자 개체 수를 늘립니다.',
      statKey: 'extraSpawn', perLv: 3, effectText: (lv) => `초기 스폰 +${lv * 3}명`
    },
    {
      id: 'fever_power', code: '11', name: '실시간 떡상 피버',
      category: 'growth', iconImg: 'assets/upgrade_icons/fever_unlock.png', x: -465, y: 0,
      parents: ['spawn_count'], unlockParentLv: 1, maxLv: 10,
      baseCost: 220, costMult: 1.55, currency: 'mcp',
      desc: '연속 전환 시 피버 타임이 발동하여 공격력과 공격 범위가 상승합니다.',
      statKey: 'feverPower', perLv: 10, effectText: (lv) => `피버 증폭 +${lv * 10}%`
    },

    // --- 보조 공격 4: 합방형 (드론 대체! PDF 디테일 수정 5번) ---
    {
      id: 'sub_collab', code: 'K1', name: '보조공격: 크리에이터 합방',
      category: 'sub', iconImg: 'assets/upgrade_icons/collab_unlock.png', x: -155, y: -145,
      parents: ['sub_unlock'], unlockParentLv: 1, maxLv: 8,
      baseCost: 7000, costMult: 1.6, currency: 'gold',
      desc: '쿨타임마다 합방 크리에이터 공격 공간이 출발해 맵을 돌아다니며 시청자를 자동 공격하고 재화를 보조 획득합니다.',
      statKey: 'collabLevel', perLv: 1, effectText: (lv) => lv > 0 ? `합방 Lv.${lv} (지속 ${(6.5 + lv * 0.8).toFixed(1)}초)` : '해금 시 합방 크리에이터 출격'
    },
    {
      id: 'sub_collab_power', code: 'K2', name: '합방 크리에이터 증원',
      category: 'sub', iconImg: 'assets/upgrade_icons/collab_count.png', x: -155, y: -290,
      parents: ['sub_collab'], unlockParentLv: 2, maxLv: 5,
      baseCost: 16000, costMult: 1.7, currency: 'gold',
      desc: '동시에 합방에 참여하는 크리에이터 수와 합방 공격 범위를 확장합니다.',
      statKey: 'collabCountLevel', perLv: 1, effectText: (lv) => lv > 0 ? `합방 인원 +${Math.ceil(lv / 2)} · 범위 강화` : '합방 Lv.2 달성 시 해금'
    },

    // --- 보조 공격 5: 설치 및 블랙홀형 (알고리즘 블랙홀) ---
    {
      id: 'sub_blackhole', code: 'G1', name: '보조공격: 알고리즘 블랙홀',
      category: 'sub', iconImg: 'assets/upgrade_icons/blackhole_unlock.png', x: -310, y: -145,
      parents: ['sub_collab'], unlockParentLv: 1, maxLv: 8,
      baseCost: 9500, costMult: 1.65, currency: 'gold',
      desc: '맵 중앙에 알고리즘 블랙홀 코어가 생성되며, 커서 접촉 시 모든 시청자를 중심으로 끌어당기고 공격 범위를 확장합니다.',
      statKey: 'blackholeLevel', perLv: 1, effectText: (lv) => lv > 0 ? `블랙홀 Lv.${lv} (범위 ×${(1.35 + lv * 0.06).toFixed(2)})` : '해금 시 알고리즘 블랙홀 생성'
    },
    {
      id: 'sub_blackhole_power', code: 'G2', name: '블랙홀 중력 & 쿨타임 강화',
      category: 'sub', iconImg: 'assets/upgrade_icons/blackhole_cd.png', x: -310, y: -290,
      parents: ['sub_blackhole'], unlockParentLv: 2, maxLv: 5,
      baseCost: 19000, costMult: 1.7, currency: 'gold',
      desc: '알고리즘 블랙홀의 재사용 대기시간을 단축하고 흡인 중력을 강화합니다.',
      statKey: 'blackholePowerLevel', perLv: 1, effectText: (lv) => lv > 0 ? `쿨타임 -${lv * 1.2}초 · 중력 강화` : '알고리즘 블랙홀 Lv.2 달성 시 해금'
    },

    // --- BOTTOM BRANCH: 경제 & 성장 (재화 / MCP / 아티팩트 발굴) ---
    {
      id: 'growth_boost', code: '12', name: '고속 성장 부스터 (재화)',
      category: 'economy', iconImg: 'assets/upgrade_icons/reward_box.png', x: 0, y: 145,
      parents: ['start'], unlockParentLv: 1, maxLv: 20,
      baseCost: 2500, costMult: 1.48, currency: 'gold',
      desc: '세션에서 획득하는 조회수, 좋아요, 댓글, 구독자 및 수익 배율을 증가시킵니다.',
      statKey: 'resourceMult', perLv: 12, effectText: (lv) => `재화 획득량 +${lv * 12}%`
    },
    {
      id: 'mcp_gain', code: '13', name: '스튜디오 MCP 효율',
      category: 'economy', iconImg: 'assets/upgrade_icons/mcp_gold.png', x: -155, y: 145,
      parents: ['growth_boost'], unlockParentLv: 1, maxLv: 10,
      baseCost: 150, costMult: 1.5, currency: 'mcp',
      desc: '세션 완료 시 지급되는 스튜디오 MCP 포인트 획득량을 높입니다.',
      statKey: 'mcpMult', perLv: 15, effectText: (lv) => `MCP 획득 +${lv * 15}%`
    },
    {
      id: 'artifact_luck', code: '14', name: '아티팩트 발굴 감각',
      category: 'economy', iconImg: 'assets/upgrade_icons/artifact_luck.png', x: 0, y: 290,
      parents: ['growth_boost'], unlockParentLv: 1, maxLv: 10,
      baseCost: 12000, costMult: 1.6, currency: 'mcp',
      desc: '세션 플레이 중 미보유 아티팩트를 발견할 확률을 높입니다. (MCP 고급 노드)',
      statKey: 'artifactChance', perLv: 5, effectText: (lv) => `발굴 확률 +${lv * 5}%`
    }
  ];

  // 20 Session Levels (Session 1 = Korea closeup -> Session 20 = Full World Map)
  const SESSION_LEVELS = Array.from({ length: 20 }, (_, i) => {
    const level = i + 1;
    const hpCurve = [2, 4, 6, 9, 13, 18, 24, 32, 42, 56, 72, 92, 118, 150, 190, 240, 300, 380, 480, 600];
    const multCurve = [1, 2, 3.5, 5.5, 8, 11, 15, 20, 28, 38, 52, 70, 95, 130, 175, 235, 320, 440, 600, 850];
    return {
      level,
      viewerHp: hpCurve[i],
      dropMult: multCurve[i],
      startSpawn: Math.min(48, 14 + i * 2),
      spawnInterval: Math.max(0.42, 1.35 - i * 0.045),
      periodicSpawn: 2 + Math.floor(i / 3),
      baseDuration: 22 + Math.min(10, Math.floor(i * 0.5)),
      timeDecay: 1 + i * 0.04
    };
  });

  function createDefaultState() {
    const unlockedGrid = Array.from({ length: 10 }, (_, r) =>
      Array.from({ length: 10 }, (_, c) => (r >= 2 && r <= 7 && c >= 2 && c <= 7))
    );

    return {
      hasStarted: false,
      profile: {
        name: '프로필 이름',
        badge: '골드 버튼',
        avatarColor: '#4B5E99'
      },
      resources: {
        subscribers: 1248500,
        gold: 25840000,
        mcp: 9420,
        rerollTickets: 3,
        levelTickets: 1
      },
      session: {
        selected: 1,
        maxUnlocked: 20,
        highestCleared: 4
      },
      // Starter levels display ALL 4 node border states & activate all 5 sub-attacks for immediate playtesting!
      upgradeLevels: {
        start: 1,              // MAX -> Sky Blue
        damage: 2,             // Affordable -> Yellow
        crit_chance: 2,        // Affordable -> Yellow
        crit_mult: 0,          // Unaffordable (32M G > 25.8M G) -> Red!
        attack_speed: 2,       // Affordable -> Yellow
        attack_radius: 1,      // Affordable -> Yellow
        sub_bomb: 1,           // Active Lv.1, Lv.2 Affordable -> Yellow
        sub_bomb_auto: 0,      // Locked (needs sub_bomb Lv.2) -> Gray!
        sub_chain: 1,          // Active Lv.1, Lv.2 Affordable -> Yellow
        sub_chain_bounce: 0,   // Locked (needs sub_chain Lv.2) -> Gray!
        sub_laser: 1,          // Active Lv.1, Lv.2 Affordable -> Yellow
        sub_laser_power: 0,    // Locked (needs sub_laser Lv.2) -> Gray!
        session_time: 2,       // Affordable -> Yellow
        kill_regen: 0,         // Locked (needs session_time Lv.3) -> Gray!
        sub_unlock: 2,         // Affordable -> Yellow
        spawn_count: 1,        // Affordable -> Yellow
        fever_power: 1,        // Affordable -> Yellow
        sub_collab: 1,         // Active Lv.1 (합방!), Lv.2 Affordable -> Yellow
        sub_collab_power: 0,   // Locked (needs sub_collab Lv.2) -> Gray!
        sub_blackhole: 1,      // Active Lv.1 (게스트 블랙홀!), Lv.2 Affordable -> Yellow
        sub_blackhole_power: 0,// Locked (needs sub_blackhole Lv.2) -> Gray!
        growth_boost: 3,       // Affordable -> Yellow
        mcp_gain: 1,           // Affordable -> Yellow
        artifact_luck: 0       // Unaffordable (12,000 MCP > 9,420 P) -> Red!
      },
      // 6 owned + 6 unowned (unowned render as dark charcoal silhouettes per PDF Revision Item 2!)
      ownedArtifacts: [
        'sponsorship_contract',
        'generative_ai',
        'energy_drink',
        'editing_subscription',
        'premium_mic',
        'power_bank'
      ],
      missions: [
        {
          id: 'm1',
          title: '[처치] 구독 보너스 사용자 30마리 처치',
          type: 'sub_kills',
          current: 30,
          target: 30,
          rewardText: '200 MCP',
          rewardGold: 0,
          rewardMcp: 200,
          claimed: false
        },
        {
          id: 'm2',
          title: '[수집] 좋아요 100개 수집',
          type: 'likes',
          current: 64,
          target: 100,
          rewardText: '50,000 G',
          rewardGold: 50000,
          rewardMcp: 0,
          claimed: false
        },
        {
          id: 'm3',
          title: '[처치] 한 세션에 사용자 50마리 처치',
          type: 'session_kills',
          current: 28,
          target: 50,
          rewardText: '150 MCP',
          rewardGold: 0,
          rewardMcp: 150,
          claimed: false
        },
        {
          id: 'm4',
          title: '[공격] 치명타 10번 공격',
          type: 'crits',
          current: 7,
          target: 10,
          rewardText: '30,000 G',
          rewardGold: 30000,
          rewardMcp: 0,
          claimed: false
        }
      ],
      videos: [
        {
          id: 'vid-4',
          session: 4,
          title: '【Session 4】 랭커 전용 노드 트리 해금하고 3초컷 달성!',
          featuredTitle: '【Session 4】 영상 제목',
          duration: '24:18',
          cleared: true,
          badgeColor: '#E76F51',
          thumbTheme: 'studio-dark',
          views: 48200000000,
          likes: 3400,
          subs: 1840000000,
          comments: 1840000000000,
          cardViews: 18200,
          cardLikes: 18200,
          cardSubs: 18200,
          cardComments: 18200
        },
        {
          id: 'vid-3',
          session: 3,
          title: '전설 아티팩트 \'황금 마이크\' 떴습니다! 슈퍼챗 폭발',
          featuredTitle: '【Session 3】 전설 아티팩트 황금 마이크 획득',
          duration: '18:05',
          cleared: true,
          badgeColor: '#4A90E2',
          thumbTheme: 'arcade-teal',
          views: 94000,
          likes: 12400,
          subs: 4200,
          comments: 1680,
          cardViews: 18200,
          cardLikes: 18200,
          cardSubs: 18200,
          cardComments: 18200
        },
        {
          id: 'vid-2',
          session: 2,
          title: '스토리보드 블럭 이렇게 채우면 무한 콤보 터집니다',
          featuredTitle: '【Session 2】 스토리보드 블럭 무한 콤보 공략',
          duration: '32:10',
          cleared: true,
          badgeColor: '#588157',
          thumbTheme: 'retro-desk',
          views: 317000,
          likes: 28500,
          subs: 9800,
          comments: 3120,
          cardViews: 18200,
          cardLikes: 18200,
          cardSubs: 18200,
          cardComments: 18200
        },
        {
          id: 'vid-1',
          session: 1,
          title: '초보 크리에이터의 첫 방송! 시청자 1명에서 출발합니다',
          featuredTitle: '【Session 1】 초보 크리에이터의 첫 방송',
          duration: '15:40',
          cleared: true,
          badgeColor: '#64748B',
          thumbTheme: 'sunset-wave',
          views: 41000,
          likes: 5200,
          subs: 1450,
          comments: 620,
          cardViews: 18200,
          cardLikes: 18200,
          cardSubs: 18200,
          cardComments: 18200
        }
      ],
      totalVideoCount: 142,
      pastSessionEarnings: [1480, 2940, 4620, 7850],
      stats: {
        totalGoldEarned: 34280000,
        totalMcpEarned: 12850,
        totalRerollTickets: 14,
        totalLevelTickets: 6,
        totalViews: 48200452000,
        totalLikes: 389400,
        totalComments: 84210,
        totalSubscribersEarned: 1248500,
        totalViewersConverted: 42680,
        totalAttacks: 68420,
        totalCrits: 14350,
        totalPlaySeconds: 4820,
        sessionsCompleted: 142,
        highestSession: 4
      },
      storyboard: {
        shopLevel: 3,
        bagCapacity: 12,
        unlockedGrid,
        placedBlocks: [
          { id: 'pb-1', name: '플레이 L-미니', tier: 1, statLabel: '공격력 +1.80%', price: 800, category: 'atk', shape: [[0,0],[1,0],[1,1]], anchor: [2, 2] },
          { id: 'pb-2', name: '실버 T-코어', tier: 2, statLabel: '치명타 확률 +2.45%', price: 2000, category: 'crit', shape: [[0,0],[0,1],[0,2],[1,1]], anchor: [2, 4] },
          { id: 'pb-3', name: '골드 앵글', tier: 3, statLabel: '재화획득 +4.10%', price: 4000, category: 'gold', shape: [[0,0],[1,0],[2,0],[2,1]], anchor: [4, 2] },
          { id: 'pb-4', name: '다이아 웨이브', tier: 4, statLabel: '폭탄 피해 +6.80%', price: 8000, category: 'bomb', shape: [[0,0],[0,1],[1,1],[1,2]], anchor: [4, 4] },
          { id: 'pb-5', name: '루비 마스터 큐브', tier: 5, statLabel: '올스탯 +11.40%', price: 15000, category: 'all', shape: [[0,0],[0,1],[1,0],[1,1]], anchor: [6, 5] },
          { id: 'pb-6', name: '실버 미니 레일', tier: 2, statLabel: '공격범위 +2.60%', price: 2000, category: 'radius', shape: [[0,0],[1,0],[2,0]], anchor: [2, 7] },
          { id: 'pb-7', name: '골드 빔 레일', tier: 3, statLabel: '광선 피해 +4.35%', price: 4000, category: 'laser', shape: [[0,0],[0,1],[0,2]], anchor: [7, 2] },
          { id: 'pb-8', name: '실버 듀오 바', tier: 2, statLabel: 'MCP 획득 +2.90%', price: 2000, category: 'mcp', shape: [[0,0],[0,1]], anchor: [5, 3] }
        ],
        inventoryBlocks: [
          { id: 'inv-1', name: '플레이 브릿지', tier: 1, category: 'collab', statShort: '+1.35', statLabel: '합방 피해 +1.35%', price: '0.8K', sellPrice: 640, shape: [[0,0],[0,1],[1,1]] },
          { id: 'inv-2', name: '실버 레일', tier: 2, category: 'chain', statShort: '+2.55', statLabel: '체인 피해 +2.55%', price: '2K', sellPrice: 1600, shape: [[0,0],[0,1],[0,2],[0,3]] },
          { id: 'inv-3', name: '골드 T-코어', tier: 3, category: 'critMult', statShort: '+4.20', statLabel: '치명타 배율 +4.20%', price: '4K', sellPrice: 3200, shape: [[0,0],[0,1],[0,2],[1,1]] },
          { id: 'inv-4', name: '다이아 앵글', tier: 4, category: 'fever', statShort: '+6.80', statLabel: '피버 증폭 +6.80%', price: '8K', sellPrice: 6400, shape: [[0,0],[1,0],[2,0],[2,1]] },
          { id: 'inv-5', name: '루비 Z-웨이브', tier: 5, category: 'all', statShort: '+11.40', statLabel: '올스탯 +11.40%', price: '15K', sellPrice: 12000, shape: [[0,0],[0,1],[1,1],[1,2]] }
        ],
        shopBlocks: [
          { id: 'shop-1', name: '플레이 L-앵글', tier: 1, category: 'regen', statShort: '+1.25', statLabel: '처치 시간회복 +1.25%', priceText: '0.8K', priceVal: 800, shape: [[0,0],[1,0],[1,1]] },
          { id: 'shop-2', name: '실버 T-코어', tier: 2, category: 'subs', statShort: '+2.60', statLabel: '구독자 보너스 +2.60%', priceText: '2K', priceVal: 2000, shape: [[0,0],[0,1],[0,2],[1,1]] },
          { id: 'shop-3', name: '골드 롱 레일', tier: 3, category: 'blackhole', statShort: '+4.40', statLabel: '블랙홀 중력 +4.40%', priceText: '4K', priceVal: 4000, shape: [[0,0],[0,1],[0,2],[0,3]] },
          { id: 'shop-4', name: '다이아 Z-코어', tier: 4, category: 'spawn', statShort: '+6.90', statLabel: '스폰 개체 수 +6.90%', priceText: '8K', priceVal: 8000, shape: [[0,0],[0,1],[1,1],[1,2]] },
          { id: 'shop-5', name: '루비 크라운 큐브', tier: 5, category: 'all', statShort: '+12.00', statLabel: '올스탯 +12.00%', priceText: '15K', priceVal: 15000, shape: [[0,0],[0,1],[1,0],[1,1]] }
        ],
        synergy: {
          atk: 4.08, spd: 2.28, radius: 2.6, crit: 4.73, time: 2.28,
          gold: 6.38, mcp: 2.9, bomb: 6.8, laser: 4.35, total: 36.4
        }
      },
      settings: {
        displayMode: 'windowed',
        resolution: '1920x1080',
        language: 'ko',
        masterVolume: 80,
        bgmVolume: 70,
        sfxVolume: 85
      }
    };
  }

  let state = createDefaultState();
  const listeners = new Set();

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.resources) return false;
      const base = createDefaultState();
      state = {
        ...base,
        ...parsed,
        profile: { ...base.profile, ...(parsed.profile || {}) },
        resources: { ...base.resources, ...(parsed.resources || {}) },
        session: { ...base.session, ...(parsed.session || {}) },
        upgradeLevels: { ...base.upgradeLevels, ...(parsed.upgradeLevels || {}) },
        stats: { ...base.stats, ...(parsed.stats || {}) },
        storyboard: { ...base.storyboard, ...(parsed.storyboard || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) }
      };
      return true;
    } catch (e) {
      return false;
    }
  }

  function hasSavedGame() {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      return false;
    }
  }

  function saveState() {
    try {
      state.hasStarted = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function emit(event = 'change', payload = null) {
    listeners.forEach((fn) => {
      try { fn(event, payload, state); } catch (e) { console.error(e); }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function formatNumber(n) {
    const val = Math.floor(Number(n) || 0);
    return val.toLocaleString('ko-KR');
  }

  function formatCompact(n) {
    const num = Number(n) || 0;
    const abs = Math.abs(num);
    if (abs >= 1e12) return (num / 1e12).toFixed(1).replace(/\.0$/, '') + 'T';
    if (abs >= 1e9) return (num / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
    if (abs >= 1e6) return (num / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (abs >= 1e3) return (num / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return Math.floor(num).toLocaleString('ko-KR');
  }

  function formatSubscribersKorean(n) {
    const num = Math.floor(Number(n) || 0);
    if (num >= 100000000) return `${(num / 100000000).toFixed(1).replace(/\.0$/, '')}억명`;
    if (num >= 10000) return `${(num / 10000).toFixed(1).replace(/\.0$/, '')}만명`;
    return `${num.toLocaleString('ko-KR')}명`;
  }

  function getNodeCost(node, levelOverride = null) {
    const lv = levelOverride !== null ? levelOverride : (state.upgradeLevels[node.id] || 0);
    if (lv >= node.maxLv) return 0;
    return Math.round(node.baseCost * Math.pow(node.costMult, lv));
  }

  function isNodeUnlocked(node) {
    if (!node.parents || node.parents.length === 0) return true;
    return node.parents.every((pid) => (state.upgradeLevels[pid] || 0) >= (node.unlockParentLv || 1));
  }

  function getUnreadMissionCount() {
    return state.missions.filter((m) => m.current >= m.target && !m.claimed).length;
  }

  function getCombatStats(sessionNum) {
    const lv = state.upgradeLevels;
    const syn = state.storyboard.synergy || { atk: 0, spd: 0, crit: 0, time: 0, gold: 0, total: 0 };
    const owned = new Set(state.ownedArtifacts || []);
    const sInfo = SESSION_LEVELS[Math.max(0, Math.min(19, (sessionNum || state.session.selected) - 1))];

    const baseDamage = 1.6 + (lv.start || 1) * 1 + (lv.damage || 0) * 0.9;
    const damage = baseDamage * (1 + (syn.atk || 0) / 100) * (1 + (sInfo.level - 1) * 0.28);

    const attackSpeed = (2.0 + (lv.attack_speed || 0) * 0.25) * (1 + (syn.spd || 0) / 100);
    const attackRadius = (64 + (lv.attack_radius || 0) * 7) * (1 + (syn.radius || 0) / 100);

    const critChance = Math.min(90, 8 + (lv.crit_chance || 0) * 4 + (syn.crit || 0) + (owned.has('generative_ai') ? 5 : 0));
    const critMult = (1.6 + (lv.crit_mult || 0) * 0.25 + (owned.has('yellow_dollar') ? 0.05 : 0)) * (1 + (syn.critMult || 0) / 100);

    let sessionLength = (sInfo.baseDuration + (lv.session_time || 0) * 1.5) * (1 + (syn.time || 0) / 100);
    if (owned.has('power_bank')) sessionLength *= 1.05;

    const killTimeRegen = (lv.kill_regen || 0) * 0.06 + (syn.regen || 0) * 0.008;
    const resourceMult = sInfo.dropMult * (1 + (lv.growth_boost || 0) * 0.12) * (1 + (syn.gold || 0) / 100);
    const subBonusMult = (1 + (lv.sub_unlock || 0) * 0.15) * (1 + (syn.subs || 0) / 100);
    const mcpMult = (1 + (lv.mcp_gain || 0) * 0.15) * (1 + (syn.mcp || 0) / 100);
    const startSpawn = Math.round((sInfo.startSpawn + (lv.spawn_count || 0) * 2 + (owned.has('editing_subscription') ? 5 : 0)) * (1 + (syn.spawn || 0) / 100));
    const subDamageBonus = owned.has('streaming_pc') ? 1.05 : 1.0;

    // 5 Official Sub-Attack Specifications (보조 공격 기획 PDF + 디테일 수정 5번)
    const bombLv = lv.sub_bomb || 0;
    const bombAutoLv = lv.sub_bomb_auto || 0;
    const collabLv = lv.sub_collab || 0;
    const collabCountLv = lv.sub_collab_power || 0;
    const chainLv = lv.sub_chain || 0;
    const chainBounceLv = lv.sub_chain_bounce || 0;
    const blackholeLv = lv.sub_blackhole || 0;
    const blackholePowerLv = lv.sub_blackhole_power || 0;
    const laserLv = lv.sub_laser || 0;
    const laserWidthLv = lv.sub_laser_power || 0;

    return {
      session: sInfo,
      damage,
      attackSpeed,
      attackRadius,
      critChance,
      critMult,
      sessionLength,
      killTimeRegen,
      resourceMult,
      subBonusMult,
      mcpMult,
      startSpawn,
      subDamageBonus,
      feverSynergyBonus: syn.fever || 0,
      hasEnergyDrink: owned.has('energy_drink'),
      hasLuckyCat: owned.has('lucky_cat'),
      hasAddictiveBgm: owned.has('addictive_bgm'),

      // 1. 폭탄형 보조 공격 (슈퍼챗)
      bomb: {
        unlocked: bombLv > 0,
        damageMult: (2.2 + bombLv * 0.45) * subDamageBonus * (1 + (syn.bomb || 0) / 100),
        radius: 112 + bombLv * 10 + bombAutoLv * 18,
        spawnInterval: Math.max(2.6, 5.4 - bombLv * 0.3),
        spawnCount: 1 + (bombLv >= 4 ? 1 : 0),
        autoExplode: bombAutoLv > 0,
        autoExplodeDelay: Math.max(1.8, 3.6 - bombAutoLv * 0.3)
      },
      // 2. 합방형 보조 공격 (드론 대체: 다른 크리에이터 공격 공간이 돌아다니며 자동 공격)
      collab: {
        unlocked: collabLv > 0,
        damageMult: (0.75 + collabLv * 0.16) * subDamageBonus * (1 + (syn.collab || 0) / 100),
        radius: 56 + collabLv * 5 + collabCountLv * 7,
        attackSpeed: 1.8 + collabLv * 0.2,
        count: 1 + Math.ceil(collabCountLv / 2),
        duration: 6.5 + collabLv * 0.7,
        moveSpeed: 185 + collabLv * 15,
        cooldown: Math.max(4.5, 9.0 - collabLv * 0.45)
      },
      // 3. 체인(전이)형 보조 공격 (공유: 충전형 -> 다음 기본 공격 시 연쇄 튕김)
      chain: {
        unlocked: chainLv > 0,
        damageMult: (1.3 + chainLv * 0.25) * subDamageBonus * (1 + (syn.chain || 0) / 100),
        requiredGauge: Math.max(3, 6 - Math.floor((chainLv + chainBounceLv) / 2)),
        bounceCount: 4 + chainLv + chainBounceLv * 2
      },
      // 4. 설치 및 블랙홀형 보조 공격 (게스트 출현: 중앙 생성 -> 커서 접촉 시 흡인 + 범위 확장)
      blackhole: {
        unlocked: blackholeLv > 0,
        cooldown: Math.max(5.0, 10.5 - blackholeLv * 0.5 - blackholePowerLv * 1.1),
        gravityForce: (150 + blackholeLv * 22 + blackholePowerLv * 30) * (1 + (syn.blackhole || 0) / 100),
        radiusMultiplier: 1.35 + blackholeLv * 0.06 + blackholePowerLv * 0.08,
        duration: 3.4 + blackholeLv * 0.25
      },
      // 5. 대형 광선 보조 공격 (인기 급상승 동영상 HYPE!: 자동+전환 충전 -> 화면 밖에서 순차 발사)
      laser: {
        unlocked: laserLv > 0,
        damageMult: (3.8 + laserLv * 0.65) * subDamageBonus * (1 + (syn.laser || 0) / 100),
        requiredGauge: 100,
        autoChargePerSec: 8 + laserLv * 1.2,
        killCharge: 12 + laserLv * 1.5,
        width: 82 + laserLv * 8 + laserWidthLv * 18,
        count: 2 + Math.floor((laserLv - 1) / 3) + Math.ceil(laserWidthLv / 2)
      }
    };
  }

  function showToast(message, tone = 'default') {
    let container = document.getElementById('cozy-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'cozy-toast-container';
      container.className = 'fixed top-20 left-1/2 -translate-x-1/2 z-[300] flex flex-col items-center gap-2 pointer-events-none';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    const bgClass =
      tone === 'coral' ? 'bg-[#E76F51] text-[#FFFCF8] border-[#BA4F36]' :
      tone === 'gold' ? 'bg-[#E9C46A] text-[#2C2523] border-[#C49F3D]' :
      tone === 'teal' ? 'bg-[#63A389] text-[#FFFCF8] border-[#488069]' :
      'bg-[#2C2523] text-[#FFFCF8] border-[#7C6F64]';
    toast.className = `cozy-toast px-4 py-2 rounded-xl border-2 text-xs font-extrabold shadow-xl whitespace-nowrap ${bgClass}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.25s ease';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 260);
    }, 2200);
  }

  function unlockArtifact(artifactId) {
    if (!artifactId) return false;
    if (!state.ownedArtifacts.includes(artifactId)) {
      state.ownedArtifacts.push(artifactId);
      saveState();
      emit('artifact', artifactId);
      emit('change', 'artifact');
      return true;
    }
    return false;
  }

  function recordSessionResult(result) {
    const s = result.session || state.session.selected;
    const views = Math.max(0, Math.round(result.views || 0));
    const likes = Math.max(0, Math.round(result.likes || 0));
    const comments = Math.max(0, Math.round(result.comments || 0));
    const subs = Math.max(0, Math.round(result.subs || 0));
    const goldEarned = Math.max(0, Math.round(result.goldEarned || 0));
    const mcpEarned = Math.max(0, Math.round(result.mcpEarned || 0));
    const kills = Math.max(0, Math.round(result.kills || 0));
    const subKills = Math.max(0, Math.round(result.subKills || 0));
    const attacks = Math.max(0, Math.round(result.attacks || 0));
    const crits = Math.max(0, Math.round(result.crits || 0));
    const durationSec = Math.max(1, Math.round(result.durationSec || 20));
    const rerollDropped = result.rerollDropped || 0;
    const levelTicketDropped = result.levelTicketDropped || 0;

    state.resources.gold += goldEarned;
    state.resources.mcp += mcpEarned;
    state.resources.subscribers += subs;
    state.resources.rerollTickets += rerollDropped;
    state.resources.levelTickets += levelTicketDropped;

    if (result.unlockedArtifactId && !state.ownedArtifacts.includes(result.unlockedArtifactId)) {
      state.ownedArtifacts.push(result.unlockedArtifactId);
    }

    state.stats.totalGoldEarned += goldEarned;
    state.stats.totalMcpEarned += mcpEarned;
    state.stats.totalRerollTickets += rerollDropped;
    state.stats.totalLevelTickets += levelTicketDropped;
    state.stats.totalViews += views;
    state.stats.totalLikes += likes;
    state.stats.totalComments += comments;
    state.stats.totalSubscribersEarned += subs;
    state.stats.totalViewersConverted += kills;
    state.stats.totalAttacks += attacks;
    state.stats.totalCrits += crits;
    state.stats.totalPlaySeconds += durationSec;
    state.stats.sessionsCompleted += 1;
    state.totalVideoCount += 1;

    if (!Array.isArray(state.pastSessionEarnings)) state.pastSessionEarnings = [];
    state.pastSessionEarnings.push(goldEarned);
    if (state.pastSessionEarnings.length > 14) {
      state.pastSessionEarnings = state.pastSessionEarnings.slice(-14);
    }

    if (s > state.session.highestCleared) state.session.highestCleared = s;
    if (s > state.stats.highestSession) state.stats.highestSession = s;

    state.missions.forEach((m) => {
      if (m.claimed) return;
      if (m.type === 'sub_kills') m.current = Math.min(m.target, m.current + subKills);
      if (m.type === 'likes') m.current = Math.min(m.target, m.current + likes);
      if (m.type === 'session_kills') m.current = Math.min(m.target, Math.max(m.current, kills));
      if (m.type === 'crits') m.current = Math.min(m.target, m.current + crits);
    });

    const mins = String(Math.floor(durationSec / 60)).padStart(2, '0');
    const secs = String(durationSec % 60).padStart(2, '0');
    const region = window.TopCreatorMapData
      ? window.TopCreatorMapData.getCameraForSession(s).regionLabel
      : `Session ${s}`;
    const themes = ['studio-dark', 'arcade-teal', 'retro-desk', 'sunset-wave'];
    const colors = ['#E76F51', '#4A90E2', '#588157', '#D5A049'];
    state.videos.unshift({
      id: 'vid-' + Date.now(),
      session: s,
      title: `【Session ${s}】 ${region} 라이브 업로드 대성공! (${kills}명 전환)`,
      featuredTitle: `【Session ${s}】 ${region} 하이라이트`,
      duration: `${mins}:${secs}`,
      cleared: true,
      badgeColor: colors[s % colors.length],
      thumbTheme: themes[s % themes.length],
      views,
      likes,
      subs,
      comments,
      cardViews: views,
      cardLikes: likes,
      cardSubs: subs,
      cardComments: comments
    });
    if (state.videos.length > 12) state.videos.length = 12;

    if (state.session.selected < 20) {
      state.session.selected += 1;
    }

    saveState();
    emit('sessionComplete', result);
    emit('change', 'sessionComplete');
  }

  window.TopCreatorState = {
    ARTIFACTS,
    UPGRADE_NODES,
    SESSION_LEVELS,
    get state() { return state; },
    createDefaultState,
    hasSavedGame,
    loadSavedGame() {
      const ok = loadSavedState();
      emit('load', ok);
      emit('change', 'load');
      return ok;
    },
    startNewGame() {
      state = createDefaultState();
      state.hasStarted = true;
      saveState();
      emit('newGame');
      emit('change', 'newGame');
    },
    resetSave() {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      state = createDefaultState();
      emit('reset');
      emit('change', 'reset');
    },
    save: saveState,
    subscribe,
    emit,
    formatNumber,
    formatCompact,
    formatSubscribersKorean,
    getNodeCost,
    isNodeUnlocked,
    getUnreadMissionCount,
    getCombatStats,
    unlockArtifact,
    recordSessionResult,
    showToast
  };
})();
