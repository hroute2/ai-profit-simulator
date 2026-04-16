'use client'

import { useState, useCallback, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CardGroup } from './playing-card'
import { generateStructureQuestion } from '@/lib/question-generators'
import { addSessionAction } from '@/lib/session-tracker'
import type { StructureQuestion, QuizResult } from '@/lib/poker-types'
import { RotateCcw, Target, Flame, Check, X, Eye } from 'lucide-react'

type Step = 'bluff' | 'action' | 'result'

export function StructureMode() {
  const [question, setQuestion] = useState<StructureQuestion | null>(null)
  const [step, setStep] = useState<Step>('bluff')
  const [bluffAnswer, setBluffAnswer] = useState<'high' | 'low' | null>(null)
  const [actionAnswer, setActionAnswer] = useState<'call' | 'fold' | null>(null)
  const [result, setResult] = useState<QuizResult>({ total: 0, correct: 0, streak: 0, bestStreak: 0 })

  const newQuestion = useCallback(() => {
    setQuestion(generateStructureQuestion())
    setStep('bluff')
    setBluffAnswer(null)
    setActionAnswer(null)
  }, [])

  useEffect(() => { newQuestion() }, [newQuestion])

  const handleBluff = (val: 'high' | 'low') => {
    setBluffAnswer(val)
    setStep('action')
  }

  const handleAction = (val: 'call' | 'fold') => {
    if (!question) return
    setActionAnswer(val)
    setStep('result')

    const bluffCorrect = bluffAnswer === question.correctBluffFrequency
    const actionCorrect = val === question.correctAction
    const correct = bluffCorrect && actionCorrect

    setResult(prev => ({
      total: prev.total + 1,
      correct: prev.correct + (correct ? 1 : 0),
      streak: correct ? prev.streak + 1 : 0,
      bestStreak: correct ? Math.max(prev.bestStreak, prev.streak + 1) : prev.bestStreak,
    }))

    addSessionAction({
      timestamp: Date.now(),
      mode: 'structure',
      action: val,
      correct,
    })
  }

  const handleReset = () => {
    setResult({ total: 0, correct: 0, streak: 0, bestStreak: 0 })
    newQuestion()
  }

  if (!question) return null

  const accuracy = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold mb-1">構造モード</h2>
        <p className="text-xs text-muted-foreground">
          ハンドなし。ボードとアクションだけで判断。人読み依存を削る。
        </p>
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
          {/* ボード */}
          <div className="flex justify-center">
            <CardGroup cards={question.board} size="lg" label="ボード" />
          </div>

          {/* シチュエーション */}
          <div className="p-3 rounded-lg bg-accent/50 border border-border text-center">
            <div className="text-xs text-muted-foreground mb-1">
              {question.aggressorPosition} vs {question.defenderPosition}
            </div>
            <div className="text-sm font-bold">{question.scenario}</div>
            <div className="text-xs text-muted-foreground mt-1">
              あなたは <Badge variant="outline" className="text-xs">{question.defenderPosition}</Badge>
            </div>
          </div>

          {/* ハンドなし強調 */}
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Eye className="h-4 w-4" />
            <span className="text-xs">ハンド情報なし — 構造だけで判断</span>
          </div>

          {/* Step 1: ブラフ頻度 */}
          {step === 'bluff' && (
            <div className="space-y-2">
              <div className="text-sm font-bold text-center">相手のブラフは多い？少ない？</div>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="h-14 text-sm border-border flex flex-col"
                  onClick={() => handleBluff('high')}
                >
                  <span className="font-bold">ブラフ多い</span>
                  <span className="text-[10px] text-muted-foreground">→ 耐える</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-14 text-sm border-border flex flex-col"
                  onClick={() => handleBluff('low')}
                >
                  <span className="font-bold">ブラフ少ない</span>
                  <span className="text-[10px] text-muted-foreground">→ 降りる</span>
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: アクション */}
          {step === 'action' && (
            <div className="space-y-2">
              <div className="text-sm font-bold text-center">コール or フォールド？</div>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="h-14 text-base font-bold border-border hover:bg-green-500/10 hover:border-green-500/50"
                  onClick={() => handleAction('call')}
                >
                  コール
                </Button>
                <Button
                  variant="outline"
                  className="h-14 text-base font-bold border-border hover:bg-red-500/10 hover:border-red-500/50"
                  onClick={() => handleAction('fold')}
                >
                  フォールド
                </Button>
              </div>
            </div>
          )}

          {/* Result */}
          {step === 'result' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className={`flex items-center justify-between p-2 rounded text-xs border ${
                  bluffAnswer === question.correctBluffFrequency
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}>
                  <span className="text-muted-foreground">ブラフ頻度</span>
                  <span>{bluffAnswer === 'high' ? '多い' : '少ない'}</span>
                  {bluffAnswer !== question.correctBluffFrequency && (
                    <span className="text-green-400">→ {question.correctBluffFrequency === 'high' ? '多い' : '少ない'}</span>
                  )}
                  {bluffAnswer === question.correctBluffFrequency && <Check className="h-3 w-3 text-green-400" />}
                </div>

                <div className={`flex items-center justify-between p-2 rounded text-xs border ${
                  actionAnswer === question.correctAction
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}>
                  <span className="text-muted-foreground">アクション</span>
                  <span>{actionAnswer === 'call' ? 'コール' : 'フォールド'}</span>
                  {actionAnswer !== question.correctAction && (
                    <span className="text-green-400">→ {question.correctAction === 'call' ? 'コール' : 'フォールド'}</span>
                  )}
                  {actionAnswer === question.correctAction && <Check className="h-3 w-3 text-green-400" />}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-accent/50 border border-border space-y-1">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <span className="font-bold text-foreground">ブラフ構造: </span>{question.bluffReason}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <span className="font-bold text-foreground">アクション: </span>{question.actionReason}
                </p>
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
