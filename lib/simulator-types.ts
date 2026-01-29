export interface CompanyInfo {
  industry: string
  employeeCount: number
  regularEmployeeRatio: number
  averageMonthlySalary: number
  annualRevenue: number
  grossMarginRate: number
  operatingMarginRate: number
  fixedCostRatio: number
}

export interface DepartmentWorkload {
  name: string
  headcount: number
  monthlyHours: number
  mainTasks: string[]
}

export interface BusinessOperations {
  departments: DepartmentWorkload[]
  bottlenecks: string[]
  unoptimizedAreas: string[]
}

export interface AIApplicationPattern {
  category: string
  department: string
  currentHours: number
  aiReplacementRate: number
  expectedSavings: number
  priority: 'high' | 'medium' | 'low'
}

export interface ProfitImpact {
  costReduction: number
  revenueIncrease: number
  grossProfitImprovement: number
  implementationCost: number
  netProfitIncrease: number
  roiMonths: number
}

export interface SimulatorState {
  step: number
  companyInfo: CompanyInfo
  businessOperations: BusinessOperations
  aiPatterns: AIApplicationPattern[]
  profitImpact: ProfitImpact | null
}

export const INDUSTRIES = [
  { value: 'sales', label: '営業会社' },
  { value: 'marketing', label: 'マーケティング／広告' },
  { value: 'd2c_ec', label: 'D2C／EC' },
  { value: 'bpo_hr', label: 'BPO／人材' },
  { value: 'manufacturing', label: '製造' },
  { value: 'service', label: 'サービス' },
  { value: 'it', label: 'IT／ソフトウェア' },
  { value: 'consulting', label: 'コンサルティング' },
  { value: 'other', label: 'その他' },
]

export const DEPARTMENTS = [
  { value: 'sales', label: '営業' },
  { value: 'marketing', label: 'マーケティング' },
  { value: 'cs', label: 'カスタマーサポート' },
  { value: 'backoffice', label: 'バックオフィス' },
  { value: 'management', label: 'マネジメント' },
  { value: 'development', label: '開発／技術' },
]

export const AI_CATEGORIES = [
  {
    id: 'content_generation',
    name: '情報生成系',
    description: '資料作成／文章／企画／レポート',
    avgReplacementRate: 0.4,
  },
  {
    id: 'information_processing',
    name: '情報整理系',
    description: '要約／分類／議事録／分析',
    avgReplacementRate: 0.5,
  },
  {
    id: 'communication',
    name: '対話・応答系',
    description: '問い合わせ対応／社内QA',
    avgReplacementRate: 0.35,
  },
  {
    id: 'decision_support',
    name: '意思決定支援系',
    description: '判断補助／予測／シミュレーション',
    avgReplacementRate: 0.25,
  },
  {
    id: 'automation',
    name: '自動化・半自動化系',
    description: 'RPA／ワークフロー',
    avgReplacementRate: 0.6,
  },
]

export const BOTTLENECK_OPTIONS = [
  '資料作成に時間がかかりすぎる',
  '顧客対応のレスポンスが遅い',
  '情報共有が非効率',
  'データ分析に人手がかかる',
  '定型業務に追われている',
  '会議が多すぎる',
  'レポート作成が負担',
  '採用・研修コストが高い',
]

export const UNOPTIMIZED_AREAS = [
  '営業資料・提案書作成',
  '顧客メール対応',
  '社内問い合わせ対応',
  '議事録作成',
  'データ入力・整理',
  'レポート・報告書作成',
  'マーケティングコンテンツ作成',
  '採用業務（スクリーニング等）',
]
