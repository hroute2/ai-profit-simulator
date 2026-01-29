'use client'

import { useState, useCallback, useMemo } from 'react'
import type { CompanyInfo, BusinessOperations, AIApplicationPattern, ProfitImpact } from '@/lib/simulator-types'
import { calculateAIPatterns, calculateProfitImpact } from '@/lib/simulator-calculations'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { StepProgress } from './step-progress'
import { Step1CompanyInfo } from './step1-company-info'
import { Step2BusinessOperations } from './step2-business-operations'
import { Step3AIPatterns } from './step3-ai-patterns'
import { Step4ProfitImpact } from './step4-profit-impact'
import { Step5Report } from './step5-report'
import { ChevronLeft, ChevronRight, RotateCcw, Sparkles } from 'lucide-react'

const TOTAL_STEPS = 5

const initialCompanyInfo: CompanyInfo = {
  industry: '',
  employeeCount: 50,
  regularEmployeeRatio: 0.8,
  averageMonthlySalary: 400000,
  annualRevenue: 500000000,
  grossMarginRate: 0.4,
  operatingMarginRate: 0.1,
  fixedCostRatio: 0.6,
}

const initialBusinessOperations: BusinessOperations = {
  departments: [],
  bottlenecks: [],
  unoptimizedAreas: [],
}

export function Simulator() {
  const [currentStep, setCurrentStep] = useState(1)
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(initialCompanyInfo)
  const [businessOperations, setBusinessOperations] = useState<BusinessOperations>(initialBusinessOperations)
  const [aiPatterns, setAiPatterns] = useState<AIApplicationPattern[]>([])
  const [profitImpact, setProfitImpact] = useState<ProfitImpact | null>(null)

  const updateCompanyInfo = useCallback((updates: Partial<CompanyInfo>) => {
    setCompanyInfo((prev) => ({ ...prev, ...updates }))
  }, [])

  const updateBusinessOperations = useCallback((updates: Partial<BusinessOperations>) => {
    setBusinessOperations((prev) => ({ ...prev, ...updates }))
  }, [])

  const handleNext = useCallback(() => {
    if (currentStep === 2) {
      // Step 2 -> 3: AIパターンを計算
      const patterns = calculateAIPatterns(companyInfo, businessOperations)
      setAiPatterns(patterns)
    } else if (currentStep === 3) {
      // Step 3 -> 4: 利益インパクトを計算
      const impact = calculateProfitImpact(companyInfo, aiPatterns)
      setProfitImpact(impact)
    }
    setCurrentStep((prev) => Math.min(prev + 1, TOTAL_STEPS))
  }, [currentStep, companyInfo, businessOperations, aiPatterns])

  const handlePrev = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }, [])

  const handleReset = useCallback(() => {
    setCurrentStep(1)
    setCompanyInfo(initialCompanyInfo)
    setBusinessOperations(initialBusinessOperations)
    setAiPatterns([])
    setProfitImpact(null)
  }, [])

  const canProceed = useMemo(() => {
    switch (currentStep) {
      case 1:
        return (
          companyInfo.industry &&
          companyInfo.employeeCount > 0 &&
          companyInfo.averageMonthlySalary > 0 &&
          companyInfo.annualRevenue > 0
        )
      case 2:
        return businessOperations.departments.length > 0
      case 3:
        return aiPatterns.length > 0
      case 4:
        return profitImpact !== null
      default:
        return true
    }
  }, [currentStep, companyInfo, businessOperations, aiPatterns, profitImpact])

  return (
    <div className="min-h-screen bg-background">
      {/* ヘッダー */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  AI利益インパクト・シミュレーター
                </h1>
                <p className="text-sm text-muted-foreground hidden md:block">
                  60分でAI導入のROIを可視化
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="border-border text-muted-foreground hover:text-foreground bg-transparent"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              リセット
            </Button>
          </div>
          <StepProgress currentStep={currentStep} totalSteps={TOTAL_STEPS} />
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="container mx-auto px-4 py-8">
        <Card className="bg-card border-border">
          <CardContent className="p-6 md:p-8">
            {currentStep === 1 && (
              <Step1CompanyInfo
                data={companyInfo}
                onUpdate={updateCompanyInfo}
              />
            )}
            {currentStep === 2 && (
              <Step2BusinessOperations
                data={businessOperations}
                onUpdate={updateBusinessOperations}
              />
            )}
            {currentStep === 3 && (
              <Step3AIPatterns
                companyInfo={companyInfo}
                businessOperations={businessOperations}
                patterns={aiPatterns}
                onUpdatePatterns={setAiPatterns}
              />
            )}
            {currentStep === 4 && profitImpact && (
              <Step4ProfitImpact
                companyInfo={companyInfo}
                profitImpact={profitImpact}
              />
            )}
            {currentStep === 5 && profitImpact && (
              <Step5Report
                companyInfo={companyInfo}
                businessOperations={businessOperations}
                patterns={aiPatterns}
                profitImpact={profitImpact}
              />
            )}
          </CardContent>
        </Card>

        {/* ナビゲーションボタン */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 1}
            className="border-border text-foreground hover:bg-secondary disabled:opacity-50 bg-transparent"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            戻る
          </Button>

          {currentStep < TOTAL_STEPS ? (
            <Button
              onClick={handleNext}
              disabled={!canProceed}
              className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              次へ
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleReset}
              className="bg-chart-5 text-background hover:bg-chart-5/90"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              新しい診断を開始
            </Button>
          )}
        </div>
      </main>

      {/* フッター */}
      <footer className="border-t border-border py-6 mt-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>AI利益インパクト・シミュレーター</p>
          <p className="mt-1">
            AI導入の意思決定を加速させるビジネスツール
          </p>
        </div>
      </footer>
    </div>
  )
}
