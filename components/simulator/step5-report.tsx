'use client'

import { useRef, useState } from 'react'
import type { CompanyInfo, BusinessOperations, AIApplicationPattern, ProfitImpact } from '@/lib/simulator-types'
import { formatCurrency } from '@/lib/simulator-calculations'
import { INDUSTRIES } from '@/lib/simulator-types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  FileText,
  Download,
  Share2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Lightbulb,
  Target,
  Clock,
  ArrowRight,
  Sparkles,
  Building2,
  Users,
  Calendar,
  Zap,
  Loader2,
} from 'lucide-react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

interface Step5Props {
  companyInfo: CompanyInfo
  businessOperations: BusinessOperations
  patterns: AIApplicationPattern[]
  profitImpact: ProfitImpact
}

export function Step5Report({
  companyInfo,
  businessOperations,
  patterns,
  profitImpact,
}: Step5Props) {
  const reportRef = useRef<HTMLDivElement>(null)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const topPatterns = patterns.filter((p) => p.priority === 'high').slice(0, 3)
  const industryLabel = INDUSTRIES.find((i) => i.value === companyInfo.industry)?.label || companyInfo.industry

  // 部門別インパクトデータ
  const departmentImpact = businessOperations.departments.map((dept) => {
    const deptPatterns = patterns.filter((p) => p.department === dept.name)
    const totalSavings = deptPatterns.reduce((sum, p) => sum + p.expectedSavings, 0)
    return {
      name: dept.name,
      value: totalSavings * 12,
      fill: 'var(--color-chart-1)',
    }
  }).filter((d) => d.value > 0).sort((a, b) => b.value - a.value)

  // レーダーチャートデータ
  const roiEfficiency = profitImpact.roiMonths === -1 ? 0 : Math.min(100, (36 - profitImpact.roiMonths) / 36 * 100)
  const radarData = [
    { subject: 'コスト削減', value: Math.min(100, profitImpact.costReduction / 10000000 * 100), fullMark: 100 },
    { subject: '売上向上', value: Math.min(100, profitImpact.revenueIncrease / companyInfo.annualRevenue * 1000), fullMark: 100 },
    { subject: 'ROI効率', value: roiEfficiency, fullMark: 100 },
    { subject: '業務効率化', value: Math.min(100, patterns.length * 10), fullMark: 100 },
    { subject: '競争力向上', value: 75, fullMark: 100 },
  ]

  const chartConfig = {
    value: {
      label: '金額',
    },
  }

  const currentDate = new Date().toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return
    
    setIsGeneratingPDF(true)
    
    try {
      const element = reportRef.current
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#09090b', // dark background
      })
      
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })
      
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgWidth = canvas.width
      const imgHeight = canvas.height
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight)
      const imgX = (pdfWidth - imgWidth * ratio) / 2
      
      // Calculate how many pages we need
      const scaledHeight = imgHeight * ratio
      const pageHeight = pdfHeight
      let heightLeft = scaledHeight
      let position = 0
      
      // First page
      pdf.addImage(imgData, 'PNG', imgX, position, imgWidth * ratio, scaledHeight)
      heightLeft -= pageHeight
      
      // Additional pages if needed
      while (heightLeft > 0) {
        position = heightLeft - scaledHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', imgX, position, imgWidth * ratio, scaledHeight)
        heightLeft -= pageHeight
      }
      
      pdf.save(`AI利益インパクトレポート_${currentDate}.pdf`)
    } catch (error) {
      console.error('PDF generation failed:', error)
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* レポートヘッダー（PDF外） */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            AI利益インパクト・レポート
          </h2>
          <p className="text-muted-foreground flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            {currentDate} 作成
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="border-border text-foreground hover:bg-secondary bg-transparent" 
            onClick={handleDownloadPDF}
            disabled={isGeneratingPDF}
          >
            {isGeneratingPDF ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            {isGeneratingPDF ? 'PDF生成中...' : 'PDFをダウンロード'}
          </Button>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Share2 className="h-4 w-4 mr-2" />
            共有
          </Button>
        </div>
      </div>

      {/* PDF出力対象エリア */}
      <div ref={reportRef} className="space-y-8 bg-background p-4 -m-4">
        {/* PDFヘッダー */}
        <div className="text-center pb-4 border-b border-border">
          <h1 className="text-2xl font-bold text-foreground">AI利益インパクト・レポート</h1>
          <p className="text-sm text-muted-foreground mt-1">{currentDate} 作成</p>
        </div>

        {/* 会社概要 */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              診断対象企業
            </CardTitle>
          </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="p-3 rounded-lg bg-secondary">
              <p className="text-xs text-muted-foreground">業種</p>
              <p className="font-medium text-foreground">{industryLabel}</p>
            </div>
            <div className="p-3 rounded-lg bg-secondary">
              <p className="text-xs text-muted-foreground">従業員数</p>
              <p className="font-medium text-foreground flex items-center gap-1">
                <Users className="h-4 w-4 text-primary" />
                {companyInfo.employeeCount}名
              </p>
            </div>
            <div className="p-3 rounded-lg bg-secondary">
              <p className="text-xs text-muted-foreground">年商</p>
              <p className="font-medium text-foreground">{formatCurrency(companyInfo.annualRevenue)}</p>
            </div>
            <div className="p-3 rounded-lg bg-secondary">
              <p className="text-xs text-muted-foreground">営業利益率</p>
              <p className="font-medium text-foreground">{(companyInfo.operatingMarginRate * 100).toFixed(1)}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* エグゼクティブサマリー */}
      <Card className="bg-primary/5 border-primary">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            エグゼクティブサマリー
          </CardTitle>
          <CardDescription className="text-muted-foreground">経営判断のための重要指標</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center p-6 rounded-xl bg-card border border-border">
              <p className="text-sm text-muted-foreground mb-2">年間利益増加額</p>
              <p className="text-4xl font-bold text-primary">
                {formatCurrency(profitImpact.netProfitIncrease)}
              </p>
              <Badge className="mt-2 bg-chart-5 text-background">
                +{companyInfo.annualRevenue * companyInfo.operatingMarginRate > 0
                  ? ((profitImpact.netProfitIncrease / (companyInfo.annualRevenue * companyInfo.operatingMarginRate)) * 100).toFixed(1)
                  : '∞'}% 改善
              </Badge>
            </div>
            <div className="text-center p-6 rounded-xl bg-card border border-border">
              <p className="text-sm text-muted-foreground mb-2">投資回収期間</p>
              <p className="text-4xl font-bold text-chart-2 flex items-center justify-center gap-2">
                <Clock className="h-8 w-8" />
                {profitImpact.roiMonths === -1 ? '回収不可' : `${profitImpact.roiMonths}ヶ月`}
              </p>
              {profitImpact.roiMonths > 0 && profitImpact.roiMonths <= 12 && (
                <Badge className="mt-2 bg-chart-5 text-background">
                  1年以内に回収
                </Badge>
              )}
              {profitImpact.roiMonths === -1 && (
                <Badge className="mt-2 bg-destructive text-destructive-foreground">
                  要見直し
                </Badge>
              )}
            </div>
            <div className="text-center p-6 rounded-xl bg-card border border-border">
              <p className="text-sm text-muted-foreground mb-2">AI活用パターン</p>
              <p className="text-4xl font-bold text-chart-1 flex items-center justify-center gap-2">
                <Zap className="h-8 w-8" />
                {patterns.length}件
              </p>
              <Badge className="mt-2 bg-chart-1 text-foreground">
                高優先度: {patterns.filter(p => p.priority === 'high').length}件
              </Badge>
            </div>
          </div>

          {/* レーダーチャート */}
          <div className="pt-4">
            <p className="text-sm font-medium text-foreground mb-4 text-center">AI導入効果の総合評価</p>
            <ChartContainer config={chartConfig} className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--color-border)" />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fill: 'var(--color-foreground)', fontSize: 12 }}
                  />
                  <PolarRadiusAxis 
                    angle={30} 
                    domain={[0, 100]}
                    tick={{ fill: 'var(--color-muted-foreground)', fontSize: 10 }}
                  />
                  <Radar
                    name="効果スコア"
                    dataKey="value"
                    stroke="var(--color-primary)"
                    fill="var(--color-primary)"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>

      {/* 部門別インパクト */}
      {departmentImpact.length > 0 && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              部門別年間インパクト
            </CardTitle>
            <CardDescription className="text-muted-foreground">各部門のAI活用による効果</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentImpact} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis
                    type="number"
                    tickFormatter={(value) => `${(value / 10000).toFixed(0)}万円`}
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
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
                    {departmentImpact.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={`var(--color-chart-${(index % 5) + 1})`}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {/* 優先度の高いアクション */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <Target className="h-5 w-5 text-chart-1" />
            今すぐ取り組むべきAI活用
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            最も効果が高いと予測される施策トップ3
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {topPatterns.map((pattern, index) => (
            <div
              key={`${pattern.department}-${pattern.category}`}
              className="flex items-center gap-4 p-4 rounded-lg bg-secondary"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-primary-foreground font-bold">
                {index + 1}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-foreground">{pattern.category}</span>
                  <Badge variant="outline" className="text-xs border-border text-muted-foreground">
                    {pattern.department}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  月間{pattern.currentHours}時間の工数を{Math.round(pattern.aiReplacementRate * 100)}%効率化
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-chart-2">
                  {formatCurrency(pattern.expectedSavings * 12)}
                </p>
                <p className="text-xs text-muted-foreground">年間削減</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* AI生成コメント */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-chart-3" />
              推奨アクション
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-chart-5 mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">
                <strong>{topPatterns[0]?.category || '情報生成系'}</strong>のAI活用を最優先で開始してください。
                最も短期間で効果を実感できます。
              </p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-chart-5 mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">
                まずは小規模なパイロットプロジェクトから開始し、
                成功事例を社内で共有することを推奨します。
              </p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-chart-5 mt-0.5 shrink-0" />
              <p className="text-sm text-foreground">
                {profitImpact.roiMonths === -1
                  ? 'AI活用パターンの調整により投資回収が可能になります。前のステップで代替率を見直してください。'
                  : `${profitImpact.roiMonths}ヶ月で投資回収が見込めるため、早期の意思決定が競争優位性につながります。`}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-chart-3" />
              機会損失リスク
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-sm text-foreground">
                AI導入を1年遅らせた場合の機会損失：
              </p>
              <p className="text-2xl font-bold text-destructive mt-2">
                {formatCurrency(profitImpact.netProfitIncrease)}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              競合他社がAIを活用し始めている中、導入の遅れは
              市場シェアの低下や人材獲得競争での劣位につながる可能性があります。
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 次のステップ */}
      <Card className="bg-primary/10 border-primary">
        <CardHeader>
          <CardTitle className="text-foreground flex items-center gap-2">
            <ArrowRight className="h-5 w-5 text-primary" />
            次のステップ
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-4 rounded-lg bg-card border border-border">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                  1
                </div>
                <span className="font-medium text-foreground">詳細診断</span>
              </div>
              <p className="text-sm text-muted-foreground">
                専門コンサルタントによる詳細なAI活用診断を受ける
              </p>
            </div>
            <div className="p-4 rounded-lg bg-card border border-border">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                  2
                </div>
                <span className="font-medium text-foreground">PoC実施</span>
              </div>
              <p className="text-sm text-muted-foreground">
                優先度の高い領域でパイロットプロジェクトを実施
              </p>
            </div>
            <div className="p-4 rounded-lg bg-card border border-border">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
                  3
                </div>
                <span className="font-medium text-foreground">本格導入</span>
              </div>
              <p className="text-sm text-muted-foreground">
                成功事例を基に全社展開のロードマップを策定
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

        {/* PDF内フッター */}
        <div className="text-center text-sm text-muted-foreground pt-4 border-t border-border">
          <p>
            本レポートはシミュレーションに基づく概算値です。
            実際の効果は導入方法や運用状況により異なります。
          </p>
        </div>
      </div>
      {/* PDF出力対象エリア終了 */}

      <Separator className="bg-border" />

      {/* フッター */}
      <div className="text-center text-sm text-muted-foreground">
        <p>
          本レポートはシミュレーションに基づく概算値です。
          実際の効果は導入方法や運用状況により異なります。
        </p>
        <p className="mt-2">
          詳細な診断・導入支援については専門家にご相談ください。
        </p>
      </div>
    </div>
  )
}
