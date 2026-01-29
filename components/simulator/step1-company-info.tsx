'use client'

import type { CompanyInfo } from '@/lib/simulator-types'
import { INDUSTRIES } from '@/lib/simulator-types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Building2, Users, Wallet, TrendingUp } from 'lucide-react'

interface Step1Props {
  data: CompanyInfo
  onUpdate: (data: Partial<CompanyInfo>) => void
}

export function Step1CompanyInfo({ data, onUpdate }: Step1Props) {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">基本情報入力</h2>
        <p className="text-muted-foreground">
          貴社の基本情報を入力してください。正確な情報により、より精度の高いシミュレーションが可能になります。
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* 業種 */}
        <div className="space-y-2">
          <Label htmlFor="industry" className="flex items-center gap-2 text-foreground">
            <Building2 className="h-4 w-4 text-primary" />
            業種
          </Label>
          <Select
            value={data.industry}
            onValueChange={(value) => onUpdate({ industry: value })}
          >
            <SelectTrigger id="industry" className="bg-secondary border-border">
              <SelectValue placeholder="業種を選択" />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((ind) => (
                <SelectItem key={ind.value} value={ind.value}>
                  {ind.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 従業員数 */}
        <div className="space-y-2">
          <Label htmlFor="employeeCount" className="flex items-center gap-2 text-foreground">
            <Users className="h-4 w-4 text-primary" />
            従業員数
          </Label>
          <Input
            id="employeeCount"
            type="number"
            min={1}
            max={1000}
            value={data.employeeCount || ''}
            onChange={(e) =>
              onUpdate({ employeeCount: parseInt(e.target.value) || 0 })
            }
            placeholder="例: 50"
            className="bg-secondary border-border"
          />
        </div>

        {/* 正社員比率 */}
        <div className="space-y-3">
          <Label className="flex items-center justify-between text-foreground">
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              正社員比率
            </span>
            <span className="text-primary font-medium">
              {Math.round(data.regularEmployeeRatio * 100)}%
            </span>
          </Label>
          <Slider
            value={[data.regularEmployeeRatio * 100]}
            onValueChange={([value]) =>
              onUpdate({ regularEmployeeRatio: value / 100 })
            }
            min={0}
            max={100}
            step={5}
            className="py-2"
          />
        </div>

        {/* 平均月額人件費 */}
        <div className="space-y-2">
          <Label htmlFor="avgSalary" className="flex items-center gap-2 text-foreground">
            <Wallet className="h-4 w-4 text-primary" />
            平均月額人件費（円）
          </Label>
          <Input
            id="avgSalary"
            type="number"
            min={100000}
            step={10000}
            value={data.averageMonthlySalary || ''}
            onChange={(e) =>
              onUpdate({ averageMonthlySalary: parseInt(e.target.value) || 0 })
            }
            placeholder="例: 400000"
            className="bg-secondary border-border"
          />
          <p className="text-xs text-muted-foreground">
            社会保険料等を含めた総額
          </p>
        </div>

        {/* 年商 */}
        <div className="space-y-2">
          <Label htmlFor="revenue" className="flex items-center gap-2 text-foreground">
            <TrendingUp className="h-4 w-4 text-primary" />
            年商（円）
          </Label>
          <Input
            id="revenue"
            type="number"
            min={10000000}
            step={10000000}
            value={data.annualRevenue || ''}
            onChange={(e) =>
              onUpdate({ annualRevenue: parseInt(e.target.value) || 0 })
            }
            placeholder="例: 500000000"
            className="bg-secondary border-border"
          />
          <p className="text-xs text-muted-foreground">
            直近の年間売上高
          </p>
        </div>

        {/* 粗利率 */}
        <div className="space-y-3">
          <Label className="flex items-center justify-between text-foreground">
            <span className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              粗利率
            </span>
            <span className="text-primary font-medium">
              {Math.round(data.grossMarginRate * 100)}%
            </span>
          </Label>
          <Slider
            value={[data.grossMarginRate * 100]}
            onValueChange={([value]) =>
              onUpdate({ grossMarginRate: value / 100 })
            }
            min={0}
            max={100}
            step={5}
            className="py-2"
          />
        </div>

        {/* 営業利益率 */}
        <div className="space-y-3">
          <Label className="flex items-center justify-between text-foreground">
            <span className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              営業利益率
            </span>
            <span className="text-primary font-medium">
              {Math.round(data.operatingMarginRate * 100)}%
            </span>
          </Label>
          <Slider
            value={[data.operatingMarginRate * 100]}
            onValueChange={([value]) =>
              onUpdate({ operatingMarginRate: value / 100 })
            }
            min={-10}
            max={50}
            step={1}
            className="py-2"
          />
        </div>

        {/* 固定費比率 */}
        <div className="space-y-3">
          <Label className="flex items-center justify-between text-foreground">
            <span className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" />
              固定費比率
            </span>
            <span className="text-primary font-medium">
              {Math.round(data.fixedCostRatio * 100)}%
            </span>
          </Label>
          <Slider
            value={[data.fixedCostRatio * 100]}
            onValueChange={([value]) =>
              onUpdate({ fixedCostRatio: value / 100 })
            }
            min={0}
            max={100}
            step={5}
            className="py-2"
          />
        </div>
      </div>
    </div>
  )
}
