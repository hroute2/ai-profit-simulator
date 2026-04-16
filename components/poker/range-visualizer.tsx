'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CardGroup, CardPicker } from './playing-card'
import { analyzeRangeAdvantage } from '@/lib/board-analysis'
import { getRangeSize } from '@/lib/range-data'
import type { Card as CardType, Position } from '@/lib/poker-types'
import { generateRandomBoard } from '@/lib/board-analysis'
import { RotateCcw, Zap, Shield, Crosshair } from 'lucide-react'

const POSITIONS: Position[] = ['UTG', 'MP', 'CO', 'BTN', 'SB', 'BB']
const SPOT_PRESETS: { label: string; pos1: Position; pos2: Position }[] = [
  { label: 'BTN vs BB', pos1: 'BTN', pos2: 'BB' },
  { label: 'CO vs BB', pos1: 'CO', pos2: 'BB' },
  { label: 'SB vs BB', pos1: 'SB', pos2: 'BB' },
  { label: 'BTN vs SB', pos1: 'BTN', pos2: 'SB' },
  { label: 'UTG vs BB', pos1: 'UTG', pos2: 'BB' },
  { label: 'MP vs CO', pos1: 'MP', pos2: 'CO' },
]

export function RangeVisualizer() {
  const [position1, setPosition1] = useState<Position>('BTN')
  const [position2, setPosition2] = useState<Position>('BB')
  const [boardCards, setBoardCards] = useState<CardType[]>([])
  const [showPicker, setShowPicker] = useState(false)

  const handleToggleCard = (card: CardType) => {
    const exists = boardCards.some(c => c.rank === card.rank && c.suit === card.suit)
    if (exists) {
      setBoardCards(prev => prev.filter(c => !(c.rank === card.rank && c.suit === card.suit)))
    } else if (boardCards.length < 5) {
      setBoardCards(prev => [...prev, card])
    }
  }

  const handleRandomBoard = () => {
    setBoardCards(generateRandomBoard(3))
  }

  const handleReset = () => {
    setBoardCards([])
  }

  const analysis = useMemo(() => {
    if (boardCards.length < 3) return null
    return analyzeRangeAdvantage(position1, position2, boardCards)
  }, [position1, position2, boardCards])

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold mb-1">レンジ vs レンジ</h2>
        <p className="text-xs text-muted-foreground">
          ポジションとボードを入力 → どちらが有利かを即表示。ハンドではなくレンジで考える。
        </p>
      </div>

      {/* スポット選択 */}
      <Card className="bg-card border-border">
        <CardContent className="p-4 space-y-4">
          <div className="text-xs text-muted-foreground font-medium">スポット選択</div>
          <div className="flex flex-wrap gap-1.5">
            {SPOT_PRESETS.map(preset => (
              <Button
                key={preset.label}
                variant="outline"
                size="sm"
                className={`text-xs h-8 ${
                  position1 === preset.pos1 && position2 === preset.pos2
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border'
                }`}
                onClick={() => { setPosition1(preset.pos1); setPosition2(preset.pos2) }}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30">
                {position1}
              </Badge>
              <span className="text-muted-foreground text-xs">({getRangeSize(position1)}ハンド)</span>
            </div>
            <span className="text-muted-foreground font-bold">vs</span>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30">
                {position2}
              </Badge>
              <span className="text-muted-foreground text-xs">({getRangeSize(position2)}ハンド)</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ボード入力 */}
      <Card className="bg-card border-border">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground font-medium">ボード（3〜5枚）</div>
            <div className="flex gap-1.5">
              <Button variant="outline" size="sm" className="h-7 text-xs border-border" onClick={handleRandomBoard}>
                ランダム
              </Button>
              <Button variant="outline" size="sm" className="h-7 text-xs border-border" onClick={handleReset}>
                <RotateCcw className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {boardCards.length > 0 ? (
            <div className="flex justify-center">
              <CardGroup cards={boardCards} size="md" />
            </div>
          ) : (
            <div className="text-center text-muted-foreground text-sm py-4">
              カードを選択してください
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            className="w-full border-border text-xs"
            onClick={() => setShowPicker(!showPicker)}
          >
            {showPicker ? 'ピッカーを閉じる' : 'カードを選択'}
          </Button>

          {showPicker && (
            <CardPicker
              selectedCards={boardCards}
              maxCards={5}
              onToggle={handleToggleCard}
            />
          )}
        </CardContent>
      </Card>

      {/* 結果表示 */}
      {analysis && (
        <Card className="bg-card border-border">
          <CardContent className="p-4 space-y-4">
            {/* ボードテクスチャ */}
            <div className="text-center">
              <Badge variant="outline" className="text-xs">
                {analysis.boardTexture.label} - {analysis.boardTexture.description}
              </Badge>
            </div>

            {/* ナッツ優位 */}
            <div className={`p-4 rounded-lg border-2 ${
              analysis.nutAdvantage === position1
                ? 'border-red-500/50 bg-red-500/5'
                : 'border-blue-500/50 bg-blue-500/5'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="h-5 w-5 text-yellow-400" />
                <span className="font-bold text-base">ナッツ優位</span>
              </div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className={
                  analysis.nutAdvantage === position1
                    ? 'bg-red-500/20 text-red-400 border-red-500/30'
                    : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                }>
                  {analysis.nutAdvantage}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{analysis.nutReason}</p>
            </div>

            {/* レンジ優位 */}
            <div className={`p-4 rounded-lg border-2 ${
              analysis.rangeAdvantage === position1
                ? 'border-red-500/50 bg-red-500/5'
                : 'border-blue-500/50 bg-blue-500/5'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-5 w-5 text-green-400" />
                <span className="font-bold text-base">レンジ優位</span>
              </div>
              <div className="flex items-center gap-2 mb-2">
                <Badge className={
                  analysis.rangeAdvantage === position1
                    ? 'bg-red-500/20 text-red-400 border-red-500/30'
                    : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                }>
                  {analysis.rangeAdvantage}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{analysis.rangeReason}</p>
            </div>

            {/* 戦略的示唆 */}
            <div className="p-3 rounded-lg bg-accent/50 border border-border">
              <div className="flex items-center gap-2 mb-2">
                <Crosshair className="h-4 w-4 text-primary" />
                <span className="text-sm font-bold">戦略</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {analysis.nutAdvantage === analysis.rangeAdvantage
                  ? `${analysis.nutAdvantage} がナッツ・レンジ両方で優位。高頻度のCBが正当化される。ディフェンダーはタイトにプレイすべき。`
                  : `ナッツ優位は ${analysis.nutAdvantage}、レンジ優位は ${analysis.rangeAdvantage} で分かれている。ナッツ優位側は大きいサイジング、レンジ優位側は小さいサイジングで広くベットする戦略が有効。`
                }
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
