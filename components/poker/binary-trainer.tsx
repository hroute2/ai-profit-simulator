'use client'

import { useState, useCallback, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CardGroup } from './playing-card'
import { generateBinaryQuestion } from '@/lib/question-generators'
import { addSessionAction } from '@/lib/session-tracker'
import type { BinaryQuestion, QuizResult } from '@/lib/poker-types'
import { RotateCcw, Target, Flame, Check, X, Ban, Swords } from 'lucide-react'

export function BinaryTrainer() {
  const [question, setQuestion] = useState<BinaryQuestion | null>(null)
  const [selected, setSelected] = useState<'fold' | 'aggressive' | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState<QuizResult>({ total: 0, correct: 0, streak: 0, bestStreak: 0 })

  const newQuestion = useCallback(() => {
    setQuestion(generateBinaryQuestion())
    setSelected(null)
    setShowResult(false)
  }, [])

  useEffect(() => { newQuestion() }, [newQuestion])

  const handleSelect = (action: 'fold' | 'aggressive') => {
    if (!question || showResult) return
    setSelected(action)
    setShowResult(true)

    const correct = action === question.correctAction
    setResult(prev => ({
      total: prev.total + 1,
      correct: prev.correct + (correct ? 1 : 0),
      streak: correct ? prev.streak + 1 : 0,
      bestStreak: correct ? Math.max(prev.bestStreak, prev.streak + 1) : prev.bestStreak,
    }))

    addSessionAction({
      timestamp: Date.now(),
      mode: 'binary',
      action,
      correct,
    })
  }

  const handleReset = () => {
    setResult({ total: 0, correct: 0, streak: 0, bestStreak: 0 })
    newQuestion()
  }

  if (!question) return null

  const isCorrect = selected === question.correctAction
  const accuracy = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold mb-1">押す or 降りる</h2>
        <p className="text-xs text-muted-foreground">
          コール禁止。フォールドか強く行くかの二択。中途半端を撲滅する。
        </p>
      </div>

      {/* コール禁止バナー */}
      <div className="flex items-center justify-center gap-2 p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400">
        <Ban className="h-4 w-4" />
        <span className="text-xs font-bold">コール禁止</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <Card className="bg-card border-border">
          <CardContent className="p-2 text-center">
            <Target className="h-3 w-3 mx-auto mb-0.5 text-muted-foreground" />
            <div className="text-base font-bold">{accuracy}%</div>
            <div className="text-[10px] text-muted-foreground">正答率</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-2 text-center">
            <div className="text-base font-bold">{result.correct}/{result.total}</div>
            <div className="text-[10px] text-muted-foreground">正解</div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-2 text-center">
            <Flame className="h-3 w-3 mx-auto mb-0.5 text-orange-400" />
            <div className="text-base font-bold">{result.streak}</div>
            <div className="text-[10px] text-muted-foreground">連続</div>
          </CardContent>
        </Card>
      </div>

      {/* Question */}
      <Card className="bg-card border-border">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-wrap gap-1.5 justify-center">
            <Badge variant="outline" className="text-xs">あなた: {question.position}</Badge>
            <Badge variant="outline" className="text-xs">vs {question.opponentPosition}</Badge>
            <Badge variant="outline" className="text-xs">ポット: {question.potSize}</Badge>
          </div>

          <div className="space-y-2">
            <CardGroup cards={question.holeCards} size="lg" label="ハンド" className="mb-2" />
            <CardGroup cards={question.board} size="md" label="ボード" />
          </div>

          <div className="p-3 rounded-lg bg-accent/50 border border-border text-center">
            <div className="text-sm font-bold">{question.scenario}</div>
          </div>

          {/* Action Buttons */}
          {!showResult && (
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="h-16 text-base font-bold border-border hover:bg-muted/50 flex flex-col gap-1"
                onClick={() => handleSelect('fold')}
              >
                <X className="h-5 w-5" />
                フォールド
              </Button>
              <Button
                variant="outline"
                className="h-16 text-base font-bold border-border hover:bg-red-500/10 hover:border-red-500/50 flex flex-col gap-1"
                onClick={() => handleSelect('aggressive')}
              >
                <Swords className="h-5 w-5" />
                強く行く
              </Button>
            </div>
          )}

          {/* Result */}
          {showResult && (
            <div className="space-y-3">
              <div className={`p-4 rounded-lg border text-center ${
                isCorrect
                  ? 'bg-green-500/10 border-green-500/30 text-green-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}>
                <div className="font-bold text-lg mb-1">
                  {isCorrect ? '正解!' : '不正解'}
                </div>
                <div className="text-sm">
                  正解: <span className="font-bold">{question.correctAction === 'fold' ? 'フォールド' : '強く行く'}</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-accent/50 border border-border">
                <p className="text-xs text-muted-foreground leading-relaxed">{question.reason}</p>
              </div>

              <div className="flex gap-2">
                <Button onClick={newQuestion} className="flex-1 bg-primary text-primary-foreground text-sm">
                  次の問題
                </Button>
                <Button variant="outline" onClick={handleReset} className="border-border">
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
