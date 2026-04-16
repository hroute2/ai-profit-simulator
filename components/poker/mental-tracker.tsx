'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { estimateMentalState, calculateThinkingScore, getSessionActions, clearSession } from '@/lib/session-tracker'
import type { MentalState, ThinkingScore } from '@/lib/poker-types'
import { Brain, Activity, TrendingUp, TrendingDown, Minus, AlertTriangle, Smile, Frown, Skull, Trash2 } from 'lucide-react'

const statusConfig: Record<MentalState['status'], { icon: typeof Smile; color: string; bgColor: string }> = {
  good: { icon: Smile, color: 'text-green-400', bgColor: 'bg-green-500/10 border-green-500/30' },
  tired: { icon: Frown, color: 'text-yellow-400', bgColor: 'bg-yellow-500/10 border-yellow-500/30' },
  scared: { icon: AlertTriangle, color: 'text-orange-400', bgColor: 'bg-orange-500/10 border-orange-500/30' },
  tilted: { icon: Skull, color: 'text-red-400', bgColor: 'bg-red-500/10 border-red-500/30' },
}

const trendConfig: Record<ThinkingScore['trend'], { icon: typeof TrendingUp; label: string; color: string }> = {
  improving: { icon: TrendingUp, label: '上昇中', color: 'text-green-400' },
  stable: { icon: Minus, label: '安定', color: 'text-muted-foreground' },
  declining: { icon: TrendingDown, label: '下降中', color: 'text-red-400' },
}

export function MentalTracker() {
  const [mental, setMental] = useState<MentalState | null>(null)
  const [thinking, setThinking] = useState<ThinkingScore | null>(null)
  const [actionCount, setActionCount] = useState(0)

  const refresh = () => {
    setMental(estimateMentalState())
    setThinking(calculateThinkingScore())
    setActionCount(getSessionActions().length)
  }

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleClear = () => {
    clearSession()
    refresh()
  }

  if (!mental || !thinking) return null

  const StatusIcon = statusConfig[mental.status].icon
  const TrendIcon = trendConfig[thinking.trend].icon

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold mb-1">メンタル & 思考精度</h2>
        <p className="text-xs text-muted-foreground">
          セッション中の判断パターンからメンタル状態を推定。結果ではなく思考プロセスを評価。
        </p>
      </div>

      {/* セッション情報 */}
      <div className="flex items-center justify-between">
        <Badge variant="outline" className="text-xs">
          セッション: {actionCount}問
        </Badge>
        <Button variant="outline" size="sm" className="h-7 text-xs border-border text-destructive" onClick={handleClear}>
          <Trash2 className="h-3 w-3 mr-1" />
          リセット
        </Button>
      </div>

      {/* メンタル状態 */}
      <Card className={`border-2 ${statusConfig[mental.status].bgColor}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <StatusIcon className={`h-8 w-8 ${statusConfig[mental.status].color}`} />
            <div>
              <div className={`text-lg font-bold ${statusConfig[mental.status].color}`}>{mental.label}</div>
              <p className="text-xs text-muted-foreground">{mental.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mt-3">
            <div className="text-center">
              <div className="text-xs text-muted-foreground mb-1">コール率</div>
              <div className="text-sm font-bold">{mental.callRate}%</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground mb-1">フォールド率</div>
              <div className="text-sm font-bold">{mental.foldRate}%</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground mb-1">アグレ率</div>
              <div className="text-sm font-bold">{mental.aggressiveRate}%</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground mb-1">正答率</div>
              <div className="text-sm font-bold">{mental.recentAccuracy}%</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 思考精度 */}
      <Card className="bg-card border-border">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <span className="font-bold">思考精度スコア</span>
            <div className={`flex items-center gap-1 ml-auto ${trendConfig[thinking.trend].color}`}>
              <TrendIcon className="h-4 w-4" />
              <span className="text-xs">{trendConfig[thinking.trend].label}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">分類の正確さ</span>
                <span className="font-bold">{thinking.classification}%</span>
              </div>
              <Progress value={thinking.classification} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">構造理解</span>
                <span className="font-bold">{thinking.structure}%</span>
              </div>
              <Progress value={thinking.structure} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">総合</span>
                <span className="font-bold">{thinking.overall}%</span>
              </div>
              <Progress value={thinking.overall} className="h-3" />
            </div>
          </div>

          {actionCount < 10 && (
            <p className="text-xs text-muted-foreground text-center">
              もっと問題を解くと精度が上がります（現在{actionCount}/10問）
            </p>
          )}
        </CardContent>
      </Card>

      {/* 注意書き */}
      <div className="p-3 rounded-lg bg-accent/50 border border-border">
        <div className="flex items-start gap-2">
          <Activity className="h-4 w-4 text-muted-foreground mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            このスコアは「正解したかどうか」ではなく「思考プロセスが正しいか」を評価しています。
            結果主義ではなく、分類と構造理解の精度を追跡します。
          </p>
        </div>
      </div>
    </div>
  )
}
