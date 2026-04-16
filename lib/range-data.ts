import type { Position, Rank } from './poker-types'

// ポジション別のオープンレンジ（簡略化GTO基準）
// 各ハンドを文字列で表現: "AKs", "AKo", "AA" など
// s=suited, o=offsuit, ペアはそのまま

export const RANK_ORDER: Rank[] = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2']
export const RANK_VALUES: Record<Rank, number> = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, 'T': 10,
  'J': 11, 'Q': 12, 'K': 13, 'A': 14,
}

// ポジション別レンジ定義
// 実際のGTOに近い簡略版
export const POSITION_RANGES: Record<Position, Set<string>> = {
  UTG: new Set([
    'AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77',
    'AKs', 'AQs', 'AJs', 'ATs', 'A5s', 'A4s',
    'KQs', 'KJs', 'KTs',
    'QJs', 'QTs',
    'JTs',
    'T9s',
    '98s',
    'AKo', 'AQo', 'AJo',
    'KQo',
  ]),
  MP: new Set([
    'AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66',
    'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A5s', 'A4s', 'A3s',
    'KQs', 'KJs', 'KTs', 'K9s',
    'QJs', 'QTs', 'Q9s',
    'JTs', 'J9s',
    'T9s', 'T8s',
    '98s', '87s',
    'AKo', 'AQo', 'AJo', 'ATo',
    'KQo', 'KJo',
  ]),
  CO: new Set([
    'AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44',
    'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s',
    'KQs', 'KJs', 'KTs', 'K9s', 'K8s',
    'QJs', 'QTs', 'Q9s', 'Q8s',
    'JTs', 'J9s', 'J8s',
    'T9s', 'T8s',
    '98s', '97s',
    '87s', '86s',
    '76s', '75s',
    '65s',
    '54s',
    'AKo', 'AQo', 'AJo', 'ATo', 'A9o',
    'KQo', 'KJo', 'KTo',
    'QJo', 'QTo',
    'JTo',
  ]),
  BTN: new Set([
    'AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22',
    'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s',
    'KQs', 'KJs', 'KTs', 'K9s', 'K8s', 'K7s', 'K6s', 'K5s',
    'QJs', 'QTs', 'Q9s', 'Q8s', 'Q7s',
    'JTs', 'J9s', 'J8s', 'J7s',
    'T9s', 'T8s', 'T7s',
    '98s', '97s', '96s',
    '87s', '86s', '85s',
    '76s', '75s',
    '65s', '64s',
    '54s', '53s',
    '43s',
    'AKo', 'AQo', 'AJo', 'ATo', 'A9o', 'A8o', 'A7o',
    'KQo', 'KJo', 'KTo', 'K9o',
    'QJo', 'QTo', 'Q9o',
    'JTo', 'J9o',
    'T9o',
    '98o',
  ]),
  SB: new Set([
    'AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44',
    'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s',
    'KQs', 'KJs', 'KTs', 'K9s', 'K8s', 'K7s',
    'QJs', 'QTs', 'Q9s', 'Q8s',
    'JTs', 'J9s', 'J8s',
    'T9s', 'T8s',
    '98s', '97s',
    '87s', '86s',
    '76s', '75s',
    '65s',
    '54s',
    'AKo', 'AQo', 'AJo', 'ATo', 'A9o',
    'KQo', 'KJo', 'KTo',
    'QJo', 'QTo',
    'JTo',
  ]),
  BB: new Set([
    // BBはディフェンスレンジ（vs BTN openに対して）非常に広い
    'AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55', '44', '33', '22',
    'AKs', 'AQs', 'AJs', 'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s',
    'KQs', 'KJs', 'KTs', 'K9s', 'K8s', 'K7s', 'K6s', 'K5s', 'K4s', 'K3s', 'K2s',
    'QJs', 'QTs', 'Q9s', 'Q8s', 'Q7s', 'Q6s', 'Q5s', 'Q4s',
    'JTs', 'J9s', 'J8s', 'J7s', 'J6s',
    'T9s', 'T8s', 'T7s', 'T6s',
    '98s', '97s', '96s',
    '87s', '86s', '85s',
    '76s', '75s', '74s',
    '65s', '64s',
    '54s', '53s',
    '43s',
    '32s',
    'AKo', 'AQo', 'AJo', 'ATo', 'A9o', 'A8o', 'A7o', 'A6o', 'A5o', 'A4o', 'A3o', 'A2o',
    'KQo', 'KJo', 'KTo', 'K9o', 'K8o', 'K7o',
    'QJo', 'QTo', 'Q9o', 'Q8o',
    'JTo', 'J9o', 'J8o',
    'T9o', 'T8o',
    '98o', '97o',
    '87o', '86o',
    '76o',
    '65o',
  ]),
}

// レンジ内のハンドがボードにどれくらいヒットするかの評価
// ナッツ級ハンド（セット、ストレート、フラッシュ等）の割合
// レンジ全体のヒット率

export interface RangeHitAnalysis {
  nutCombos: number      // ナッツ級コンボ数
  strongCombos: number   // 強いハンドコンボ数
  mediumCombos: number   // 中間ハンドコンボ数
  airCombos: number      // エア（ミス）コンボ数
  totalCombos: number
  overPairs: number
  topPairs: number
  sets: number
  straights: number
  flushDraws: number
  nutFlushDraws: number
}

// ボードのランクに対する各ポジションのヒット率を簡略計算
export function analyzeRangeVsBoard(
  position: Position,
  boardRanks: Rank[],
  boardSuited: boolean, // フラッシュドローボードか
): RangeHitAnalysis {
  const range = POSITION_RANGES[position]
  const boardValues = boardRanks.map(r => RANK_VALUES[r])
  const highBoard = Math.max(...boardValues)
  const midBoard = boardValues.sort((a, b) => b - a)[1] || 0
  const lowBoard = Math.min(...boardValues)

  let nutCombos = 0
  let strongCombos = 0
  let mediumCombos = 0
  let airCombos = 0
  let overPairs = 0
  let topPairs = 0
  let sets = 0
  let straights = 0
  let flushDraws = 0
  let nutFlushDraws = 0

  for (const hand of range) {
    const isPair = hand.length === 2 && hand[0] === hand[1]
    const isSuited = hand.endsWith('s')
    const r1 = RANK_VALUES[hand[0] as Rank]
    const r2 = isPair ? r1 : RANK_VALUES[hand[isSuited || hand.endsWith('o') ? 1 : 1] as Rank]

    const combos = isPair ? 6 : isSuited ? 4 : 12

    if (isPair) {
      if (boardValues.includes(r1)) {
        // セット
        sets += 3 // 3 combos for set when board has one of the rank
        nutCombos += 3
      } else if (r1 > highBoard) {
        overPairs += combos
        strongCombos += combos
      } else if (r1 > midBoard) {
        mediumCombos += combos
      } else {
        mediumCombos += combos
      }
    } else {
      const highRank = Math.max(r1, r2)
      const lowRank = Math.min(r1, r2)

      if (highRank === highBoard || lowRank === highBoard) {
        topPairs += combos
        if (highRank === highBoard && lowRank >= 12) {
          strongCombos += combos // トップペア強キッカー
        } else {
          mediumCombos += combos // トップペア弱キッカー
        }
      } else if (highRank === midBoard || lowRank === midBoard) {
        mediumCombos += combos
      } else {
        // ストレートドロー チェック（簡略）
        const allValues = [...boardValues, highRank, lowRank].sort((a, b) => a - b)
        const unique = [...new Set(allValues)]
        let hasStraightDraw = false
        for (let i = 0; i < unique.length - 3; i++) {
          if (unique[i + 3] - unique[i] <= 4) {
            hasStraightDraw = true
            break
          }
        }

        if (hasStraightDraw) {
          mediumCombos += combos
        } else {
          airCombos += combos
        }
      }

      // フラッシュドロー（スーテッドハンドのみ）
      if (isSuited && boardSuited) {
        flushDraws += 4
        if (highRank === 14) nutFlushDraws += 4 // Aスーテッド
      }
    }

    // ストレート完成チェック（簡略）
    if (!isPair) {
      const allVals = [...boardValues, r1, r2]
      const uniqueVals = [...new Set(allVals)].sort((a, b) => a - b)
      for (let i = 0; i <= uniqueVals.length - 5; i++) {
        if (uniqueVals[i + 4] - uniqueVals[i] === 4) {
          const slice = uniqueVals.slice(i, i + 5)
          const consecutive = slice.every((v, idx) => idx === 0 || v - slice[idx - 1] === 1)
          if (consecutive) {
            straights += combos
            nutCombos += combos
            break
          }
        }
      }
    }
  }

  const totalCombos = nutCombos + strongCombos + mediumCombos + airCombos

  return {
    nutCombos,
    strongCombos,
    mediumCombos,
    airCombos,
    totalCombos: totalCombos || 1,
    overPairs,
    topPairs,
    sets,
    straights,
    flushDraws,
    nutFlushDraws,
  }
}

export function getRangeSize(position: Position): number {
  return POSITION_RANGES[position].size
}

export function isInRange(position: Position, hand: string): boolean {
  return POSITION_RANGES[position].has(hand)
}
