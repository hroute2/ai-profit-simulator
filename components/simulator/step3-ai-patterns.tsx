'use client'

import React from "react"

import type { AIApplicationPattern, CompanyInfo, BusinessOperations } from '@/lib/simulator-types'
import { AI_CATEGORIES } from '@/lib/simulator-types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Slider } from '@/components/ui/slider'
import { formatCurrency } from '@/lib/simulator-calculations'
import { Sparkles, Zap, Brain, MessageSquare, Settings, Bot, TrendingUp } from 'lucide-react'

interface Step3Props {
  companyInfo: CompanyInfo
  businessOperations: BusinessOperations
  patterns: AIApplicationPattern[]
  onUpdatePatterns: (patterns: AIApplicationPattern[]) => void
}

const categoryIcons: Record<string, React.ReactNode> = {
  '情報生成系': <Sparkles className="h-5 w-5" />,
  '情報整理系': <Brain className="h-5 w-5" />,
  '対話・応答系': <MessageSquare className="h-5 w-5" />,
  '意思決定支援系': <Zap className="h-5 w-5" />,
  '自動化・半自動化系': <Settings className="h-5 w-5" />,
}

const priorityColors: Record<string, string> = {
  high: 'bg-chart-1 text-foreground',
  medium: 'bg-chart-3 text-background',
  low: 'bg-muted text-muted-foreground',
}

const priorityLabels: Record<string, string> = {
  high: '高',
  medium: '中',
  low: '低',
}

export function Step3AIPatterns({
  companyInfo,
  patterns,
  onUpdatePatterns,
}: Step3Props) {
  const updatePatternRate = (index: number, rate: number) => {
    const newPatterns = [...patterns]
    const pattern = newPatterns[index]
    const hourlyRate = companyInfo.averageMonthlySalary / 160 // 月160時間労働想定
    pattern.aiReplacementRate = rate
    pattern.expectedSavings = Math.round(
      pattern.currentHours * rate * hourlyRate
    )
    
    if (pattern.expectedSavings > 500000) pattern.priority = 'high'
    else if (pattern.expectedSavings < 100000) pattern.priority = 'low'
    else pattern.priority = 'medium'
    
    onUpdatePatterns(newPatterns)
  }

  const totalSavings = patterns.reduce((sum, p) => sum + p.expectedSavings, 0)
  const highPriorityCount = patterns.filter((p) => p.priority === 'high').length

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">AI活用パターン分析</h2>
        <p className="text-muted-foreground">
          貴社の業務に適用可能なAI活用パターンを自動分析しました。各パターンのAI代替率を調整できます。
        </p>
      </div>

      {/* サマリーカード */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardDescription className="text-muted-foreground">検出パターン数</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Bot className="h-8 w-8 text-primary" />
              <span className="text-3xl font-bold text-foreground">{patterns.length}</span>
              <span className="text-muted-foreground">件</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardDescription className="text-muted-foreground">高優先度パターン</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-8 w-8 text-chart-1" />
              <span className="text-3xl font-bold text-foreground">{highPriorityCount}</span>
              <span className="text-muted-foreground">件</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardDescription className="text-muted-foreground">月間削減効果（概算）</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-chart-2" />
              <span className="text-3xl font-bold text-foreground">
                {formatCurrency(totalSavings)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI適用カテゴリの説明 */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">AI適用カテゴリ</CardTitle>
          <CardDescription className="text-muted-foreground">業務は以下の5つのカテゴリに自動分類されます</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {AI_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-secondary"
              >
                <div className="text-primary">
                  {categoryIcons[cat.name]}
                </div>
                <div>
                  <p className="font-medium text-foreground">{cat.name}</p>
                  <p className="text-xs text-muted-foreground">{cat.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* パターン一覧 */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-foreground">検出されたAI活用パターン</h3>
        <div className="grid gap-4">
          {patterns.map((pattern, index) => (
            <Card
              key={`${pattern.department}-${pattern.category}`}
              className="bg-card border-border"
            >
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-secondary text-primary">
                      {categoryIcons[pattern.category]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-foreground">{pattern.category}</span>
                        <Badge variant="outline" className="text-xs border-border text-muted-foreground">
                          {pattern.department}
                        </Badge>
                        <Badge className={priorityColors[pattern.priority]}>
                          優先度: {priorityLabels[pattern.priority]}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        対象工数: {pattern.currentHours}時間/月
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:w-1/2">
                    <div className="w-full md:flex-1 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">AI代替率</span>
                        <span className="font-medium text-primary">
                          {Math.round(pattern.aiReplacementRate * 100)}%
                        </span>
                      </div>
                      <Slider
                        value={[pattern.aiReplacementRate * 100]}
                        onValueChange={([value]) =>
                          updatePatternRate(index, value / 100)
                        }
                        min={0}
                        max={80}
                        step={5}
                      />
                      <Progress
                        value={pattern.aiReplacementRate * 100}
                        className="h-2"
                      />
                    </div>

                    <div className="text-right md:w-32">
                      <p className="text-xs text-muted-foreground">月間削減効果</p>
                      <p className="text-lg font-bold text-chart-2">
                        {formatCurrency(pattern.expectedSavings)}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {patterns.length === 0 && (
          <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-lg">
            <Bot className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">AI活用パターンを検出できませんでした</p>
            <p className="text-sm">前のステップで部門情報を入力してください</p>
          </div>
        )}
      </div>
    </div>
  )
}
