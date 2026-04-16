'use client'

import { useState, useCallback, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CardGroup } from './playing-card'
import { generateMediumHandQuestion } from '@/lib/question-generators'
import { addSessionAction } from '@/lib/session-tracker'
import type { MediumHandQuestion, QuizResult } from '@/lib/poker-types'
import { RotateCcw, Target, Flame, Check, X } from 'lucide-react'

type Step = 'classify' | 'strength' | 'structure' | 'action' | 'result'

export function MediumHandTrainer() {
  const [question, setQuestion] = useState<MediumHandQuestion | null>(null)
  const [step, setStep] = useState<Step>('classify')
  const [answers, setAnswers] = useState<{
    classification?: string
    strength?: 'strong' | 'weak'
    structure?: 'bluff-heavy' | 'bluff-light'
    action?: string
  }>({})
  const [result, setResult] = useState<QuizResult>({ total: 0, correct: 0, streak: 0, bestStreak: 0 })

  const newQuestion = useCallback(() => {
    setQuestion(generateMediumHandQuestion())
    setStep('classify')
    setAnswers({})
  }, [])

  useEffect(() => { newQuestion() }, [newQuestion])

  const handleClassify = (val: string) => {
    setAnswers(prev => ({ ...prev, classification: val }))
    setStep('strength')
  }

  const handleStrength = (val: 'strong' | 'weak') => {
    setAnswers(prev => ({ ...prev, strength: val }))
    setStep('structure')
  }

  const handleStructure = (val: 'bluff-heavy' | 'bluff-light') => {
    setAnswers(prev => ({ ...prev, structure: val }))
    setStep('action')
  }

  const handleAction = (val: string) => {
    if (!question) return
    const finalAnswers = { ...answers, action: val }
    setAnswers(finalAnswers)
    setStep('result')

    // スコアリング: 4項目中の正解数
    let score = 0
    if (finalAnswers.strength === question.correctStrength) score++
    if (finalAnswers.structure === question.correctStructure) score++
    if (finalAnswers.action === question.correctAction) score++
    const correct = score >= 2 // 2/3以上で正解

    setResult(prev => ({
      total: prev.total + 1,
      correct: prev.correct + (correct ? 1 : 0),
      streak: correct ? prev.streak + 1 : 0,
      bestStreak: correct ? Math.max(prev.bestStreak, prev.streak + 1) : prev.bestStreak,
    }))

    addSessionAction({
      timestamp: Date.now(),
      mode: 'medium-hand',
      action: val,
      correct,
      category: question.handCategory,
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
        <h2 className="text-lg font-bold mb-1">中間ハンドトレーナー</h2>
        <p className="text-xs text-muted-foreground">
          毎回"中間ハンドだけ"出題。分類→強弱→構造→アクションの順で回答。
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
          {/* シチュエーション */}
          <div className="flex flex-wrap gap-1.5 justify-center">
            <Badge variant="outline" className="text-xs">{question.position}</Badge>
            <Badge variant="outline" className="text-xs">ポット: {question.potSize}</Badge>
            <Badge variant="outline" className="text-xs">{question.action}</Badge>
          </div>

          {/* カード */}
          <div className="space-y-2">
            <CardGroup cards={question.holeCards} size="lg" label="あなたのハンド" className="mb-2" />
            <CardGroup cards={question.board} size="md" label="ボード" />
          </div>

          {/* ステップ別回答UI */}
          {step === 'classify' && (
            <div className="space-y-2">
              <div className="text-sm font-bold text-center">① ハンド分類は？</div>
              <div className="grid grid-cols-1 gap-1.5">
                {['マージナル（トップペア弱キッカー）', 'マージナル（セカンドペア）', 'ドロー系', 'マージナル（ミドルペア）'].map(c => (
                  <Button key={c} variant="outline" size="sm" className="text-xs h-9 border-border justify-start" onClick={() => handleClassify(c)}>
                    {c}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {step === 'strength' && (
            <div className="space-y-2">
              <div className="text-sm font-bold text-center">② 強い or 弱い？</div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="h-12 text-sm border-border" onClick={() => handleStrength('strong')}>
                  強い
                </Button>
                <Button variant="outline" className="h-12 text-sm border-border" onClick={() => handleStrength('weak')}>
                  弱い
                </Button>
              </div>
            </div>
          )}

          {step === 'structure' && (
            <div className="space-y-2">
              <div className="text-sm font-bold text-center">③ 相手のブラフは多い？少ない？</div>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="h-12 text-sm border-border" onClick={() => handleStructure('bluff-heavy')}>
                  ブラフ多い
                </Button>
                <Button variant="outline" className="h-12 text-sm border-border" onClick={() => handleStructure('bluff-light')}>
                  ブラフ少ない
                </Button>
              </div>
            </div>
          )}

          {step === 'action' && (
            <div className="space-y-2">
              <div className="text-sm font-bold text-center">④ アクション？</div>
              <div className="grid grid-cols-2 gap-2">
                {['bet', 'check', 'call', 'fold'].map(a => (
                  <Button key={a} variant="outline" className="h-11 text-sm border-border" onClick={() => handleAction(a)}>
                    {a === 'bet' ? 'ベット' : a === 'check' ? 'チェック' : a === 'call' ? 'コール' : 'フォールド'}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Result */}
          {step === 'result' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <ResultRow label="分類" yours={answers.classification || ''} correct={question.correctClassification} />
                <ResultRow
                  label="強弱"
                  yours={answers.strength === 'strong' ? '強い' : '弱い'}
                  correct={question.correctStrength === 'strong' ? '強い' : '弱い'}
                />
                <ResultRow
                  label="構造"
                  yours={answers.structure === 'bluff-heavy' ? 'ブラフ多い' : 'ブラフ少ない'}
                  correct={question.correctStructure === 'bluff-heavy' ? 'ブラフ多い' : 'ブラフ少ない'}
                />
                <ResultRow
                  label="アクション"
                  yours={actionLabel(answers.action || '')}
                  correct={actionLabel(question.correctAction)}
                />
              </div>

              <div className="p-3 rounded-lg bg-accent/50 border border-border">
                <p className="text-xs text-muted-foreground leading-relaxed">{question.explanation}</p>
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

function actionLabel(a: string): string {
  const map: Record<string, string> = { bet: 'ベット', check: 'チェック', call: 'コール', fold: 'フォールド', raise: 'レイズ' }
  return map[a] || a
}

function ResultRow({ label, yours, correct }: { label: string; yours: string; correct: string }) {
  const isMatch = yours === correct
  return (
    <div className={`flex items-center justify-between p-2 rounded text-xs border ${
      isMatch ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'
    }`}>
      <span className="text-muted-foreground w-16">{label}</span>
      <span className={isMatch ? 'text-green-400' : 'text-red-400'}>{yours}</span>
      {!isMatch && <span className="text-green-400">→ {correct}</span>}
      {isMatch && <Check className="h-3 w-3 text-green-400" />}
    </div>
  )
}
