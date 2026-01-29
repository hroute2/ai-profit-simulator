'use client'

import type { ProfitImpact, CompanyInfo } from '@/lib/simulator-types'
import { formatCurrency } from '@/lib/simulator-calculations'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Clock,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  Legend,
  Tooltip,
} from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

interface Step4Props {
  companyInfo: CompanyInfo
  profitImpact: ProfitImpact
}

export function Step4ProfitImpact({ companyInfo, profitImpact }: Step4Props) {
  const barChartData = [
    {
      name: 'コスト削減',
      value: profitImpact.costReduction,
      fill: 'var(--color-chart-2)',
    },
    {
      name: '粗利改善',
      value: profitImpact.grossProfitImprovement,
      fill: 'var(--color-chart-1)',
    },
    {
      name: '導入コスト',
      value: -profitImpact.implementationCost,
      fill: 'var(--color-destructive)',
    },
    {
      name: '純利益増加',
      value: profitImpact.netProfitIncrease,
      fill: 'var(--color-chart-5)',
    },
  ]

  const pieChartData = [
    {
      name: 'コスト削減効果',
      value: profitImpact.costReduction,
      fill: 'var(--color-chart-2)',
    },
    {
      name: '売上増加による粗利改善',
      value: profitImpact.grossProfitImprovement,
      fill: 'var(--color-chart-1)',
    },
  ]

  const chartConfig = {
    value: {
      label: '金額',
    },
    costReduction: {
      label: 'コスト削減',
      color: 'var(--color-chart-2)',
    },
    grossProfitImprovement: {
      label: '粗利改善',
      color: 'var(--color-chart-1)',
    },
    implementationCost: {
      label: '導入コスト',
      color: 'var(--color-destructive)',
    },
    netProfitIncrease: {
      label: '純利益増加',
      color: 'var(--color-chart-5)',
    },
  }

  const roiProgress = Math.min(
    100,
    (12 / (profitImpact.roiMonths || 12)) * 100
  )

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">利益インパクト算出</h2>
        <p className="text-muted-foreground">
          AI導入による年間の利益インパクトを算出しました。
        </p>
      </div>

      {/* メインKPI */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card border-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-chart-2/10 rounded-bl-full" />
          <CardHeader className="pb-2">
            <CardDescription className="text-muted-foreground flex items-center gap-1">
              <TrendingDown className="h-4 w-4" />
              年間コスト削減
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-chart-2">
              {formatCurrency(profitImpact.costReduction)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              工数削減 × 人件費
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-chart-1/10 rounded-bl-full" />
          <CardHeader className="pb-2">
            <CardDescription className="text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              売上増加効果
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-chart-1">
              {formatCurrency(profitImpact.revenueIncrease)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              生産性向上による売上UP
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-destructive/10 rounded-bl-full" />
          <CardHeader className="pb-2">
            <CardDescription className="text-muted-foreground flex items-center gap-1">
              <DollarSign className="h-4 w-4" />
              AI導入コスト
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-destructive">
              {formatCurrency(profitImpact.implementationCost)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              ライセンス + 初期導入費
            </p>
          </CardContent>
        </Card>

        <Card className="bg-primary/10 border-primary relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/20 rounded-bl-full" />
          <CardHeader className="pb-2">
            <CardDescription className="text-foreground flex items-center gap-1">
              <Sparkles className="h-4 w-4 text-primary" />
              年間純利益増加
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">
              {formatCurrency(profitImpact.netProfitIncrease)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              削減 + 粗利改善 - コスト
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ROI回収期間 */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            投資回収期間（ROI）
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            AI導入コストを何ヶ月で回収できるか
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">回収期間</span>
            <span className="text-3xl font-bold text-primary">
              {profitImpact.roiMonths === -1 ? '回収不可' : `${profitImpact.roiMonths}ヶ月`}
            </span>
          </div>
          {profitImpact.roiMonths !== -1 && (
            <>
              <Progress value={roiProgress} className="h-3" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0ヶ月</span>
                <span>12ヶ月</span>
                <span>24ヶ月</span>
                <span>36ヶ月</span>
              </div>
            </>
          )}
          {profitImpact.roiMonths > 0 && profitImpact.roiMonths <= 6 && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-chart-5/10 text-chart-5">
              <CheckCircle2 className="h-5 w-5" />
              <span className="text-sm font-medium">
                短期間での投資回収が見込めます
              </span>
            </div>
          )}
          {profitImpact.roiMonths === -1 && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-sm font-medium">
                現在の条件では投資回収が困難です。AI活用パターンを見直してください。
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* チャート */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">利益インパクト内訳</CardTitle>
            <CardDescription className="text-muted-foreground">年間ベースでの効果比較</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis
                    type="number"
                    tickFormatter={(value) =>
                      `${(value / 10000).toFixed(0)}万`
                    }
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={80}
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => formatCurrency(Number(value))}
                      />
                    }
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">効果の構成比</CardTitle>
            <CardDescription className="text-muted-foreground">コスト削減 vs 売上増加効果</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend
                    formatter={(value) => (
                      <span className="text-foreground text-sm">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Before/After比較 */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground">Before / After 比較</CardTitle>
          <CardDescription className="text-muted-foreground">AI導入前後の年間利益比較</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 py-4">
            <div className="text-center p-6 rounded-xl bg-secondary min-w-[200px]">
              <p className="text-sm text-muted-foreground mb-2">現在の営業利益</p>
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(
                  companyInfo.annualRevenue * companyInfo.operatingMarginRate
                )}
              </p>
            </div>
            <ArrowRight className="h-8 w-8 text-primary hidden md:block" />
            <div className="text-center p-6 rounded-xl bg-primary/10 border-2 border-primary min-w-[200px]">
              <p className="text-sm text-primary mb-2">AI導入後の営業利益</p>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(
                  companyInfo.annualRevenue * companyInfo.operatingMarginRate +
                    profitImpact.netProfitIncrease
                )}
              </p>
            </div>
          </div>
          <div className="text-center mt-4">
            <p className="text-sm text-muted-foreground">利益増加率</p>
            <p className="text-4xl font-bold text-chart-5">
              +
              {companyInfo.annualRevenue * companyInfo.operatingMarginRate > 0
                ? (
                    (profitImpact.netProfitIncrease /
                      (companyInfo.annualRevenue * companyInfo.operatingMarginRate)) *
                    100
                  ).toFixed(1)
                : '∞'}
              %
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
