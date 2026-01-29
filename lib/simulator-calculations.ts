import type {
  CompanyInfo,
  BusinessOperations,
  AIApplicationPattern,
  ProfitImpact,
} from './simulator-types'
import { AI_CATEGORIES } from './simulator-types'

export function calculateAIPatterns(
  companyInfo: CompanyInfo,
  operations: BusinessOperations
): AIApplicationPattern[] {
  const patterns: AIApplicationPattern[] = []
  const hourlyRate = companyInfo.averageMonthlySalary / 160 // 月160時間労働想定

  operations.departments.forEach((dept) => {
    // 各AI活用カテゴリについてパターンを生成
    AI_CATEGORIES.forEach((category) => {
      // 部門と業務タイプに基づいて適用率を調整
      let applicabilityRate = 0.3 // ベース適用率
      
      // 部門別の調整
      if (dept.name === '営業' && category.id === 'content_generation') {
        applicabilityRate = 0.5
      } else if (dept.name === 'マーケティング' && category.id === 'content_generation') {
        applicabilityRate = 0.6
      } else if (dept.name === 'カスタマーサポート' && category.id === 'communication') {
        applicabilityRate = 0.7
      } else if (dept.name === 'バックオフィス' && category.id === 'automation') {
        applicabilityRate = 0.6
      } else if (dept.name === 'マネジメント' && category.id === 'information_processing') {
        applicabilityRate = 0.5
      }

      const currentHours = Math.round(dept.monthlyHours * dept.headcount * applicabilityRate * 0.2)
      
      if (currentHours > 10) {
        const aiReplacementRate = category.avgReplacementRate
        const expectedSavings = Math.round(currentHours * aiReplacementRate * hourlyRate)
        
        let priority: 'high' | 'medium' | 'low' = 'medium'
        if (expectedSavings > 500000) priority = 'high'
        else if (expectedSavings < 100000) priority = 'low'

        patterns.push({
          category: category.name,
          department: dept.name,
          currentHours,
          aiReplacementRate,
          expectedSavings,
          priority,
        })
      }
    })
  })

  // 優先度と削減額でソート
  return patterns.sort((a, b) => {
    if (a.priority === 'high' && b.priority !== 'high') return -1
    if (b.priority === 'high' && a.priority !== 'high') return 1
    return b.expectedSavings - a.expectedSavings
  })
}

export function calculateProfitImpact(
  companyInfo: CompanyInfo,
  patterns: AIApplicationPattern[]
): ProfitImpact {
  // コスト削減効果（年間）
  const monthlyCostReduction = patterns.reduce(
    (sum, p) => sum + p.expectedSavings,
    0
  )
  const costReduction = monthlyCostReduction * 12

  // 売上増加効果（生産性向上による）
  // 営業生産性UP: 5-10%、マーケCVR改善: 3-8%
  const salesImprovementRate = 0.05 // 保守的に5%
  const revenueIncrease = Math.round(companyInfo.annualRevenue * salesImprovementRate)

  // 粗利改善効果
  const grossProfitImprovement = Math.round(revenueIncrease * companyInfo.grossMarginRate)

  // AI導入コスト（従業員数ベースで推定）
  // 一人当たり月額3,000円×12ヶ月 + 初期導入費用
  const monthlyAICost = companyInfo.employeeCount * 3000
  const implementationCost = monthlyAICost * 12 + companyInfo.employeeCount * 10000

  // 純利益増加
  const netProfitIncrease = costReduction + grossProfitImprovement - implementationCost

  // ROI回収期間（月）
  const monthlyNetBenefit = netProfitIncrease / 12
  let roiMonths: number
  if (monthlyNetBenefit <= 0) {
    // 利益がマイナスまたはゼロの場合は回収不可として-1を返す
    roiMonths = -1
  } else {
    roiMonths = Math.ceil(implementationCost / monthlyNetBenefit)
  }

  return {
    costReduction,
    revenueIncrease,
    grossProfitImprovement,
    implementationCost,
    netProfitIncrease,
    roiMonths: roiMonths === -1 ? -1 : Math.min(roiMonths, 36), // 最大36ヶ月でキャップ、回収不可は-1
  }
}

export function formatCurrency(value: number): string {
  if (value >= 100000000) {
    return `${(value / 100000000).toFixed(1)}億円`
  } else if (value >= 10000) {
    return `${(value / 10000).toFixed(0)}万円`
  }
  return `${value.toLocaleString()}円`
}

export function formatNumber(value: number): string {
  return value.toLocaleString('ja-JP')
}
