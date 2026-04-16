'use client'

import { useState, useCallback, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { CardGroup } from './playing-card'
import { generateHandComparison } from '@/lib/poker-logic'
import type { HandComparisonQuestion, QuizResult } from '@/lib/poker-types'
import { Check, X, RotateCcw, Target, TrendingUp, Flame, Equal } from 'lucide-react'

export function HandQuiz() {
  const [question, setQuestion] = useState<HandComparisonQuestion | null>(null)
  const [selected, setSelected] = useState<0 | 1 | 2 | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState<QuizResult>({ total: 0, correct: 0, streak: 0, bestStreak: 0 })

  const newQuestion = useCallback(() => {
    setQuestion(generateHandComparison())
    setSelected(null)
    setShowResult(false)
  }, [])

  useEffect(() => {
    newQuestion()
  }, [newQuestion])

  const handleSelect = useCallback(
    (choice: 0 | 1 | 2) => {
      if (showResult || !question) return
      setSelected(choice)
      setShowResult(true)

      const isCorrect = choice === question.winner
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

  const isCorrect = selected === question.winner
  const accuracy = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">ハンド比較クイズ</h2>
        <p className="text-sm text-muted-foreground">
          コミュニティカードに対して、どちらのハンドが勝つかを判定する練習。
          ボードリーディング力を鍛えましょう。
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

      {/* Board */}
      <Card className="bg-card border-border">
        <CardContent className="p-6 space-y-6">
          <div className="text-center">
            <span className="text-xs text-muted-foreground uppercase tracking-wider">コミュニティカード</span>
          </div>
          <div className="flex justify-center">
            <CardGroup cards={question.communityCards} size="md" />
          </div>

          {/* Two Hands */}
          <div className="text-center text-sm text-muted-foreground font-medium">
            どちらが強い?
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            {/* Hand 1 */}
            <button
              onClick={() => handleSelect(1)}
              disabled={showResult}
              className={`p-4 rounded-lg border-2 transition-all ${
                showResult && question.winner === 1
                  ? 'border-green-500 bg-green-500/10'
                  : showResult && selected === 1 && question.winner !== 1
                  ? 'border-red-500 bg-red-500/10'
                  : showResult
                  ? 'border-border opacity-50'
                  : 'border-border hover:border-primary/50 cursor-pointer'
              }`}
            >
              <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">プレイヤー 1</div>
              <div className="flex justify-center">
                <CardGroup cards={question.hand1} size="md" />
              </div>
              {showResult && (
                <Badge variant="outline" className="mt-3 text-xs">
                  {question.hand1Rank.name}
                </Badge>
              )}
            </button>

            {/* Tie button */}
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => handleSelect(0)}
                disabled={showResult}
                className={`px-6 py-3 rounded-lg border-2 transition-all text-sm font-medium ${
                  showResult && question.winner === 0
                    ? 'border-green-500 bg-green-500/10 text-green-400'
                    : showResult && selected === 0 && question.winner !== 0
                    ? 'border-red-500 bg-red-500/10 text-red-400'
                    : showResult
                    ? 'border-border opacity-50'
                    : 'border-border hover:border-primary/50 cursor-pointer text-muted-foreground'
                }`}
              >
                <Equal className="h-4 w-4 mx-auto mb-1" />
                引き分け
              </button>
            </div>

            {/* Hand 2 */}
            <button
              onClick={() => handleSelect(2)}
              disabled={showResult}
              className={`p-4 rounded-lg border-2 transition-all ${
                showResult && question.winner === 2
                  ? 'border-green-500 bg-green-500/10'
                  : showResult && selected === 2 && question.winner !== 2
                  ? 'border-red-500 bg-red-500/10'
                  : showResult
                  ? 'border-border opacity-50'
                  : 'border-border hover:border-primary/50 cursor-pointer'
              }`}
            >
              <div className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">プレイヤー 2</div>
              <div className="flex justify-center">
                <CardGroup cards={question.hand2} size="md" />
              </div>
              {showResult && (
                <Badge variant="outline" className="mt-3 text-xs">
                  {question.hand2Rank.name}
                </Badge>
              )}
            </button>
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
                {isCorrect ? (
                  <span className="flex items-center justify-center gap-2">
                    <Check className="h-5 w-5" /> 正解!
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <X className="h-5 w-5" /> 不正解
                  </span>
                )}
              </div>
              <div className="text-sm opacity-80">
                {question.winner === 0
                  ? `両者とも ${question.hand1Rank.name} で引き分けです。`
                  : `プレイヤー ${question.winner} の ${
                      question.winner === 1 ? question.hand1Rank.name : question.hand2Rank.name
                    } が勝ちです。`}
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
