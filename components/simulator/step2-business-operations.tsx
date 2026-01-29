'use client'

import { useState } from 'react'
import type { BusinessOperations, DepartmentWorkload } from '@/lib/simulator-types'
import { DEPARTMENTS, BOTTLENECK_OPTIONS, UNOPTIMIZED_AREAS } from '@/lib/simulator-types'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, Clock, Users, AlertTriangle, Target } from 'lucide-react'

interface Step2Props {
  data: BusinessOperations
  onUpdate: (data: Partial<BusinessOperations>) => void
}

export function Step2BusinessOperations({ data, onUpdate }: Step2Props) {
  const [newDeptName, setNewDeptName] = useState('')

  const addDepartment = () => {
    if (!newDeptName) return
    const newDept: DepartmentWorkload = {
      name: DEPARTMENTS.find((d) => d.value === newDeptName)?.label || newDeptName,
      headcount: 0,
      monthlyHours: 160,
      mainTasks: [],
    }
    onUpdate({
      departments: [...data.departments, newDept],
    })
    setNewDeptName('')
  }

  const updateDepartment = (index: number, updates: Partial<DepartmentWorkload>) => {
    const newDepts = [...data.departments]
    newDepts[index] = { ...newDepts[index], ...updates }
    onUpdate({ departments: newDepts })
  }

  const removeDepartment = (index: number) => {
    onUpdate({
      departments: data.departments.filter((_, i) => i !== index),
    })
  }

  const toggleBottleneck = (bottleneck: string) => {
    const current = data.bottlenecks
    if (current.includes(bottleneck)) {
      onUpdate({ bottlenecks: current.filter((b) => b !== bottleneck) })
    } else {
      onUpdate({ bottlenecks: [...current, bottleneck] })
    }
  }

  const toggleUnoptimized = (area: string) => {
    const current = data.unoptimizedAreas
    if (current.includes(area)) {
      onUpdate({ unoptimizedAreas: current.filter((a) => a !== area) })
    } else {
      onUpdate({ unoptimizedAreas: [...current, area] })
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">業務実態ヒアリング</h2>
        <p className="text-muted-foreground">
          各部門の人員配置と業務時間、課題を入力してください。
        </p>
      </div>

      {/* 部門別工数 */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Users className="h-5 w-5 text-primary" />
            部門別工数
          </Label>
          <div className="flex gap-2">
            <Select value={newDeptName} onValueChange={setNewDeptName}>
              <SelectTrigger className="w-[180px] bg-secondary border-border">
                <SelectValue placeholder="部門を選択" />
              </SelectTrigger>
              <SelectContent>
                {DEPARTMENTS.filter(
                  (d) => !data.departments.some((dept) => dept.name === d.label)
                ).map((dept) => (
                  <SelectItem key={dept.value} value={dept.value}>
                    {dept.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={addDepartment}
              disabled={!newDeptName}
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4 mr-1" />
              追加
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {data.departments.map((dept, index) => (
            <Card key={dept.name} className="bg-card border-border">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base text-card-foreground">{dept.name}</CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeDepartment(index)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">削除</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      人数
                    </Label>
                    <Input
                      type="number"
                      min={0}
                      value={dept.headcount || ''}
                      onChange={(e) =>
                        updateDepartment(index, {
                          headcount: parseInt(e.target.value) || 0,
                        })
                      }
                      placeholder="0"
                      className="bg-secondary border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      月間工数（h）
                    </Label>
                    <Input
                      type="number"
                      min={0}
                      max={300}
                      value={dept.monthlyHours || ''}
                      onChange={(e) =>
                        updateDepartment(index, {
                          monthlyHours: parseInt(e.target.value) || 160,
                        })
                      }
                      placeholder="160"
                      className="bg-secondary border-border"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {data.departments.length === 0 && (
          <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-lg">
            <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>部門を追加してください</p>
          </div>
        )}
      </div>

      {/* ボトルネック */}
      <div className="space-y-4">
        <Label className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <AlertTriangle className="h-5 w-5 text-chart-3" />
          現在のボトルネック
        </Label>
        <p className="text-sm text-muted-foreground">
          現在感じている課題を選択してください（複数選択可）
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {BOTTLENECK_OPTIONS.map((option) => (
            <div
              key={option}
              className="flex items-center space-x-3 p-3 rounded-lg bg-secondary border border-border hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => toggleBottleneck(option)}
            >
              <Checkbox
                id={`bottleneck-${option}`}
                checked={data.bottlenecks.includes(option)}
                onCheckedChange={() => toggleBottleneck(option)}
                className="border-muted-foreground data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <Label
                htmlFor={`bottleneck-${option}`}
                className="text-sm cursor-pointer text-foreground"
              >
                {option}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* AI未活用領域 */}
      <div className="space-y-4">
        <Label className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <Target className="h-5 w-5 text-chart-2" />
          AI未活用領域
        </Label>
        <p className="text-sm text-muted-foreground">
          AIを活用できていないと感じる業務を選択してください
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {UNOPTIMIZED_AREAS.map((area) => (
            <div
              key={area}
              className="flex items-center space-x-3 p-3 rounded-lg bg-secondary border border-border hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => toggleUnoptimized(area)}
            >
              <Checkbox
                id={`unoptimized-${area}`}
                checked={data.unoptimizedAreas.includes(area)}
                onCheckedChange={() => toggleUnoptimized(area)}
                className="border-muted-foreground data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <Label
                htmlFor={`unoptimized-${area}`}
                className="text-sm cursor-pointer text-foreground"
              >
                {area}
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
