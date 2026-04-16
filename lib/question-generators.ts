import type {
  Card, Rank, Suit, Position,
  MediumHandQuestion, StructureQuestion, BinaryQuestion,
  HandCategory,
} from './poker-types'
import { RANK_VALUES } from './range-data'
import { createDeck, shuffleDeck, analyzeBoardTexture, RANKS, SUITS } from './board-analysis'

// ---- ユーティリティ ----

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function makeCard(rank: Rank, suit: Suit): Card {
  return { rank, suit }
}

function randomSuit(): Suit {
  return pick(SUITS)
}

function dealExcluding(count: number, exclude: Card[]): Card[] {
  const deck = createDeck().filter(c => !exclude.some(e => e.rank === c.rank && e.suit === c.suit))
  return shuffleDeck(deck).slice(0, count)
}

// ---- 中間ハンドトレーナー ----

interface MediumHandScenario {
  category: HandCategory
  label: string
  setupBoard: () => { holeCards: [Card, Card]; board: Card[] }
  classification: string
  strength: 'strong' | 'weak'
  structureFn: (board: Card[]) => 'bluff-heavy' | 'bluff-light'
  actionFn: (structure: 'bluff-heavy' | 'bluff-light') => 'bet' | 'check' | 'call' | 'fold'
  explanation: string
}

const MEDIUM_SCENARIOS: MediumHandScenario[] = [
  {
    category: 'top-pair-weak-kicker',
    label: 'トップペア弱キッカー',
    setupBoard: () => {
      const boardHigh = pick(['T', 'J', 'Q', 'K'] as Rank[])
      const lowCards = RANKS.filter(r => RANK_VALUES[r] < RANK_VALUES[boardHigh] - 2)
      const s1 = randomSuit()
      const board: Card[] = [
        makeCard(boardHigh, s1),
        makeCard(pick(lowCards), pick(SUITS.filter(s => s !== s1))),
        makeCard(pick(lowCards.filter(r => RANK_VALUES[r] < 7)), randomSuit()),
      ]
      const weakKickers = RANKS.filter(r => RANK_VALUES[r] >= 5 && RANK_VALUES[r] <= 9 && r !== boardHigh)
      const holeCards: [Card, Card] = [
        makeCard(boardHigh, pick(SUITS.filter(s => s !== board[0].suit))),
        makeCard(pick(weakKickers), randomSuit()),
      ]
      return { holeCards, board }
    },
    classification: 'マージナル（トップペア弱キッカー）',
    strength: 'weak',
    structureFn: (board) => {
      const tex = analyzeBoardTexture(board)
      return tex.type === 'wet' ? 'bluff-heavy' : 'bluff-light'
    },
    actionFn: (structure) => structure === 'bluff-heavy' ? 'check' : 'call',
    explanation: 'トップペア弱キッカーはショーダウンバリューがあるが、大きなポットを作るべきではない。ウェットボードではチェックで安くショーダウンへ。',
  },
  {
    category: 'second-pair',
    label: 'セカンドペア',
    setupBoard: () => {
      const highRanks = ['J', 'Q', 'K', 'A'] as Rank[]
      const boardHigh = pick(highRanks)
      const midRanks = RANKS.filter(r => RANK_VALUES[r] >= 7 && RANK_VALUES[r] < RANK_VALUES[boardHigh])
      const boardMid = pick(midRanks)
      const board: Card[] = [
        makeCard(boardHigh, randomSuit()),
        makeCard(boardMid, randomSuit()),
        makeCard(pick(RANKS.filter(r => RANK_VALUES[r] < 7)), randomSuit()),
      ]
      const holeCards: [Card, Card] = [
        makeCard(boardMid, pick(SUITS.filter(s => s !== board[1].suit))),
        makeCard(pick(['A', 'K', 'Q'] as Rank[]), randomSuit()),
      ]
      return { holeCards, board }
    },
    classification: 'マージナル（セカンドペア良キッカー）',
    strength: 'weak',
    structureFn: (board) => {
      const tex = analyzeBoardTexture(board)
      return tex.connectivity >= 0.5 ? 'bluff-heavy' : 'bluff-light'
    },
    actionFn: (structure) => structure === 'bluff-heavy' ? 'fold' : 'call',
    explanation: 'セカンドペアはブラフキャッチャー。ウェットボードで相手のベットが大きい場合はフォールド寄り。ドライボードならワンコール可。',
  },
  {
    category: 'marginal-flush-draw',
    label: '微妙なフラッシュドロー',
    setupBoard: () => {
      const flushSuit = randomSuit()
      const board: Card[] = [
        makeCard(pick(['T', 'J', 'Q', 'K'] as Rank[]), flushSuit),
        makeCard(pick(['5', '6', '7', '8'] as Rank[]), flushSuit),
        makeCard(pick(['2', '3', '4'] as Rank[]), pick(SUITS.filter(s => s !== flushSuit))),
      ]
      const drawRank = pick(['6', '7', '8', '9'] as Rank[])
      const holeCards: [Card, Card] = [
        makeCard(drawRank, flushSuit),
        makeCard(pick(RANKS.filter(r => RANK_VALUES[r] >= 8 && RANK_VALUES[r] <= 12)), pick(SUITS.filter(s => s !== flushSuit))),
      ]
      return { holeCards, board }
    },
    classification: 'ドロー（弱フラッシュドロー）',
    strength: 'weak',
    structureFn: () => 'bluff-heavy',
    actionFn: () => 'fold',
    explanation: '弱いフラッシュドローは完成してもナッツにならない。特にマルチウェイでは危険。ポットオッズが合わなければフォールド。',
  },
  {
    category: 'weak-top-pair',
    label: 'トップペア on ウェットボード',
    setupBoard: () => {
      const topRank = pick(['T', 'J', 'Q'] as Rank[])
      const connectedSuit = randomSuit()
      const val = RANK_VALUES[topRank]
      const board: Card[] = [
        makeCard(topRank, connectedSuit),
        makeCard(RANKS[RANKS.indexOf(topRank) - 1] || '9', connectedSuit),
        makeCard(RANKS[RANKS.indexOf(topRank) - 2] || '8', randomSuit()),
      ]
      const holeCards: [Card, Card] = [
        makeCard(topRank, pick(SUITS.filter(s => s !== board[0].suit))),
        makeCard(pick(['A', 'K'] as Rank[]), randomSuit()),
      ]
      return { holeCards, board }
    },
    classification: 'マージナル（トップペア on ウェットボード）',
    strength: 'weak',
    structureFn: () => 'bluff-heavy',
    actionFn: () => 'check',
    explanation: 'ウェットボードでのトップペアは見た目ほど強くない。多くのターン・リバーでまくられる。ポットコントロールが重要。',
  },
  {
    category: 'middle-pair-good-kicker',
    label: 'ミドルペア＋良キッカー',
    setupBoard: () => {
      const highRank = pick(['K', 'A'] as Rank[])
      const midRank = pick(['8', '9', 'T'] as Rank[])
      const board: Card[] = [
        makeCard(highRank, randomSuit()),
        makeCard(midRank, randomSuit()),
        makeCard(pick(['2', '3', '4', '5'] as Rank[]), randomSuit()),
      ]
      const holeCards: [Card, Card] = [
        makeCard(midRank, pick(SUITS.filter(s => s !== board[1].suit))),
        makeCard(pick(['A', 'K'] as Rank[]), randomSuit()),
      ]
      return { holeCards, board }
    },
    classification: 'マージナル（ミドルペア良キッカー）',
    strength: 'weak',
    structureFn: (board) => {
      const tex = analyzeBoardTexture(board)
      return tex.type === 'dry' ? 'bluff-light' : 'bluff-heavy'
    },
    actionFn: (structure) => structure === 'bluff-light' ? 'call' : 'fold',
    explanation: 'ミドルペア良キッカーはショーダウンバリューあり。ドライボードなら1ストリートのコールは可能。ウェットでは降りる方が良い。',
  },
  {
    category: 'gutshot-overcards',
    label: 'ガットショット＋オーバーカード',
    setupBoard: () => {
      const midRanks = ['7', '8', '9', 'T'] as Rank[]
      const boardMid = pick(midRanks)
      const val = RANK_VALUES[boardMid]
      const board: Card[] = [
        makeCard(boardMid, randomSuit()),
        makeCard(RANKS.find(r => RANK_VALUES[r] === val - 2)!, randomSuit()),
        makeCard(pick(['2', '3', '4'] as Rank[]), randomSuit()),
      ]
      const holeCards: [Card, Card] = [
        makeCard(pick(['Q', 'K'] as Rank[]), randomSuit()),
        makeCard(RANKS.find(r => RANK_VALUES[r] === val + 1)!, randomSuit()),
      ]
      return { holeCards, board }
    },
    classification: 'ドロー（ガットショット＋オーバーカード）',
    strength: 'weak',
    structureFn: () => 'bluff-heavy',
    actionFn: () => 'call',
    explanation: 'ガットショット＋オーバーカードは約10アウツ。ポットオッズが合えばコール。セミブラフレイズも選択肢。',
  },
]

export function generateMediumHandQuestion(): MediumHandQuestion {
  const scenario = pick(MEDIUM_SCENARIOS)
  const { holeCards, board } = scenario.setupBoard()
  const structure = scenario.structureFn(board)
  const action = scenario.actionFn(structure)

  const positions: Position[] = ['UTG', 'MP', 'CO', 'BTN', 'SB', 'BB']
  const position = pick(['CO', 'BTN', 'BB'] as Position[])
  const opponentPosition = pick(positions.filter(p => p !== position))

  const potSize = pick([300, 500, 800, 1000, 1500])
  const betSize = pick([null, Math.round(potSize * 0.5), Math.round(potSize * 0.66), Math.round(potSize * 0.75)])

  const actionDesc = betSize
    ? `${opponentPosition}が${betSize}をベット`
    : `${opponentPosition}がチェック`

  return {
    holeCards,
    board,
    position,
    opponentPosition,
    action: actionDesc,
    street: 'flop',
    potSize,
    betSize,
    handCategory: scenario.category,
    correctClassification: scenario.classification,
    correctStrength: scenario.strength,
    correctStructure: structure,
    correctAction: action,
    explanation: scenario.explanation,
  }
}

// ---- 構造モード ----

interface StructureScenario {
  boardSetup: () => Card[]
  scenario: string
  aggressorPosition: Position
  defenderPosition: Position
  bluffFrequencyFn: (board: Card[]) => 'high' | 'low'
  actionFn: (bluff: 'high' | 'low') => 'call' | 'fold'
  bluffReasonFn: (board: Card[]) => string
  actionReasonFn: (bluff: 'high' | 'low') => string
}

const STRUCTURE_SCENARIOS: StructureScenario[] = [
  {
    boardSetup: () => {
      // ドライなハイボード
      return [
        makeCard(pick(['A', 'K'] as Rank[]), randomSuit()),
        makeCard(pick(['7', '8'] as Rank[]), pick(SUITS)),
        makeCard(pick(['2', '3'] as Rank[]), pick(SUITS)),
      ]
    },
    scenario: 'IP（ボタン）がCBを打った',
    aggressorPosition: 'BTN',
    defenderPosition: 'BB',
    bluffFrequencyFn: (board) => {
      const tex = analyzeBoardTexture(board)
      return tex.type === 'dry' ? 'high' : 'low'
    },
    actionFn: () => 'call',
    bluffReasonFn: () => 'ドライなハイボードではIPのCBレンジにエアが多い。Aハイ/Kハイでブラフする頻度が高い。',
    actionReasonFn: () => 'ブラフ頻度が高いため、ミドルペア以上でコールが正当化される。',
  },
  {
    boardSetup: () => {
      // ウェットなミドルボード
      const suit = randomSuit()
      return [
        makeCard(pick(['9', 'T', 'J'] as Rank[]), suit),
        makeCard(pick(['7', '8'] as Rank[]), suit),
        makeCard(pick(['5', '6'] as Rank[]), randomSuit()),
      ]
    },
    scenario: 'IP（ボタン）がCBを打った',
    aggressorPosition: 'BTN',
    defenderPosition: 'BB',
    bluffFrequencyFn: () => 'low',
    actionFn: () => 'fold',
    bluffReasonFn: () => 'ウェット＆コネクト系ボードではBBのレンジも多くヒットする。IPは本当に強いハンドでベットする傾向。',
    actionReasonFn: () => 'ブラフ頻度が低いため、弱いハンドではフォールドが正解。',
  },
  {
    boardSetup: () => {
      // ペアボード
      const pairRank = pick(['5', '6', '7', '8', '9'] as Rank[])
      return [
        makeCard(pairRank, randomSuit()),
        makeCard(pairRank, pick(SUITS)),
        makeCard(pick(['K', 'A'] as Rank[]), randomSuit()),
      ]
    },
    scenario: 'OOP（BB）がチェックレイズした',
    aggressorPosition: 'BB',
    defenderPosition: 'BTN',
    bluffFrequencyFn: () => 'low',
    actionFn: () => 'fold',
    bluffReasonFn: () => 'ペアボードでのチェックレイズはトリップス以上の可能性が高い。ブラフの組み合わせが少ない。',
    actionReasonFn: () => 'ペアボードのチェックレイズに対しては、フルハウス以上がないならフォールド。',
  },
  {
    boardSetup: () => {
      // ロー＆コネクトボード
      return [
        makeCard(pick(['6', '7', '8'] as Rank[]), randomSuit()),
        makeCard(pick(['4', '5'] as Rank[]), randomSuit()),
        makeCard(pick(['2', '3'] as Rank[]), randomSuit()),
      ]
    },
    scenario: 'BBがドンクベットした',
    aggressorPosition: 'BB',
    defenderPosition: 'CO',
    bluffFrequencyFn: () => 'low',
    actionFn: () => 'fold',
    bluffReasonFn: () => 'ローボードはBBのレンジ優位。ドンクベットはバリューが多い。2ペアやストレートドローを含む強いレンジ。',
    actionReasonFn: () => 'BBのレンジ優位ボードでのドンクベットに対しては、オーバーカードだけでは降りるべき。',
  },
  {
    boardSetup: () => {
      // ハイ＆ドライ（Aハイレインボー）
      return [
        makeCard('A', randomSuit()),
        makeCard(pick(['5', '6', '7'] as Rank[]), pick(SUITS)),
        makeCard(pick(['2', '3'] as Rank[]), pick(SUITS)),
      ]
    },
    scenario: 'CO（プリフロップレイザー）がCBを打った',
    aggressorPosition: 'CO',
    defenderPosition: 'BB',
    bluffFrequencyFn: () => 'high',
    actionFn: () => 'call',
    bluffReasonFn: () => 'Aハイドライボードはプリフロップレイザーのレンジ優位が極端。ブラフCBの頻度は非常に高い。',
    actionReasonFn: () => '相手のブラフ頻度が高いため、ミドルペア＋でのコールは期待値プラス。',
  },
]

export function generateStructureQuestion(): StructureQuestion {
  const scenario = pick(STRUCTURE_SCENARIOS)
  const board = scenario.boardSetup()
  const bluff = scenario.bluffFrequencyFn(board)
  const action = scenario.actionFn(bluff)

  return {
    board,
    street: 'flop',
    scenario: scenario.scenario,
    aggressorPosition: scenario.aggressorPosition,
    defenderPosition: scenario.defenderPosition,
    correctBluffFrequency: bluff,
    correctAction: action,
    bluffReason: scenario.bluffReasonFn(board),
    actionReason: scenario.actionReasonFn(bluff),
  }
}

// ---- 二択トレーナー ----

interface BinaryScenario {
  setupFn: () => { holeCards: [Card, Card]; board: Card[] }
  scenario: string
  position: Position
  opponentPosition: Position
  correctAction: 'fold' | 'aggressive'
  reason: string
}

const BINARY_SCENARIOS: BinaryScenario[] = [
  {
    setupFn: () => {
      const board = [
        makeCard(pick(['K', 'A'] as Rank[]), randomSuit()),
        makeCard(pick(['7', '8', '9'] as Rank[]), randomSuit()),
        makeCard(pick(['2', '3', '4'] as Rank[]), randomSuit()),
      ]
      const holeCards: [Card, Card] = [
        makeCard(pick(['A', 'K'] as Rank[]), randomSuit()),
        makeCard(pick(['A', 'K', 'Q'] as Rank[]), randomSuit()),
      ]
      return { holeCards, board }
    },
    scenario: 'フロップCB。相手（BB）はチェック。',
    position: 'BTN',
    opponentPosition: 'BB',
    correctAction: 'aggressive',
    reason: 'レンジ優位＋ナッツ優位。このスポットはCBで圧力をかけるべき。チェック（受け身）は選択肢に入れない。',
  },
  {
    setupFn: () => {
      const suit = randomSuit()
      const board = [
        makeCard(pick(['T', 'J', 'Q'] as Rank[]), suit),
        makeCard(pick(['8', '9'] as Rank[]), suit),
        makeCard(pick(['6', '7'] as Rank[]), randomSuit()),
      ]
      const holeCards: [Card, Card] = [
        makeCard(pick(['2', '3'] as Rank[]), pick(SUITS.filter(s => s !== suit))),
        makeCard(pick(['4', '5'] as Rank[]), pick(SUITS.filter(s => s !== suit))),
      ]
      return { holeCards, board }
    },
    scenario: '相手（BTN）がフロップでポット75%ベット。',
    position: 'BB',
    opponentPosition: 'BTN',
    correctAction: 'fold',
    reason: 'ボードとの接続ゼロ。バックドアもなし。ここでコールする理由はない。即フォールド。',
  },
  {
    setupFn: () => {
      const board = [
        makeCard(pick(['Q', 'K'] as Rank[]), randomSuit()),
        makeCard(pick(['T', 'J'] as Rank[]), randomSuit()),
        makeCard(pick(['3', '4', '5'] as Rank[]), randomSuit()),
      ]
      const holeCards: [Card, Card] = [
        makeCard('A', randomSuit()),
        makeCard(pick(['T', 'J', 'Q', 'K'] as Rank[]), randomSuit()),
      ]
      return { holeCards, board }
    },
    scenario: '相手（BB）のチェックレイズに対して。',
    position: 'CO',
    opponentPosition: 'BB',
    correctAction: 'aggressive',
    reason: 'トップペア＋強キッカー or オーバーカード＋ドロー。中途半端にコールせず、3ベットで相手のブラフを降ろす。',
  },
  {
    setupFn: () => {
      const board = [
        makeCard('A', randomSuit()),
        makeCard(pick(['K', 'Q'] as Rank[]), randomSuit()),
        makeCard(pick(['J', 'T'] as Rank[]), randomSuit()),
        makeCard(pick(['7', '8', '9'] as Rank[]), randomSuit()),
      ]
      const holeCards: [Card, Card] = [
        makeCard(pick(['5', '6'] as Rank[]), randomSuit()),
        makeCard(pick(['7', '8'] as Rank[]), randomSuit()),
      ]
      return { holeCards, board }
    },
    scenario: 'ターンで相手（BTN）が2発目のバレルを打ってきた。',
    position: 'BB',
    opponentPosition: 'BTN',
    correctAction: 'fold',
    reason: 'ハイボードでミドル以下のペアしかない。相手の2バレルに対してリバーまで付き合う理由がない。',
  },
  {
    setupFn: () => {
      const flushSuit = randomSuit()
      const board = [
        makeCard(pick(['T', 'J', 'Q'] as Rank[]), flushSuit),
        makeCard(pick(['5', '6', '7'] as Rank[]), flushSuit),
        makeCard(pick(['2', '3'] as Rank[]), randomSuit()),
        makeCard(pick(['8', '9'] as Rank[]), pick(SUITS.filter(s => s !== flushSuit))),
      ]
      const holeCards: [Card, Card] = [
        makeCard('A', flushSuit),
        makeCard(pick(['4', '5', '6'] as Rank[]), flushSuit),
      ]
      return { holeCards, board }
    },
    scenario: 'ターンで相手のベットに対して。ナッツフラッシュドロー持ち。',
    position: 'BTN',
    opponentPosition: 'BB',
    correctAction: 'aggressive',
    reason: 'ナッツフラッシュドロー＝エクイティ十分。受け身にコールではなく、レイズでフォールドエクイティも取る。押す一手。',
  },
]

export function generateBinaryQuestion(): BinaryQuestion {
  const scenario = pick(BINARY_SCENARIOS)
  const { holeCards, board } = scenario.setupFn()

  return {
    holeCards,
    board,
    position: scenario.position,
    opponentPosition: scenario.opponentPosition,
    street: board.length === 3 ? 'flop' : board.length === 4 ? 'turn' : 'river',
    potSize: pick([500, 800, 1000, 1500, 2000]),
    scenario: scenario.scenario,
    correctAction: scenario.correctAction,
    reason: scenario.reason,
  }
}
