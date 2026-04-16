'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RangeVisualizer } from './range-visualizer'
import { MediumHandTrainer } from './medium-hand-trainer'
import { StructureMode } from './structure-mode'
import { BinaryTrainer } from './binary-trainer'
import { MentalTracker } from './mental-tracker'
import { PokerChat } from './poker-chat'
import { Crosshair, Brain, Eye, Swords, Activity, MessageSquare, Spade } from 'lucide-react'

const tabs = [
  { id: 'range', label: 'レンジ', icon: Crosshair },
  { id: 'medium', label: '中間', icon: Brain },
  { id: 'structure', label: '構造', icon: Eye },
  { id: 'binary', label: '二択', icon: Swords },
  { id: 'chat', label: 'コーチ', icon: MessageSquare },
  { id: 'mental', label: '状態', icon: Activity },
] as const

type TabId = (typeof tabs)[number]['id']

export function PokerApp() {
  const [activeTab, setActiveTab] = useState<TabId>('range')

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2">
            <Spade className="h-5 w-5 text-primary" />
            <h1 className="text-base font-bold text-foreground">Poker Trainer</h1>
            <span className="text-xs text-muted-foreground hidden sm:inline">— 思考を矯正する</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-4">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabId)}>
          <TabsList className="grid w-full grid-cols-6 mb-4">
            {tabs.map(({ id, label, icon: Icon }) => (
              <TabsTrigger key={id} value={id} className="flex items-center gap-1 text-[11px] sm:text-sm px-1">
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="range"><RangeVisualizer /></TabsContent>
          <TabsContent value="medium"><MediumHandTrainer /></TabsContent>
          <TabsContent value="structure"><StructureMode /></TabsContent>
          <TabsContent value="binary"><BinaryTrainer /></TabsContent>
          <TabsContent value="chat"><PokerChat /></TabsContent>
          <TabsContent value="mental"><MentalTracker /></TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
