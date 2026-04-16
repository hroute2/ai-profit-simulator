export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs'
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A'

export interface Card {
  suit: Suit
  rank: Rank
}

export type HandRank =
  | 'royal-flush'
  | 'straight-flush'
  | 'four-of-a-kind'
  | 'full-house'
  | 'flush'
  | 'straight'
  | 'three-of-a-kind'
  | 'two-pair'
  | 'one-pair'
  | 'high-card'

export interface HandRankInfo {
  rank: HandRank
  name: string
  nameEn: string
  description: string
  strength: number // 1 (weakest) - 10 (strongest)
  example: Card[]
}

export type Position = 'UTG' | 'MP' | 'CO' | 'BTN' | 'SB' | 'BB'

export type PreflopAction = 'fold' | 'call' | 'raise'

export interface PreflopHand {
  card1Rank: Rank
  card2Rank: Rank
  suited: boolean
}

export interface PreflopQuestion {
  hand: PreflopHand
  position: Position
  correctAction: PreflopAction
}

export interface QuizResult {
  total: number
  correct: number
  streak: number
  bestStreak: number
}

export interface HandComparisonQuestion {
  communityCards: Card[]
  hand1: [Card, Card]
  hand2: [Card, Card]
  winner: 1 | 2 | 0 // 0 = tie
  hand1Rank: HandRankInfo
  hand2Rank: HandRankInfo
}

export interface PotOddsQuestion {
  potSize: number
  betSize: number
  correctPotOdds: number // percentage
  outs: number
  correctEquity: number // percentage (approximate with rule of 2/4)
  street: 'flop' | 'turn'
  shouldCall: boolean
  holeCards: [Card, Card]
  communityCards: Card[]
  drawType: string
}

