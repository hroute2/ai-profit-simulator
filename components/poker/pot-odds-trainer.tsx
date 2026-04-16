'use client'

import { useState, useCallback, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { CardGroup } from './playing-card'
import { generatePotOddsQuestion } from '@/lib/poker-logic'
import type { PotOddsQuestion, QuizResult } from '@/lib/poker-types'
import { Check, X, RotateCcw, Target, TrendingUp, Flame, Calculator } from 'lucide-react'

export function PotOddsTrainer() {
  const [question, setQuestion] = useState<PotOddsQuestion | null>(null)
  const [selected, setSelected] = useState<boolean | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState<QuizResult>({ total: 0, correct: 0, streak: 0, bestStreak: 0 })

  const newQuestion = useCallback(() => {
    setQuestion(generatePotOddsQuestion())
    setSelected(null)
    setShowResult(false)
  }, [])

  useEffect(() => {
    newQuestion()
  }, [newQuestion])

  const handleSelect = useCallback(
    (shouldCall: boolean) => {
      if (showResult || !question) return
      setSelected(shouldCall)
      setShowResult(true)

      const isCorrect = shouldCall === question.shouldCall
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

  const isCorrect = selected === question.shouldCall
  const accuracy = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">ポットオッズ計算</h2>
        <p className="text-sm text-muted-foreground">
          ポットオッズとエクイティを比較して、コールすべきかフォールドすべきかを判断する練習。
          2/4ルールでアウツからエクイティを概算します。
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
          {/* Situation */}
          <div className="flex flex-wrap justify-center gap-2">
            <Badge variant="outline" className="text-sm px-3 py-1">
              {question.street === 'flop' ? 'フロップ' : 'ターン'}
            </Badge>
            <Badge variant="outline" className="text-sm px-3 py-1">
              {question.drawType}
            </Badge>
          </div>

          {/* Cards */}
          <div className="space-y-4">
            <div className="flex justify-center">
              <CardGroup cards={question.holeCards} size="md" label="ハンド" />
            </div>
            <div className="flex justify-center">
              <CardGroup cards={question.communityCards} size="md" label="ボード" />
            </div>
          </div>

          {/* Pot & Bet Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-accent/50 border border-border text-center">
              <div className="text-xs text-muted-foreground mb-1">ポットサイズ</div>
              <div className="text-2xl font-bold font-mono">{question.potSize}</div>
            </div>
            <div className="p-4 rounded-lg bg-accent/50 border border-border text-center">
              <div className="text-xs text-muted-foreground mb-1">相手のベット</div>
              <div className="text-2xl font-bold font-mono text-red-400">{question.betSize}</div>
            </div>
          </div>

          {/* Question */}
          <div className="text-center text-sm font-medium text-muted-foreground">
            <Calculator className="h-4 w-4 inline mr-1" />
            コールすべき？フォールドすべき？
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className={`h-14 text-base font-bold transition-all ${
                showResult
                  ? question.shouldCall
                    ? 'bg-green-500/20 border-green-500 text-green-400'
                    : selected === true
                    ? 'bg-red-500/20 border-red-500 text-red-400'
                    : 'opacity-50'
                  : 'hover:bg-green-500/10 hover:border-green-500/50'
              }`}
              onClick={() => handleSelect(true)}
              disabled={showResult}
            >
              {showResult && question.shouldCall && <Check className="h-4 w-4 mr-1" />}
              {showResult && selected === true && !question.shouldCall && <X className="h-4 w-4 mr-1" />}
              コール
            </Button>
            <Button
              variant="outline"
              className={`h-14 text-base font-bold transition-all ${
                showResult
                  ? !question.shouldCall
                    ? 'bg-green-500/20 border-green-500 text-green-400'
                    : selected === false
                    ? 'bg-red-500/20 border-red-500 text-red-400'
                    : 'opacity-50'
                  : 'hover:bg-red-500/10 hover:border-red-500/50'
              }`}
              onClick={() => handleSelect(false)}
              disabled={showResult}
            >
              {showResult && !question.shouldCall && <Check className="h-4 w-4 mr-1" />}
              {showResult && selected === false && question.shouldCall && <X className="h-4 w-4 mr-1" />}
              フォールド
            </Button>
          </div>

          {/* Result Feedback */}
          {showResult && (
            <div
              className={`p-4 rounded-lg border ${
                isCorrect
                  ? 'bg-green-500/10 border-green-500/30 text-green-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              <div className="font-bold text-lg mb-2 text-center">
                {isCorrect ? '正解!' : '不正解'}
              </div>

              {/* Calculation breakdown */}
              <div className="space-y-2 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded bg-background/50">
                    <span className="text-muted-foreground">アウツ:</span>
                    <span className="font-bold ml-2">{question.outs}枚</span>
                  </div>
                  <div className="p-2 rounded bg-background/50">
                    <span className="text-muted-foreground">エクイティ:</span>
                    <span className="font-bold ml-2">
                      {question.outs} x {question.street === 'flop' ? '4' : '2'} = ~{question.correctEquity}%
                    </span>
                  </div>
                  <div className="p-2 rounded bg-background/50">
                    <span className="text-muted-foreground">ポットオッズ:</span>
                    <span className="font-bold ml-2">
                      {question.betSize} / ({question.potSize} + {question.betSize}) = {question.correctPotOdds}%
                    </span>
                  </div>
                  <div className="p-2 rounded bg-background/50">
                    <span className="text-muted-foreground">判定:</span>
                    <span className="font-bold ml-2">
                      {question.correctEquity}% {question.shouldCall ? '>' : '<'} {question.correctPotOdds}%
                    </span>
                  </div>
                </div>
                <div className="text-center text-xs opacity-80 mt-1">
                  エクイティ({question.correctEquity}%) {question.shouldCall ? '>' : '<'} ポットオッズ({question.correctPotOdds}%)
                  {question.shouldCall
                    ? ' → 期待値プラスなのでコール'
                    : ' → 期待値マイナスなのでフォールド'}
                </div>
              </div>
            </div>
          )}

          {/* Controls */}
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
