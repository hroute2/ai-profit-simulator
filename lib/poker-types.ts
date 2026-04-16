export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs'
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'T' | 'J' | 'Q' | 'K' | 'A'

export interface Card {
  suit: Suit
  rank: Rank
}

export type Position = 'UTG' | 'MP' | 'CO' | 'BTN' | 'SB' | 'BB'

// Range vs Range
export interface RangeAdvantage {
  nutAdvantage: Position   // ナッツ優位
  rangeAdvantage: Position // レンジ優位
  nutReason: string
  rangeReason: string
  boardTexture: BoardTexture
}

export interface BoardTexture {
  type: 'dry' | 'wet' | 'semi-wet'
  label: string
  connectivity: number   // 0-1 ストレート系の接続性
  flushDraw: boolean
  paired: boolean
  highCard: Rank
  description: string
}

// 中間ハンド
export type HandCategory =
  | 'top-pair-weak-kicker'
  | 'second-pair'
  | 'third-pair'
  | 'marginal-flush-draw'
  | 'weak-top-pair'
  | 'middle-pair-good-kicker'
  | 'gutshot-overcards'
  | 'bottom-two-pair'

export interface MediumHandQuestion {
  holeCards: [Card, Card]
  board: Card[]
  position: Position
  opponentPosition: Position
  action: string          // 相手のアクション（例：「BBがチェック」）
  street: 'flop' | 'turn' | 'river'
  potSize: number
  betSize: number | null
  handCategory: HandCategory
  correctClassification: string
  correctStrength: 'strong' | 'weak'
  correctStructure: 'bluff-heavy' | 'bluff-light'
  correctAction: 'bet' | 'check' | 'call' | 'fold' | 'raise'
  explanation: string
}

// 構造モード
export interface StructureQuestion {
  board: Card[]
  street: 'flop' | 'turn' | 'river'
  scenario: string        // アクション説明
  aggressorPosition: Position
  defenderPosition: Position
  correctBluffFrequency: 'high' | 'low'
  correctAction: 'call' | 'fold'
  bluffReason: string
  actionReason: string
}

// 二択トレーナー
export interface BinaryQuestion {
  holeCards: [Card, Card]
  board: Card[]
  position: Position
  opponentPosition: Position
  street: 'flop' | 'turn' | 'river'
  potSize: number
  scenario: string
  correctAction: 'fold' | 'aggressive'
  reason: string
}

// セッション追跡
export interface SessionAction {
  timestamp: number
  mode: string
  action: string
  correct: boolean
  category?: string
}

export interface MentalState {
  status: 'good' | 'tired' | 'scared' | 'tilted'
  label: string
  description: string
  callRate: number
  foldRate: number
  aggressiveRate: number
  recentAccuracy: number
}

// 思考精度
export interface ThinkingScore {
  classification: number   // 分類の正確さ 0-100
  structure: number        // 構造理解 0-100
  overall: number          // 総合 0-100
  trend: 'improving' | 'stable' | 'declining'
}

export interface QuizResult {
  total: number
  correct: number
  streak: number
  bestStreak: number
}
