import type { Card, Rank, Suit, BoardTexture, Position, RangeAdvantage } from './poker-types'
import { RANK_VALUES, analyzeRangeVsBoard } from './range-data'

export const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
export const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A']

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣',
}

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

export function formatCard(card: Card): string {
  return `${card.rank}${SUIT_SYMBOLS[card.suit]}`
}

// ボードテクスチャ分析
export function analyzeBoardTexture(board: Card[]): BoardTexture {
  const ranks = board.map(c => RANK_VALUES[c.rank])
  const suits = board.map(c => c.suit)
  const sortedRanks = [...ranks].sort((a, b) => b - a)
  const highCard = board.reduce((h, c) => RANK_VALUES[c.rank] > RANK_VALUES[h.rank] ? c : h).rank

  // フラッシュドロー判定
  const suitCounts = new Map<Suit, number>()
  for (const s of suits) {
    suitCounts.set(s, (suitCounts.get(s) || 0) + 1)
  }
  const maxSuitCount = Math.max(...suitCounts.values())
  const flushDraw = maxSuitCount >= 2

  // ペアボード判定
  const rankCounts = new Map<number, number>()
  for (const r of ranks) {
    rankCounts.set(r, (rankCounts.get(r) || 0) + 1)
  }
  const paired = [...rankCounts.values()].some(c => c >= 2)

  // 接続性（ストレートドロー可能性）
  const uniqueRanks = [...new Set(sortedRanks)]
  let maxConnected = 1
  let currentRun = 1
  for (let i = 1; i < uniqueRanks.length; i++) {
    if (uniqueRanks[i - 1] - uniqueRanks[i] <= 2) {
      currentRun++
      maxConnected = Math.max(maxConnected, currentRun)
    } else {
      currentRun = 1
    }
  }
  // A-2接続もチェック
  if (uniqueRanks.includes(14) && uniqueRanks.some(r => r <= 5)) {
    maxConnected = Math.max(maxConnected, 2)
  }
  const connectivity = Math.min(maxConnected / 3, 1)

  // テクスチャ分類
  let type: 'dry' | 'wet' | 'semi-wet'
  let description: string

  if (maxSuitCount >= 3) {
    type = 'wet'
    description = 'モノトーン（同スート3枚）'
  } else if (maxSuitCount >= 2 && connectivity >= 0.66) {
    type = 'wet'
    description = 'ウェット（フラッシュ＆ストレートドロー多数）'
  } else if (connectivity >= 0.66 || maxSuitCount >= 2) {
    type = 'semi-wet'
    description = connectivity >= 0.66 ? 'コネクト系（ストレートドロー多）' : 'ツートーン（フラッシュドロー可能）'
  } else if (paired) {
    type = 'dry'
    description = 'ペアボード（ドライ）'
  } else if (sortedRanks[0] - sortedRanks[sortedRanks.length - 1] >= 8) {
    type = 'dry'
    description = 'レインボー＆バラバラ（ドライ）'
  } else {
    type = 'semi-wet'
    description = 'セミウェット'
  }

  return {
    type,
    label: type === 'dry' ? 'ドライ' : type === 'wet' ? 'ウェット' : 'セミウェット',
    connectivity,
    flushDraw,
    paired,
    highCard,
    description,
  }
}

// レンジ vs レンジ優位判定
export function analyzeRangeAdvantage(
  position1: Position,
  position2: Position,
  board: Card[],
): RangeAdvantage {
  const boardRanks = board.map(c => c.rank)
  const suitCounts = new Map<Suit, number>()
  for (const c of board) {
    suitCounts.set(c.suit, (suitCounts.get(c.suit) || 0) + 1)
  }
  const boardSuited = Math.max(...suitCounts.values()) >= 2

  const analysis1 = analyzeRangeVsBoard(position1, boardRanks, boardSuited)
  const analysis2 = analyzeRangeVsBoard(position2, boardRanks, boardSuited)

  const texture = analyzeBoardTexture(board)

  // ナッツ優位: ナッツ級コンボの割合が高い方
  const nutRatio1 = analysis1.nutCombos / analysis1.totalCombos
  const nutRatio2 = analysis2.nutCombos / analysis2.totalCombos

  // レンジ優位: 全体的なヒット率が高い方（エアが少ない方）
  const hitRatio1 = 1 - (analysis1.airCombos / analysis1.totalCombos)
  const hitRatio2 = 1 - (analysis2.airCombos / analysis2.totalCombos)

  const nutAdvantage = nutRatio1 >= nutRatio2 ? position1 : position2
  const rangeAdvantage = hitRatio1 >= hitRatio2 ? position1 : position2

  // 理由の生成
  const nutWinner = nutAdvantage === position1 ? analysis1 : analysis2
  const nutLoser = nutAdvantage === position1 ? analysis2 : analysis1

  let nutReason = ''
  if (nutWinner.sets > nutLoser.sets) {
    nutReason = `セットのコンボが多い`
  } else if (nutWinner.overPairs > nutLoser.overPairs) {
    nutReason = `オーバーペアのコンボが多い`
  } else if (nutWinner.straights > nutLoser.straights) {
    nutReason = `ストレートのコンボが多い`
  } else if (nutWinner.nutFlushDraws > nutLoser.nutFlushDraws) {
    nutReason = `ナッツフラッシュドローを持ちやすい`
  } else {
    nutReason = `レンジにプレミアムハンドが多い`
  }

  const highBoardValue = RANK_VALUES[texture.highCard]
  let rangeReason = ''
  if (highBoardValue >= 12) {
    // ハイボード → タイトなレンジが有利
    rangeReason = `ハイカードボードでレンジ全体のヒット率が高い`
  } else if (highBoardValue <= 8) {
    // ローボード → ワイドなレンジが有利（BBなど）
    rangeReason = `ローボードでワイドレンジのペア・2ペアが多い`
  } else if (texture.type === 'wet') {
    rangeReason = `ウェットボードでドロー系のコンボが多い`
  } else {
    rangeReason = `ボードとの接続が良く、ミスが少ない`
  }

  return {
    nutAdvantage,
    rangeAdvantage,
    nutReason,
    rangeReason,
    boardTexture: texture,
  }
}

// ランダムボード生成（除外カード指定可能）
export function generateRandomBoard(count: number, exclude: Card[] = []): Card[] {
  const deck = createDeck().filter(c => !exclude.some(e => e.rank === c.rank && e.suit === c.suit))
  const shuffled = shuffleDeck(deck)
  return shuffled.slice(0, count)
}
