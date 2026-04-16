import type { SessionAction, MentalState, ThinkingScore } from './poker-types'

const SESSION_KEY = 'poker-trainer-session'

export function getSessionActions(): SessionAction[] {
  if (typeof window === 'undefined') return []
  try {
    const data = localStorage.getItem(SESSION_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function addSessionAction(action: SessionAction): void {
  if (typeof window === 'undefined') return
  const actions = getSessionActions()
  actions.push(action)
  // 最新200件のみ保持
  const trimmed = actions.slice(-200)
  localStorage.setItem(SESSION_KEY, JSON.stringify(trimmed))
}

export function clearSession(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(SESSION_KEY)
}

// メンタル状態推定
export function estimateMentalState(): MentalState {
  const actions = getSessionActions()
  const recent = actions.slice(-20) // 直近20アクション

  if (recent.length < 5) {
    return {
      status: 'good',
      label: '良好',
      description: 'まだデータが少ないです。練習を続けましょう。',
      callRate: 0,
      foldRate: 0,
      aggressiveRate: 0,
      recentAccuracy: 0,
    }
  }

  const calls = recent.filter(a => a.action === 'call' || a.action === 'check').length
  const folds = recent.filter(a => a.action === 'fold').length
  const aggressive = recent.filter(a => a.action === 'aggressive' || a.action === 'bet' || a.action === 'raise').length
  const correct = recent.filter(a => a.correct).length

  const callRate = calls / recent.length
  const foldRate = folds / recent.length
  const aggressiveRate = aggressive / recent.length
  const recentAccuracy = correct / recent.length

  let status: MentalState['status'] = 'good'
  let label = '良好'
  let description = '安定した判断ができています。この調子を維持しましょう。'

  if (callRate > 0.6) {
    status = 'tired'
    label = '疲労傾向'
    description = 'コールが増えています。判断が受け身になっている可能性。休憩を検討してください。'
  } else if (foldRate > 0.7) {
    status = 'scared'
    label = 'ビビり傾向'
    description = 'フォールドが多すぎます。必要以上に降りていませんか？エクイティを捨てている可能性。'
  } else if (aggressiveRate > 0.7 && recentAccuracy < 0.4) {
    status = 'tilted'
    label: 'ティルト警告'
    description = '不正解が多いのにアグレッシブ。無駄なブラフ・レイズが増えている可能性。一度立ち止まって。'
  } else if (recentAccuracy < 0.35) {
    status = 'tired'
    label = '集中力低下'
    description = '正答率が下がっています。疲れていませんか？休憩を取りましょう。'
  }

  return {
    status,
    label,
    description,
    callRate: Math.round(callRate * 100),
    foldRate: Math.round(foldRate * 100),
    aggressiveRate: Math.round(aggressiveRate * 100),
    recentAccuracy: Math.round(recentAccuracy * 100),
  }
}

// 思考精度スコア
export function calculateThinkingScore(): ThinkingScore {
  const actions = getSessionActions()

  if (actions.length < 5) {
    return { classification: 0, structure: 0, overall: 0, trend: 'stable' }
  }

  // 分類系の問題（中間ハンド、構造モード）
  const classificationActions = actions.filter(a =>
    a.mode === 'medium-hand' || a.mode === 'structure'
  )
  const classificationCorrect = classificationActions.filter(a => a.correct).length
  const classification = classificationActions.length > 0
    ? Math.round((classificationCorrect / classificationActions.length) * 100)
    : 0

  // 構造理解（構造モード、レンジ系）
  const structureActions = actions.filter(a =>
    a.mode === 'structure' || a.mode === 'binary'
  )
  const structureCorrect = structureActions.filter(a => a.correct).length
  const structure = structureActions.length > 0
    ? Math.round((structureCorrect / structureActions.length) * 100)
    : 0

  const overall = Math.round((classification + structure) / 2)

  // トレンド判定
  const recent10 = actions.slice(-10)
  const older10 = actions.slice(-20, -10)

  if (older10.length < 5) return { classification, structure, overall, trend: 'stable' }

  const recentAcc = recent10.filter(a => a.correct).length / recent10.length
  const olderAcc = older10.filter(a => a.correct).length / older10.length

  let trend: ThinkingScore['trend'] = 'stable'
  if (recentAcc - olderAcc > 0.1) trend = 'improving'
  else if (olderAcc - recentAcc > 0.1) trend = 'declining'

  return { classification, structure, overall, trend }
}
