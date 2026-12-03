export const DICT = {
  ja: {
    seasonBadge: '冬の手順練習トイ・完全無料',
    appTitle: 'シュポシュポ給油',
    appSubtitle: '手動ポンプで8〜9分目にピタッと止めよう',
    heaterCooledBadge: '暖炉：消火・冷却済み ✓',
    modeStandard: '基本の6ステップ',
    modeStandardDesc: '取り出し〜締めまで',
    modeQuick: 'コア集中練習',
    modeQuickDesc: 'Step3〜6 すぐ給油',
    modeSpeed: '極速タイムアタック',
    modeSpeedDesc: '速い流れで最速勝負',
    modeSpeedLocked: '1回クリアで解放',
    modeDark: '半暗玄関モード',
    modeDarkDesc: '音と微光で見極めろ',
    modeDarkLocked: '1回クリアで解放',
    startGame: '給油をはじめる',
    safetyDisclaimer:
      '※本ツールは手順練習用トイです。実際の給油は必ず機器の取扱説明書・公的案内（全石連等）に従い、消火・冷却後に行ってください。',
    darkHint: '🔦 画面をなぞって懐中電灯・液面音に耳を澄ませ！',
    bestRecordPrefix: 'ベスト記録',
    unitSec: '秒',
    unitDrip: '滴',
    unitClears: '回クリア',
    targetZoneLabel: '目標 8〜9分目',
    overflowLabel: '溢れ',
    statLevel: '停止液位',
    statTime: 'タイム',
    statDrips: 'こぼれ',
    unlockMessage: '新モード「極速タイムアタック」「半暗玄関モード」解放！',
    btnRetry: 'もう一回挑戦',
    btnSaveCard: '📸 結果カードを保存',
    btnCopyShare: '𝕏 テキストコピー',
    btnBackTitle: 'モード選択へ戻る',
    copiedToast: 'シェア文をコピーしました！',
    savedToast: '結果カードを保存しました！',
    modeNames: {
      standard: '基本の6ステップ',
      quick: 'コア集中練習',
      speed: '極速タイムアタック',
      dark: '半暗玄関モード',
    },

    // Step instructions
    steps: {
      1: {
        extract: '消火済みの暖炉からカートリッジタンクを取り出そう',
        unscrew: 'タンクを逆さに置いた！キャップを外してトレイに置こう',
      },
      2: {
        lift: 'サイフォンには高低差が必要！18Lポリタンクを台に載せよう',
        insertRigid: '手動ポンプの硬い管を18Lポリタンクに差し込もう',
        insertHose: 'じゃばらホースをカートリッジタンクの口に差し込もう',
      },
      3: '上の「空気抜きつまみ」を時計回りに締めよう',
      4: '赤いポンプをシュポシュポ（3〜5回）押して流れを作ろう',
      5: '8〜9分目（緑ゾーン）で上の「空気抜きつまみ」を緩めて止めよう！',
      6: {
        draining: 'ホース内の余油が落ちきるまで少し待とう…',
        pull: '余油OK！ホースをそっと引き抜こう',
        wipe: '給油口の残滴をティッシュでサッと拭こう',
        capPlace: 'トレイのキャップをタンクに戻して締めよう',
        capTighten: '「カチッ」と鳴るまでキャップを締め切ろう',
      },
    },

    // Document title
    docTitle: 'シュポシュポ給油トイ — 灯油手動ポンプ練習ゲーム',

    // Canvas labels
    canvas: {
      heater: '石油ファンヒーター',
      cooled: '消火・冷却済',
      location: '玄関',
      soundEffect: 'シュポッ!',
      targetRange: '8〜9分',
      tray: 'トレイ',
      cap: 'キャップ',
      pullTank: 'タップして取り出す',
      openCap: 'キャップを外す',
      boxStand: '高さ台（段ボール）',
      heightDiff: '高低差OK！',
      heightNeeded: '大桶を高く！',
      polyTank: '灯油 18L',
      rigidTube: '硬い管',
      flexHose: 'じゃばらホース',
      airKnob: '空気抜き',
      knobLoose: '緩み',
      knobTight: '締まり',
      pumpHere: 'シュポッ',
      siphonActive: 'サイフォン流入中！',
      drainingNow: '余油排出中…',
      drainDone: '抜いてOK!',
      fullRed: '満タン(溢れ)',
      zone89: '8〜9分目',
      tissue: 'ティッシュ',
      clickTight: 'カチッと締める',
      tapToPull: 'ホースを抜く',
      tapToWipe: '拭く',
    },

    // Dock Buttons
    dock: {
      pullTank: 'タンクを取り出す',
      unscrewCap: 'キャップを外してトレイへ',
      liftPoly: '18Lポリタンクを台へ載せる',
      insertRigid: '硬い管を大桶へ挿す',
      insertHose: 'ホースをタンクへ挿す',
      tightenKnob: '空気抜きつまみを締める',
      tightenKnobSub: '時計回り ↻',
      loosenKnob: '空気抜きつまみを緩める！',
      loosenKnobSub: '止流（反時計回り ↺）',
      squeezeBulb: 'シュポッ！と握る',
      squeezeBulbSub: '3〜5回でサイフォン開始',
      squeezingSub: '流入中…上のつまみで止流',
      pullHose: 'ホースを抜く',
      pullHoseWhileFlow: 'ホースを抜く（危険）',
      pullHoseFlowWarn: '流入中は抜けない！',
      pullHoseWait: '余油が抜けるまで待機…',
      pullHoseDanger: '今抜くと垂れる！',
      wipeRim: 'ティッシュで残滴を拭く',
      placeCap: 'キャップを載せる',
      tightenCap: 'キャップを締める（カチッ）',
      finishBtn: '給油完了！',
    },

    // Feedback Toasts
    toasts: {
      needUnscrew: '先にキャップを外してトレイに置こう！',
      needHeight: 'サイフォンには高低差が必要！先に18L大桶を台に載せよう',
      airLeak: 'プシュッ！空気抜きつまみが緩んでいます。先に時計回りに締めよう！',
      knobTightened: '空気抜きつまみを締めた！さあシュポシュポしよう',
      siphonStarted: 'トクトクトク…サイフォン成立！手を離しても流れます',
      knobLoosened: 'シューッ！空気が入って止流！余油が落ちるのを待とう',
      stoppedEarly: '少し早め！もう一度つまみを締めて追加給油もできるよ',
      yankWhileFlow: 'ホースを無理に抜くと灯油が飛び散る！必ず上の空気抜きつまみを緩めて止めよう！',
      yankEarlyDrip: 'ポタッ！焦りすぎ！ホース内の余油が落ちきってから抜こう',
      cleanPull: '0滴！きれいにホースを抜けた！',
      wipedClean: 'キュッ！箱口ピカピカ！',
      capForgot: 'キャップの締め忘れ！カチッと鳴るまで締めてから完了しよう',
      capClicked: 'カチッ！しっかり締まった！',
      lockedHint: '基本モードまたはコア練習を1回クリアすると解放されます！',
    },

    // Results
    results: {
      perfectSPlus: {
        rank: 'S+',
        title: '8分目でピタッと止めた！',
        sub: '0滴＆絶妙な止流タイミング。まさにシュポシュポ職人！',
      },
      perfectS: {
        rank: 'S',
        title: 'こぼさず完璧給油！',
        sub: '8〜9分目の理想ライン＆こぼれ0滴の美しい手順です。',
      },
      closeA: {
        rank: 'A',
        title: 'ギリギリ攻めの達人',
        sub: '9分目超えの攻めっぷり！次は8分目ど真ん中を狙おう。',
      },
      drippedB: {
        rank: 'B',
        title: '惜しい！あと一呼吸で完璧',
        sub: '液位は良いけれど滴がこぼれたよ。余油が落ちきるまで待とう。',
      },
      underB: {
        rank: 'B',
        title: '安全第一の控えめ給油',
        sub: 'こぼれゼロで安全！次は8〜9分目の緑ゾーンまで挑戦しよう。',
      },
      drippedUnderC: {
        rank: 'C',
        title: 'こぼれた上に少なめ',
        sub: '滴がこぼれて液位も低め。余油が落ちきるまで待ち、もう少し給油しよう。',
      },
      overflowFail: {
        rank: '×',
        title: 'あふれてしまった！',
        sub: 'もう少し早めに空気抜きを緩めよう（余油の分だけ少し増えるよ）。',
      },
      spillFail: {
        rank: '×',
        title: 'ホースから飛び散った！',
        sub: '流れている途中で抜くのはNG！必ず上の空気抜きつまみを緩めて止めよう。',
      },
    },
    shareTemplate: ({ title, level, time, drips, mode }) =>
      `【シュポシュポ給油トイ】${title}\nモード：${mode}\n停止液位：${level}% / タイム：${time}秒 / こぼれ：${drips}滴\n#シュポシュポ給油 #灯油ポンプ`,
  },

  zh: {
    seasonBadge: '冬季生活微仪式练习小玩具・免费',
    appTitle: '手动虹吸加油',
    appSubtitle: '用手动泵在八九分满处精准止流',
    heaterCooledBadge: '暖炉：已熄火冷却 ✓',
    modeStandard: '完整 6 步流程',
    modeStandardDesc: '取箱到拧盖全套',
    modeQuick: '核心手感速练',
    modeQuickDesc: '直达第3〜6步加油',
    modeSpeed: '极速补油挑战',
    modeSpeedDesc: '高流速竞速模式',
    modeSpeedLocked: '通关 1 次解锁',
    modeDark: '半暗玄关模式',
    modeDarkDesc: '听声辨位+微光手电',
    modeDarkLocked: '通关 1 次解锁',
    startGame: '开始加油练习',
    safetyDisclaimer:
      '※本工具仅为流程练习玩具。实际加油请务必遵守设备说明书及官方安全指引，并在完全熄火冷却后操作。',
    darkHint: '🔦 拖动屏幕照亮微光，仔细听液位上升的声音！',
    bestRecordPrefix: '最佳记录',
    unitSec: '秒',
    unitDrip: '滴',
    unitClears: '次通关',
    targetZoneLabel: '目标 8〜9分满',
    overflowLabel: '溢出',
    statLevel: '停流液位',
    statTime: '用时',
    statDrips: '滴漏',
    unlockMessage: '已解锁新模式「极速补油挑战」「半暗玄关模式」！',
    btnRetry: '再来一局',
    btnSaveCard: '📸 保存结果卡',
    btnCopyShare: '𝕏 复制战绩',
    btnBackTitle: '返回模式选择',
    copiedToast: '已复制分享文案！',
    savedToast: '已保存竖版结果卡！',
    modeNames: {
      standard: '完整 6 步流程',
      quick: '核心手感速练',
      speed: '极速补油挑战',
      dark: '半暗玄关模式',
    },
    steps: {
      1: {
        extract: '从已熄火冷却的暖炉右侧取出卡匣油箱',
        unscrew: '油箱已倒置放平！拧开油箱盖放到旁边托盘',
      },
      2: {
        lift: '虹吸需要高度差！把 18L 红色大桶搬到矮台纸箱上',
        insertRigid: '把手动泵的硬管插入 18L 红色大桶',
        insertHose: '把透明波纹软管插入卡匣油箱口',
      },
      3: '顺时针拧紧顶部的「放气阀旋钮」',
      4: '连续按压红色球囊 3〜5 次（シュポシュポ）形成虹吸',
      5: '液面进入 8〜9 分满绿区时，及时拧松顶部放气阀止流！',
      6: {
        draining: '等待软管里的余油排净再拔管…',
        pull: '余油已排净！轻轻拔出软管',
        wipe: '用纸巾擦掉油箱口的残滴',
        capPlace: '从托盘拿回油箱盖放上',
        capTighten: '顺时针拧紧油箱盖，直到听见「咔哒」声',
      },
    },
    // Document title
    docTitle: '手动虹吸加油トイ — 煤油手泵练习游戏',

    canvas: {
      heater: '煤油取暖器',
      cooled: '已熄火冷却',
      location: '玄关',
      soundEffect: '嘬嘬!',
      targetRange: '8〜9分满',
      tray: '托盘',
      cap: '油箱盖',
      pullTank: '点击取出油箱',
      openCap: '拧开油箱盖',
      boxStand: '矮台 / 纸箱',
      heightDiff: '高度差 OK！',
      heightNeeded: '大桶需高于油箱',
      polyTank: '煤油 18L',
      rigidTube: '硬管',
      flexHose: '软管',
      airKnob: '放气阀',
      knobLoose: '松开',
      knobTight: '拧紧',
      pumpHere: '捏泵!',
      siphonActive: '虹吸持续流入中！',
      drainingNow: '余油排空中…',
      drainDone: '可以拔管!',
      fullRed: '满箱(溢出)',
      zone89: '8〜9分满',
      tissue: '纸巾',
      clickTight: '咔哒拧紧',
      tapToPull: '拔出软管',
      tapToWipe: '擦拭',
    },
    dock: {
      pullTank: '取出卡匣油箱',
      unscrewCap: '拧开盖子放到托盘',
      liftPoly: '把 18L 大桶放到矮台上',
      insertRigid: '硬管插入大桶',
      insertHose: '软管插入油箱口',
      tightenKnob: '拧紧顶部放气阀',
      tightenKnobSub: '顺时针 ↻',
      loosenKnob: '拧松放气阀止流！',
      loosenKnobSub: '进气断流（逆时针 ↺）',
      squeezeBulb: '捏一下红色球囊',
      squeezeBulbSub: '连捏 3〜5 次起流',
      squeezingSub: '重力自流中…准备松阀止流',
      pullHose: '拔出软管',
      pullHoseWhileFlow: '拔出软管（危险）',
      pullHoseFlowWarn: '流动中不可拔！',
      pullHoseWait: '等待余油排净…',
      pullHoseDanger: '现在拔会滴油！',
      wipeRim: '用纸巾擦净箱口',
      placeCap: '放回油箱盖',
      tightenCap: '拧紧油箱盖（咔哒）',
      finishBtn: '完成加油！',
    },
    toasts: {
      needUnscrew: '请先拧开油箱盖并放到托盘里！',
      needHeight: '虹吸需要高度差！请先把 18L 大桶放到矮台上',
      airLeak: '噗噗漏气！顶部放气阀还没拧紧，先顺时针拧紧吧！',
      knobTightened: '放气阀已拧紧！现在连捏红色球囊起流吧',
      siphonStarted: '咕噜咕噜…虹吸成立！松手也会继续流入',
      knobLoosened: '嘶——空气进入，虹吸已中断！等余油排净再拔管',
      stoppedEarly: '停得有点早！可以重新拧紧气阀继续补一点哦',
      yankWhileFlow: '流动中硬拔软管会溅油！请务必拧松顶部放气阀止流！',
      yankEarlyDrip: '滴答！太急了！等管内余油排净再拔出软管',
      cleanPull: '0 滴漏！漂亮地拔出了软管！',
      wipedClean: '擦得干干净净！',
      capForgot: '盖子未拧紧！请拧到发出「咔哒」声再结束',
      capClicked: '咔哒！油箱盖已拧紧到位！',
      lockedHint: '通关 1 次「完整 6 步」或「核心速练」即可解锁！',
    },
    results: {
      perfectSPlus: {
        rank: 'S+',
        title: '8分满精准卡点止流！',
        sub: '0 滴漏 + 完美时机，堪称手动泵大师！',
      },
      perfectS: {
        rank: 'S',
        title: '一滴不漏・完美加油！',
        sub: '稳稳停在 8〜9 分满绿区，收尾干净利落。',
      },
      closeA: {
        rank: 'A',
        title: '惊险擦边大师',
        sub: '超过 9 分满差点溢出！下次再早半拍松阀。',
      },
      drippedB: {
        rank: 'B',
        title: '差一点就完美了！',
        sub: '液位很准但滴油了，下次等管内余油排净再拔管。',
      },
      underB: {
        rank: 'B',
        title: '安全第一・保守加油',
        sub: '零滴漏很稳健，下次大胆冲进 8〜9 分满绿区吧！',
      },
      drippedUnderC: {
        rank: 'C',
        title: '滴漏且未加满',
        sub: '有滴漏且液位偏低。等管内余油排净，下次加到 8〜9 分满。',
      },
      overflowFail: {
        rank: '×',
        title: '加满溢出来了！',
        sub: '请再早一点拧松顶部放气阀（管内余油还会流入一点）。',
      },
      spillFail: {
        rank: '×',
        title: '硬拔软管溅出煤油！',
        sub: '不能靠硬拔软管止流！必须先拧松顶部放气阀断流。',
      },
    },
    shareTemplate: ({ title, level, time, drips, mode }) =>
      `【手动虹吸加油トイ】${title}\n模式：${mode}\n停流液位：${level}% / 用时：${time}秒 / 滴漏：${drips}滴\n#シュポシュポ給油`,
  },

  en: {
    seasonBadge: 'Winter Ritual Practice Toy • Free',
    appTitle: 'Shupo-Shupo Refuel',
    appSubtitle: 'Stop the manual siphon cleanly at 80–90%',
    heaterCooledBadge: 'Heater: Off & Cooled ✓',
    modeStandard: 'Full 6-Step Ritual',
    modeStandardDesc: 'Remove tank to cap click',
    modeQuick: 'Core Siphon Drill',
    modeQuickDesc: 'Jump right to Steps 3–6',
    modeSpeed: 'Speed Refuel',
    modeSpeedDesc: 'Faster flow time-attack',
    modeSpeedLocked: 'Clear 1 run to unlock',
    modeDark: 'Dim Genkan Mode',
    modeDarkDesc: 'Pitch audio + flashlight',
    modeDarkLocked: 'Clear 1 run to unlock',
    startGame: 'Start Practice',
    safetyDisclaimer:
      '* This is a procedure-practice toy only. Always follow your heater manual and official guidelines, and refuel only after extinguishing and cooling.',
    darkHint: '🔦 Drag to shine your dim flashlight & listen to the rising pitch!',
    bestRecordPrefix: 'Best',
    unitSec: 's',
    unitDrip: ' drops',
    unitClears: 'clear',
    unitClearsPlural: 'clears',
    targetZoneLabel: 'Target 80–90%',
    overflowLabel: 'Overflow',
    statLevel: 'Final Level',
    statTime: 'Time',
    statDrips: 'Drips',
    unlockMessage: 'Unlocked "Speed Refuel" & "Dim Genkan Mode"!',
    btnRetry: 'Try Again',
    btnSaveCard: '📸 Save Result Card',
    btnCopyShare: '𝕏 Copy Share Text',
    btnBackTitle: 'Mode Select',
    copiedToast: 'Copied share text!',
    savedToast: 'Result card saved!',
    modeNames: {
      standard: 'Full 6-Step Ritual',
      quick: 'Core Siphon Drill',
      speed: 'Speed Refuel',
      dark: 'Dim Genkan Mode',
    },
    steps: {
      1: {
        extract: 'Pull the cartridge tank out of the cooled heater',
        unscrew: 'Tank flipped! Unscrew the cap and place it on the tray',
      },
      2: {
        lift: 'Siphons need gravity! Place the 18L red tank onto the box',
        insertRigid: 'Insert the rigid pump tube into the 18L red tank',
        insertHose: 'Insert the flexible hose into the cartridge tank opening',
      },
      3: 'Tighten the top white air-release knob clockwise',
      4: 'Squeeze the red pump bulb 3–5 times to start the siphon',
      5: 'Loosen the top air-release knob right in the green 80–90% zone!',
      6: {
        draining: 'Wait for residual fuel in the hose to drain cleanly…',
        pull: 'Drained! Gently pull out the flexible hose',
        wipe: 'Wipe the residual rim drop with a tissue',
        capPlace: 'Put the cap back from the tray',
        capTighten: 'Twist the cap tight until you hear a crisp CLICK',
      },
    },
    // Document title
    docTitle: 'Shupo-Shupo Refuel Toy — Kerosene Siphon Practice Game',

    canvas: {
      heater: 'Kerosene Heater',
      cooled: 'Off & Cooled',
      location: 'Genkan',
      soundEffect: 'Shupo!',
      targetRange: '80–90%',
      tray: 'Tray',
      cap: 'Cap',
      pullTank: 'Tap to pull tank',
      openCap: 'Unscrew cap',
      boxStand: 'Low Stand / Box',
      heightDiff: 'Height OK!',
      heightNeeded: 'Elevate 18L Tank!',
      polyTank: '18L Tank',
      rigidTube: 'Rigid Tube',
      flexHose: 'Flex Hose',
      airKnob: 'Air Knob',
      knobLoose: 'Open',
      knobTight: 'Closed',
      pumpHere: 'Squeeze!',
      siphonActive: 'Siphon Flowing!',
      drainingNow: 'Draining…',
      drainDone: 'Safe to pull!',
      fullRed: 'FULL (Spill)',
      zone89: '80–90%',
      tissue: 'Tissue',
      clickTight: 'Click Tight',
      tapToPull: 'Pull Hose',
      tapToWipe: 'Wipe',
    },
    dock: {
      pullTank: 'Pull Out Cartridge Tank',
      unscrewCap: 'Unscrew Cap to Tray',
      liftPoly: 'Place 18L Tank on Box',
      insertRigid: 'Insert Rigid Tube (18L)',
      insertHose: 'Insert Flex Hose (Tank)',
      tightenKnob: 'Tighten Air-Release Knob',
      tightenKnobSub: 'Clockwise ↻',
      loosenKnob: 'Loosen Air Knob to STOP!',
      loosenKnobSub: 'Break Siphon (CCW ↺)',
      squeezeBulb: 'Squeeze Red Bulb',
      squeezeBulbSub: '3–5 pumps to start flow',
      squeezingSub: 'Flowing… Loosen knob to stop',
      pullHose: 'Pull Out Hose',
      pullHoseWhileFlow: 'Pull Hose (Danger!)',
      pullHoseFlowWarn: 'Can\'t pull while flowing!',
      pullHoseWait: 'Wait for hose to drain…',
      pullHoseDanger: 'Still draining — will drip!',
      wipeRim: 'Wipe Rim with Tissue',
      placeCap: 'Place Cap Back',
      tightenCap: 'Tighten Cap (Click!)',
      finishBtn: 'Finish Refuel!',
    },
    toasts: {
      needUnscrew: 'Unscrew the cap and place it on the tray first!',
      needHeight: 'Elevate the 18L tank onto the box first for gravity siphon!',
      airLeak: 'Pffft! Air-release knob is loose — tighten it clockwise first!',
      knobTightened: 'Air knob tight! Now squeeze the red bulb 3–5 times',
      siphonStarted: 'Glug glug… Siphon locked! Gravity keeps it flowing',
      knobLoosened: 'Hiss—! Air broke the siphon! Wait for the hose to drain',
      stoppedEarly: 'Stopped a bit early! You can re-tighten the knob to top up',
      yankWhileFlow: 'Never pull the hose while flowing! Loosen the top air knob to stop!',
      yankEarlyDrip: 'Drip! Too fast — wait until the residual fuel finishes draining',
      cleanPull: 'Zero drips! Clean extraction!',
      wipedClean: 'Spotless rim!',
      capForgot: 'Cap not tightened! Twist until it CLICKS before finishing',
      capClicked: 'CLICK! Cap securely fastened!',
      lockedHint: 'Clear Standard or Quick mode once to unlock!',
    },
    results: {
      perfectSPlus: {
        rank: 'S+',
        title: 'Pinpoint 85% Stop!',
        sub: 'Zero drips & master-class siphon timing.',
      },
      perfectS: {
        rank: 'S',
        title: 'Spotless Perfect Refuel!',
        sub: 'Landed right inside 80–90% with 0 drips.',
      },
      closeA: {
        rank: 'A',
        title: 'Living on the Edge!',
        sub: 'Over 90% without spilling — cut it slightly earlier next time.',
      },
      drippedB: {
        rank: 'B',
        title: 'Almost Perfect!',
        sub: 'Nice level, but let the hose drain before pulling next time.',
      },
      underB: {
        rank: 'B',
        title: 'Safe & Cautious Fill',
        sub: 'Zero drips! Aim higher into the green 80–90% zone next run.',
      },
      drippedUnderC: {
        rank: 'C',
        title: 'Spilled & Underfilled',
        sub: 'Dripped oil and stopped too early. Wait for hose to drain, fill to 80–90% next time.',
      },
      overflowFail: {
        rank: '×',
        title: 'Overflowed!',
        sub: 'Loosen the air-release knob slightly earlier to account for hose drainage.',
      },
      spillFail: {
        rank: '×',
        title: 'Pulled Hose Mid-Flow!',
        sub: 'Always loosen the top air knob to break the siphon before pulling.',
      },
    },
    shareTemplate: ({ title, level, time, drips, mode }) =>
      `[Shupo-Shupo Refuel Toy] ${title}\nMode: ${mode}\nLevel: ${level}% | Time: ${time}s | Drips: ${drips}\n#ShupoShupo`,
  },
};

export function createI18n(defaultLang = 'ja') {
  // Load saved language preference from localStorage, fallback to default 'ja'
  let savedLang = null;
  try {
    savedLang = localStorage.getItem('shuposhupo_lang');
  } catch (_) {}
  
  let current = (savedLang && DICT[savedLang]) ? savedLang : defaultLang;
  const listeners = new Set();

  function getLang() {
    return current;
  }

  function setLang(lang) {
    if (!DICT[lang]) return;
    current = lang;
    
    // Save language preference to localStorage
    try {
      localStorage.setItem('shuposhupo_lang', lang);
    } catch (_) {}
    
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    document.title = t('docTitle');
    applyDom();
    listeners.forEach((fn) => fn(current));
  }

  function t(path) {
    const parts = path.split('.');
    let node = DICT[current];
    for (const p of parts) {
      if (node == null) return path;
      node = node[p];
    }
    return node ?? path;
  }

  function applyDom() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (typeof val === 'string') el.textContent = val;
    });
    // Update SVG hero illustration text
    const heroSound = document.getElementById('hero-sound-effect');
    const heroRange = document.getElementById('hero-target-range');
    if (heroSound) heroSound.textContent = t('canvas.soundEffect');
    if (heroRange) heroRange.textContent = t('canvas.targetRange');
  }

  function onChange(fn) {
    listeners.add(fn);
  }

  return { getLang, setLang, t, applyDom, onChange };
}
