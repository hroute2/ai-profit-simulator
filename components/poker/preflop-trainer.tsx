'use client'

import { useState, useCallback, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { PlayingCard } from './playing-card'
import {
  generatePreflopQuestion,
  formatPreflopHand,
  getActionColor,
  getActionLabel,
  POSITION_NAMES,
  SUIT_SYMBOLS,
  SUITS,
} from '@/lib/poker-logic'
import type { PreflopAction, PreflopQuestion, QuizResult } from '@/lib/poker-types'
import { Check, X, RotateCcw, TrendingUp, Target, Flame } from 'lucide-react'

export function PreflopTrainer() {
  const [question, setQuestion] = useState<PreflopQuestion | null>(null)
  const [selectedAction, setSelectedAction] = useState<PreflopAction | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState<QuizResult>({ total: 0, correct: 0, streak: 0, bestStreak: 0 })

  const newQuestion = useCallback(() => {
    setQuestion(generatePreflopQuestion())
    setSelectedAction(null)
    setShowResult(false)
  }, [])

  useEffect(() => {
    newQuestion()
  }, [newQuestion])

  const handleAction = useCallback(
    (action: PreflopAction) => {
      if (showResult || !question) return
      setSelectedAction(action)
      setShowResult(true)

      const isCorrect = action === question.correctAction
      setResult((prev) => ({
        total: prev.total + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        streak: isCorrect ? prev.streak + 1 : 0,
        bestStreak: isCorrect ? Math.max(prev.bestStreak, prev.streak + 1) : prev.bestStreak,
      }))
    },
    [showResult, question]
  )

  const handleReset = useCallback(() => {
    setResult({ total: 0, correct: 0, streak: 0, bestStreak: 0 })
    newQuestion()
  }, [newQuestion])

  if (!question) return null

  const isCorrect = selectedAction === question.correctAction
  const accuracy = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0

  // Generate display cards with random suits
  const suit1 = SUITS[Math.floor(Math.random() * 4)]
  const suit2 = question.hand.suited ? suit1 : SUITS.filter((s) => s !== suit1)[Math.floor(Math.random() * 3)]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">プリフロップトレーナー</h2>
        <p className="text-sm text-muted-foreground">
          ポジションとハンドに基づいて、最適なアクション（レイズ/コール/フォールド）を判断する練習。
          TAGスタイル基準。
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        <Card className="bg-card border-border">
          <CardContent className="p-3 text-center">
            <Target className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
            <div className="text-lg font-bold">{accuracy}%</div>
            <div className="text-xs text-muted-foreground">正答率</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-3 text-center">
            <TrendingUp className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
            <div className="text-lg font-bold">{result.correct}/{result.total}</div>
            <div className="text-xs text-muted-foreground">正解数</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-3 text-center">
            <Flame className="h-4 w-4 mx-auto mb-1 text-orange-400" />
            <div className="text-lg font-bold">{result.streak}</div>
            <div className="text-xs text-muted-foreground">連続正解</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-3 text-center">
            <Flame className="h-4 w-4 mx-auto mb-1 text-red-400" />
            <div className="text-lg font-bold">{result.bestStreak}</div>
            <div className="text-xs text-muted-foreground">最高記録</div>
          </CardContent>
        </Card>
      </div>

      {/* Question */}
      <Card className="bg-card border-border">
        <CardContent className="p-6 space-y-6">
          {/* Position */}
          <div className="text-center">
            <Badge variant="outline" className="text-sm px-4 py-1">
              ポジション: <span className="font-bold ml-1">{question.position}</span>
              <span className="text-muted-foreground ml-1">({POSITION_NAMES[question.position]})</span>
            </Badge>
          </div>

          {/* Hand Display */}
          <div className="flex justify-center gap-3">
            <PlayingCard card={{ rank: question.hand.card1Rank, suit: suit1 }} size="lg" />
            <PlayingCard card={{ rank: question.hand.card2Rank, suit: suit2 }} size="lg" />
          </div>

          <div className="text-center">
            <span className="text-sm text-muted-foreground font-mono">
              {formatPreflopHand(question.hand)}
              {question.hand.suited && ' (スーテッド)'}
              {!question.hand.suited && question.hand.card1Rank !== question.hand.card2Rank && ' (オフスート)'}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-3">
            {(['raise', 'call', 'fold'] as PreflopAction[]).map((action) => {
              const isSelected = selectedAction === action
              const isAnswer = showResult && action === question.correctAction

              return (
                <Button
                  key={action}
                  variant="outline"
                  className={`h-14 text-base font-bold transition-all ${
                    showResult
                      ? isAnswer
                        ? 'bg-green-500/20 border-green-500 text-green-400'
                        : isSelected && !isAnswer
                        ? 'bg-red-500/20 border-red-500 text-red-400'
                        : 'opacity-50'
                      : 'hover:bg-accent'
                  }`}
                  onClick={() => handleAction(action)}
                  disabled={showResult}
                >
                  {showResult && isAnswer && <Check className="h-4 w-4 mr-1" />}
                  {showResult && isSelected && !isAnswer && <X className="h-4 w-4 mr-1" />}
                  {getActionLabel(action)}
                </Button>
              )
            })}
          </div>

          {/* Result Feedback */}
          {showResult && (
            <div
              className={`p-4 rounded-lg border text-center ${
                isCorrect
                  ? 'bg-green-500/10 border-green-500/30 text-green-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              <div className="font-bold text-lg mb-1">
                {isCorrect ? '正解!' : '不正解'}
              </div>
              <div className="text-sm opacity-80">
                {question.position} で {formatPreflopHand(question.hand)} は{' '}
                <span className="font-bold">{getActionLabel(question.correctAction)}</span> が正解です。
              </div>
              {!isCorrect && (
                <div className="text-xs mt-2 opacity-60">
                  {question.correctAction === 'raise' &&
                    'このハンドはこのポジションで十分な強さがあります。アグレッシブにレイズしましょう。'}
                  {question.correctAction === 'call' &&
                    'このハンドにはポテンシャルがありますが、レイズするほどの強さはありません。'}
                  {question.correctAction === 'fold' &&
                    'このポジションではこのハンドは不利です。無理にプレイする必要はありません。'}
                </div>
              )}
            </div>
          )}

          {/* Next / Reset */}
          <div className="flex gap-3">
            {showResult && (
              <Button onClick={newQuestion} className="flex-1 bg-primary text-primary-foreground">
                次の問題
              </Button>
            )}
            <Button variant="outline" onClick={handleReset} className="border-border">
              <RotateCcw className="h-4 w-4 mr-2" />
              リセット
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
