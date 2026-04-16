import type { Card, Suit, Rank, HandRank, HandRankInfo, Position, PreflopAction, PreflopHand, PreflopQuestion, HandComparisonQuestion, PotOddsQuestion } from './poker-types'

// ---- Constants ----

export const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
export const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
export const RANK_VALUES: Record<Rank, number> = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
  'J': 11, 'Q': 12, 'K': 13, 'A': 14,
}

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣',
}

export const SUIT_COLORS: Record<Suit, string> = {
  spades: 'text-foreground',
  hearts: 'text-red-500',
  diamonds: 'text-blue-500',
  clubs: 'text-green-500',
}

export const POSITIONS: Position[] = ['UTG', 'MP', 'CO', 'BTN', 'SB', 'BB']

export const POSITION_NAMES: Record<Position, string> = {
  UTG: 'アンダー・ザ・ガン',
  MP: 'ミドルポジション',
  CO: 'カットオフ',
  BTN: 'ボタン',
  SB: 'スモールブラインド',
  BB: 'ビッグブラインド',
}

// ---- Hand Rankings Reference ----

export const HAND_RANKINGS: HandRankInfo[] = [
  {
    rank: 'royal-flush',
    name: 'ロイヤルフラッシュ',
    nameEn: 'Royal Flush',
    description: '同じスートのA-K-Q-J-10',
    strength: 10,
    example: [
      { suit: 'spades', rank: 'A' },
      { suit: 'spades', rank: 'K' },
      { suit: 'spades', rank: 'Q' },
      { suit: 'spades', rank: 'J' },
      { suit: 'spades', rank: '10' },
    ],
  },
  {
    rank: 'straight-flush',
    name: 'ストレートフラッシュ',
    nameEn: 'Straight Flush',
    description: '同じスートの5枚連続',
    strength: 9,
    example: [
      { suit: 'hearts', rank: '9' },
      { suit: 'hearts', rank: '8' },
      { suit: 'hearts', rank: '7' },
      { suit: 'hearts', rank: '6' },
      { suit: 'hearts', rank: '5' },
    ],
  },
  {
    rank: 'four-of-a-kind',
    name: 'フォーカード',
    nameEn: 'Four of a Kind',
    description: '同じランク4枚',
    strength: 8,
    example: [
      { suit: 'spades', rank: 'K' },
      { suit: 'hearts', rank: 'K' },
      { suit: 'diamonds', rank: 'K' },
      { suit: 'clubs', rank: 'K' },
      { suit: 'spades', rank: '7' },
    ],
  },
  {
    rank: 'full-house',
    name: 'フルハウス',
    nameEn: 'Full House',
    description: '3枚+2枚の同ランク',
    strength: 7,
    example: [
      { suit: 'spades', rank: 'Q' },
      { suit: 'hearts', rank: 'Q' },
      { suit: 'diamonds', rank: 'Q' },
      { suit: 'clubs', rank: '9' },
      { suit: 'spades', rank: '9' },
    ],
  },
  {
    rank: 'flush',
    name: 'フラッシュ',
    nameEn: 'Flush',
    description: '同じスート5枚',
    strength: 6,
    example: [
      { suit: 'diamonds', rank: 'A' },
      { suit: 'diamonds', rank: 'J' },
      { suit: 'diamonds', rank: '8' },
      { suit: 'diamonds', rank: '5' },
      { suit: 'diamonds', rank: '3' },
    ],
  },
  {
    rank: 'straight',
    name: 'ストレート',
    nameEn: 'Straight',
    description: '5枚連続（スート不問）',
    strength: 5,
    example: [
      { suit: 'spades', rank: '10' },
      { suit: 'hearts', rank: '9' },
      { suit: 'diamonds', rank: '8' },
      { suit: 'clubs', rank: '7' },
      { suit: 'spades', rank: '6' },
    ],
  },
  {
    rank: 'three-of-a-kind',
    name: 'スリーカード',
    nameEn: 'Three of a Kind',
    description: '同じランク3枚',
    strength: 4,
    example: [
      { suit: 'spades', rank: 'J' },
      { suit: 'hearts', rank: 'J' },
      { suit: 'diamonds', rank: 'J' },
      { suit: 'clubs', rank: '8' },
      { suit: 'spades', rank: '3' },
    ],
  },
  {
    rank: 'two-pair',
    name: 'ツーペア',
    nameEn: 'Two Pair',
    description: '2つのペア',
    strength: 3,
    example: [
      { suit: 'spades', rank: 'A' },
      { suit: 'hearts', rank: 'A' },
      { suit: 'diamonds', rank: '8' },
      { suit: 'clubs', rank: '8' },
      { suit: 'spades', rank: '4' },
    ],
  },
  {
    rank: 'one-pair',
    name: 'ワンペア',
    nameEn: 'One Pair',
    description: '同じランク2枚',
    strength: 2,
    example: [
      { suit: 'spades', rank: '10' },
      { suit: 'hearts', rank: '10' },
      { suit: 'diamonds', rank: 'K' },
      { suit: 'clubs', rank: '6' },
      { suit: 'spades', rank: '2' },
    ],
  },
  {
    rank: 'high-card',
    name: 'ハイカード',
    nameEn: 'High Card',
    description: '役なし（最も高いカード）',
    strength: 1,
    example: [
      { suit: 'spades', rank: 'A' },
      { suit: 'hearts', rank: 'J' },
      { suit: 'diamonds', rank: '8' },
      { suit: 'clubs', rank: '5' },
      { suit: 'spades', rank: '2' },
    ],
  },
]

// ---- Deck ----

export function createDeck(): Card[] {
  const deck: Card[] = []
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank })
    }
  }
  return deck
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function drawCards(deck: Card[], count: number): { drawn: Card[]; remaining: Card[] } {
  return {
    drawn: deck.slice(0, count),
    remaining: deck.slice(count),
  }
}

// ---- Hand Evaluation ----

function getRankCounts(cards: Card[]): Map<number, number> {
  const counts = new Map<number, number>()
  for (const card of cards) {
    const v = RANK_VALUES[card.rank]
    counts.set(v, (counts.get(v) || 0) + 1)
  }
  return counts
}

function isFlush(cards: Card[]): boolean {
  return cards.every((c) => c.suit === cards[0].suit)
}

function getStraightHighCard(cards: Card[]): number | null {
  const values = [...new Set(cards.map((c) => RANK_VALUES[c.rank]))].sort((a, b) => b - a)
  if (values.length < 5) return null

  // Check normal straight
  for (let i = 0; i <= values.length - 5; i++) {
    if (values[i] - values[i + 4] === 4) {
      const slice = values.slice(i, i + 5)
      const isConsecutive = slice.every((v, idx) => idx === 0 || slice[idx - 1] - v === 1)
      if (isConsecutive) return values[i]
    }
  }

  // Check A-2-3-4-5 (wheel)
  if (values.includes(14) && values.includes(2) && values.includes(3) && values.includes(4) && values.includes(5)) {
    return 5
  }

  return null
}

export interface EvaluatedHand {
  handRank: HandRank
  rankValue: number // for comparison (10 = royal flush, 1 = high card)
  kickers: number[] // for tiebreaking
}

export function evaluateFiveCards(cards: Card[]): EvaluatedHand {
  const flush = isFlush(cards)
  const straightHigh = getStraightHighCard(cards)
  const counts = getRankCounts(cards)
  const groups = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])

  if (flush && straightHigh === 14) {
    return { handRank: 'royal-flush', rankValue: 10, kickers: [14] }
  }
  if (flush && straightHigh !== null) {
    return { handRank: 'straight-flush', rankValue: 9, kickers: [straightHigh] }
  }
  if (groups[0][1] === 4) {
    return { handRank: 'four-of-a-kind', rankValue: 8, kickers: [groups[0][0], groups[1][0]] }
  }
  if (groups[0][1] === 3 && groups[1][1] === 2) {
    return { handRank: 'full-house', rankValue: 7, kickers: [groups[0][0], groups[1][0]] }
  }
  if (flush) {
    const kickers = [...counts.keys()].sort((a, b) => b - a)
    return { handRank: 'flush', rankValue: 6, kickers }
  }
  if (straightHigh !== null) {
    return { handRank: 'straight', rankValue: 5, kickers: [straightHigh] }
  }
  if (groups[0][1] === 3) {
    const rest = groups.filter((g) => g[1] !== 3).map((g) => g[0]).sort((a, b) => b - a)
    return { handRank: 'three-of-a-kind', rankValue: 4, kickers: [groups[0][0], ...rest] }
  }
  if (groups[0][1] === 2 && groups[1][1] === 2) {
    const pairs = groups.filter((g) => g[1] === 2).map((g) => g[0]).sort((a, b) => b - a)
    const rest = groups.filter((g) => g[1] === 1).map((g) => g[0]).sort((a, b) => b - a)
    return { handRank: 'two-pair', rankValue: 3, kickers: [...pairs, ...rest] }
  }
  if (groups[0][1] === 2) {
    const rest = groups.filter((g) => g[1] === 1).map((g) => g[0]).sort((a, b) => b - a)
    return { handRank: 'one-pair', rankValue: 2, kickers: [groups[0][0], ...rest] }
  }

  const kickers = [...counts.keys()].sort((a, b) => b - a)
  return { handRank: 'high-card', rankValue: 1, kickers }
}

function combinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]]
  if (arr.length < k) return []
  const [first, ...rest] = arr
  const withFirst = combinations(rest, k - 1).map((c) => [first, ...c])
  const withoutFirst = combinations(rest, k)
  return [...withFirst, ...withoutFirst]
}

export function evaluateBestHand(holeCards: [Card, Card], communityCards: Card[]): EvaluatedHand {
  const allCards = [...holeCards, ...communityCards]
  const combos = combinations(allCards, 5)

  let best: EvaluatedHand | null = null
  for (const combo of combos) {
    const evaluated = evaluateFiveCards(combo)
    if (!best || compareHands(evaluated, best) > 0) {
      best = evaluated
    }
  }
  return best!
}

export function compareHands(a: EvaluatedHand, b: EvaluatedHand): number {
  if (a.rankValue !== b.rankValue) return a.rankValue - b.rankValue
  for (let i = 0; i < Math.max(a.kickers.length, b.kickers.length); i++) {
    const ak = a.kickers[i] ?? 0
    const bk = b.kickers[i] ?? 0
    if (ak !== bk) return ak - bk
  }
  return 0
}

// ---- Preflop Chart (simplified) ----
// Action recommendations based on common preflop charts
// R = Raise, C = Call, F = Fold

type PreflopChart = Record<string, Record<Position, PreflopAction>>

function handKey(hand: PreflopHand): string {
  const r1 = RANK_VALUES[hand.card1Rank]
  const r2 = RANK_VALUES[hand.card2Rank]
  const high = Math.max(r1, r2)
  const low = Math.min(r1, r2)
  const suffix = high === low ? '' : hand.suited ? 's' : 'o'
  const highRank = RANKS[high - 2]
  const lowRank = RANKS[low - 2]
  return `${highRank}${lowRank}${suffix}`
}

// Simplified preflop strategy (common TAG style)
const PREMIUM_HANDS = ['AA', 'KK', 'QQ', 'JJ', 'AKs']
const STRONG_HANDS = ['AKo', 'AQs', 'AQo', 'AJs', '1010', 'KQs']
const MEDIUM_HANDS = ['AJo', 'A10s', 'KJs', 'KQo', '99', '88', 'QJs', 'J10s']
const SPECULATIVE_HANDS = ['A10o', 'A9s', 'K10s', 'Q10s', 'J10o', '77', '66', '55', 'KJo', '98s', '87s', '76s', 'A8s', 'A7s', 'A6s', 'A5s']

function getDefaultAction(hand: PreflopHand, position: Position): PreflopAction {
  const key = handKey(hand)

  if (PREMIUM_HANDS.includes(key)) return 'raise'

  if (STRONG_HANDS.includes(key)) {
    return 'raise'
  }

  if (MEDIUM_HANDS.includes(key)) {
    if (position === 'UTG') return 'fold'
    return 'raise'
  }

  if (SPECULATIVE_HANDS.includes(key)) {
    if (position === 'UTG' || position === 'MP') return 'fold'
    if (position === 'CO' || position === 'BTN') return 'raise'
    return 'call'
  }

  // Pocket pairs 44-22
  if (hand.card1Rank === hand.card2Rank) {
    const v = RANK_VALUES[hand.card1Rank]
    if (v >= 2 && v <= 4) {
      if (position === 'BTN' || position === 'CO') return 'call'
      return 'fold'
    }
  }

  return 'fold'
}

// ---- Preflop Question Generator ----

export function generatePreflopQuestion(): PreflopQuestion {
  const position = POSITIONS[Math.floor(Math.random() * POSITIONS.length)]

  // Bias toward interesting hands (not all trash)
  const allInteresting = [...PREMIUM_HANDS, ...STRONG_HANDS, ...MEDIUM_HANDS, ...SPECULATIVE_HANDS]
  const useInteresting = Math.random() < 0.7

  let hand: PreflopHand

  if (useInteresting) {
    const key = allInteresting[Math.floor(Math.random() * allInteresting.length)]
    hand = parseHandKey(key)
  } else {
    // Random hand
    const deck = shuffleDeck(createDeck())
    hand = {
      card1Rank: deck[0].rank,
      card2Rank: deck[1].rank,
      suited: Math.random() < 0.24, // ~24% chance suited
    }
  }

  const correctAction = getDefaultAction(hand, position)

  return { hand, position, correctAction }
}

function parseHandKey(key: string): PreflopHand {
  const suited = key.endsWith('s')
  const offsuit = key.endsWith('o')
  const base = (suited || offsuit) ? key.slice(0, -1) : key

  let rank1: Rank
  let rank2: Rank

  if (base.length === 4) {
    // e.g., "1010"
    rank1 = '10'
    rank2 = '10'
  } else if (base.startsWith('10')) {
    rank1 = '10'
    rank2 = base.slice(2) as Rank
  } else if (base.endsWith('10')) {
    rank1 = base.slice(0, -2) as Rank
    rank2 = '10'
  } else {
    rank1 = base[0] as Rank
    rank2 = base[1] as Rank
  }

  return {
    card1Rank: rank1,
    card2Rank: rank2,
    suited: suited || (!offsuit && rank1 === rank2),
  }
}

// ---- Hand Comparison Quiz Generator ----

export function generateHandComparison(): HandComparisonQuestion {
  const deck = shuffleDeck(createDeck())
  const community = deck.slice(0, 5) as Card[]
  const hand1: [Card, Card] = [deck[5], deck[6]]
  const hand2: [Card, Card] = [deck[7], deck[8]]

  const eval1 = evaluateBestHand(hand1, community)
  const eval2 = evaluateBestHand(hand2, community)

  const cmp = compareHands(eval1, eval2)
  const winner: 0 | 1 | 2 = cmp > 0 ? 1 : cmp < 0 ? 2 : 0

  const hand1Info = HAND_RANKINGS.find((h) => h.rank === eval1.handRank)!
  const hand2Info = HAND_RANKINGS.find((h) => h.rank === eval2.handRank)!

  return {
    communityCards: community,
    hand1,
    hand2,
    winner,
    hand1Rank: hand1Info,
    hand2Rank: hand2Info,
  }
}

// ---- Pot Odds Question Generator ----

interface DrawScenario {
  drawType: string
  outs: number
  setupFn: (deck: Card[]) => { holeCards: [Card, Card]; communityCards: Card[]; remaining: Card[] }
}

const DRAW_SCENARIOS: DrawScenario[] = [
  {
    drawType: 'フラッシュドロー',
    outs: 9,
    setupFn: (deck) => {
      // Give 4 of same suit with 1 off-suit on flop
      const suit: Suit = SUITS[Math.floor(Math.random() * 4)]
      const otherSuit = SUITS.find(s => s !== suit)!
      const suitCards = deck.filter(c => c.suit === suit)
      const otherCards = deck.filter(c => c.suit !== suit)
      return {
        holeCards: [suitCards[0], suitCards[1]],
        communityCards: [suitCards[2], suitCards[3], otherCards[0]],
        remaining: deck.filter(c => ![suitCards[0], suitCards[1], suitCards[2], suitCards[3], otherCards[0]].includes(c)),
      }
    },
  },
  {
    drawType: 'オープンエンドストレートドロー',
    outs: 8,
    setupFn: (deck) => {
      // 4 consecutive cards needing either end
      const startVal = 4 + Math.floor(Math.random() * 6) // 4-9 to avoid edge cases
      const ranks = RANKS.slice(startVal - 2, startVal + 2) // 4 consecutive
      const cards: Card[] = []
      const used = new Set<string>()
      for (const rank of ranks) {
        const c = deck.find(c => c.rank === rank && !used.has(`${c.rank}${c.suit}`))!
        cards.push(c)
        used.add(`${c.rank}${c.suit}`)
      }
      const other = deck.find(c => !used.has(`${c.rank}${c.suit}`) && !ranks.includes(c.rank))!
      return {
        holeCards: [cards[0], cards[1]],
        communityCards: [cards[2], cards[3], other],
        remaining: deck.filter(c => !cards.includes(c) && c !== other),
      }
    },
  },
  {
    drawType: 'ガットショットストレートドロー',
    outs: 4,
    setupFn: (deck) => {
      // 4 cards with a gap in the middle
      const startVal = 3 + Math.floor(Math.random() * 6)
      const targetRanks = [RANKS[startVal - 2], RANKS[startVal - 1], RANKS[startVal + 1], RANKS[startVal + 2]]
      const cards: Card[] = []
      const used = new Set<string>()
      for (const rank of targetRanks) {
        const c = deck.find(c => c.rank === rank && !used.has(`${c.rank}${c.suit}`))!
        cards.push(c)
        used.add(`${c.rank}${c.suit}`)
      }
      const other = deck.find(c => !used.has(`${c.rank}${c.suit}`) && !targetRanks.includes(c.rank))!
      return {
        holeCards: [cards[0], cards[1]],
        communityCards: [cards[2], cards[3], other],
        remaining: deck.filter(c => !cards.includes(c) && c !== other),
      }
    },
  },
  {
    drawType: 'ツーオーバーカード',
    outs: 6,
    setupFn: (deck) => {
      // Two overcards to the board
      const highCards = deck.filter(c => RANK_VALUES[c.rank] >= 12) // Q, K, A
      const lowCards = deck.filter(c => RANK_VALUES[c.rank] <= 10)
      return {
        holeCards: [highCards[0], highCards[1]],
        communityCards: [lowCards[0], lowCards[1], lowCards[2]],
        remaining: deck.filter(c => c !== highCards[0] && c !== highCards[1] && c !== lowCards[0] && c !== lowCards[1] && c !== lowCards[2]),
      }
    },
  },
]

export function generatePotOddsQuestion(): PotOddsQuestion {
  const deck = shuffleDeck(createDeck())
  const scenario = DRAW_SCENARIOS[Math.floor(Math.random() * DRAW_SCENARIOS.length)]
  const { holeCards, communityCards } = scenario.setupFn(deck)

  const street: 'flop' | 'turn' = Math.random() < 0.5 ? 'flop' : 'turn'
  const outs = scenario.outs

  // Rule of 2 and 4
  const equity = street === 'flop' ? outs * 4 : outs * 2

  // Generate realistic pot/bet sizes
  const potSize = (Math.floor(Math.random() * 10) + 3) * 100 // 300-1200
  const betMultipliers = [0.33, 0.5, 0.66, 0.75, 1.0]
  const betSize = Math.round(potSize * betMultipliers[Math.floor(Math.random() * betMultipliers.length)] / 50) * 50

  // Pot odds = betSize / (potSize + betSize + betSize) ... simplified: betSize / (potSize + betSize)
  const potOdds = Math.round((betSize / (potSize + betSize)) * 100)
  const shouldCall = equity > potOdds

  let finalCommunity = communityCards
  if (street === 'turn' && communityCards.length === 3) {
    // Add a turn card that doesn't complete the draw
    const turnCard = deck.find(c =>
      !holeCards.includes(c) && !communityCards.includes(c)
    )!
    finalCommunity = [...communityCards, turnCard]
  }

  return {
    potSize,
    betSize,
    correctPotOdds: potOdds,
    outs,
    correctEquity: equity,
    street,
    shouldCall,
    holeCards,
    communityCards: finalCommunity,
    drawType: scenario.drawType,
  }
}

// ---- Display Helpers ----

export function formatCard(card: Card): string {
  return `${card.rank}${SUIT_SYMBOLS[card.suit]}`
}

export function formatPreflopHand(hand: PreflopHand): string {
  const r1 = hand.card1Rank
  const r2 = hand.card2Rank
  if (r1 === r2) return `${r1}${r2}`
  return `${r1}${r2}${hand.suited ? 's' : 'o'}`
}

export function getActionColor(action: PreflopAction): string {
  switch (action) {
    case 'raise': return 'bg-red-500/20 text-red-400 border-red-500/30'
    case 'call': return 'bg-green-500/20 text-green-400 border-green-500/30'
    case 'fold': return 'bg-muted text-muted-foreground border-border'
  }
}

export function getActionLabel(action: PreflopAction): string {
  switch (action) {
    case 'raise': return 'レイズ'
    case 'call': return 'コール'
    case 'fold': return 'フォールド'
  }
}
