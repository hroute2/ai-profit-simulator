'use client'

import { cn } from '@/lib/utils'
import { Check, Building2, ClipboardList, Brain, Calculator, FileText } from 'lucide-react'

interface StepProgressProps {
  currentStep: number
  totalSteps: number
}

const steps = [
  { id: 1, name: '基本情報', icon: Building2 },
  { id: 2, name: '業務実態', icon: ClipboardList },
  { id: 3, name: 'AI分析', icon: Brain },
  { id: 4, name: '利益算出', icon: Calculator },
  { id: 5, name: 'レポート', icon: FileText },
]

export function StepProgress({ currentStep }: StepProgressProps) {
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id
          const isCurrent = currentStep === step.id
          const Icon = step.icon

          return (
            <li key={step.id} className="relative flex-1">
              <div className="flex flex-col items-center">
                {/* コネクター */}
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'absolute top-5 left-1/2 w-full h-0.5 -translate-y-1/2',
                      isCompleted ? 'bg-primary' : 'bg-border'
                    )}
                    aria-hidden="true"
                  />
                )}

                {/* ステップアイコン */}
                <div
                  className={cn(
                    'relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all',
                    isCompleted
                      ? 'bg-primary border-primary'
                      : isCurrent
                      ? 'bg-primary/20 border-primary'
                      : 'bg-background border-border'
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 text-primary-foreground" />
                  ) : (
                    <Icon
                      className={cn(
                        'w-5 h-5',
                        isCurrent ? 'text-primary' : 'text-muted-foreground'
                      )}
                    />
                  )}
                </div>

                {/* ラベル */}
                <p
                  className={cn(
                    'mt-2 text-xs font-medium text-center',
                    isCurrent
                      ? 'text-primary'
                      : isCompleted
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                  )}
                >
                  {step.name}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
