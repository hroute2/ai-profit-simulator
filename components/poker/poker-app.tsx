'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HandRanking } from './hand-ranking'
import { PreflopTrainer } from './preflop-trainer'
import { HandQuiz } from './hand-quiz'
import { PotOddsTrainer } from './pot-odds-trainer'
import { Spade, BookOpen, Brain, Calculator, Crosshair } from 'lucide-react'

const tabs = [
  { id: 'preflop', label: 'プリフロップ', icon: Crosshair },
  { id: 'hand-quiz', label: 'ハンド比較', icon: Brain },
  { id: 'pot-odds', label: 'ポットオッズ', icon: Calculator },
  { id: 'ranking', label: 'ランキング', icon: BookOpen },
] as const

type TabId = (typeof tabs)[number]['id']

export function PokerApp() {
  const [activeTab, setActiveTab] = useState<TabId>('preflop')

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Spade className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                Poker Trainer
              </h1>
              <p className="text-sm text-muted-foreground hidden md:block">
                テキサスホールデム学習ツール
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabId)}>
          <TabsList className="grid w-full grid-cols-4 mb-6">
            {tabs.map(({ id, label, icon: Icon }) => (
              <TabsTrigger key={id} value={id} className="flex items-center gap-1.5 text-xs sm:text-sm">
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="preflop">
            <PreflopTrainer />
          </TabsContent>
          <TabsContent value="hand-quiz">
            <HandQuiz />
          </TabsContent>
          <TabsContent value="pot-odds">
            <PotOddsTrainer />
          </TabsContent>
          <TabsContent value="ranking">
            <HandRanking />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Poker Trainer - テキサスホールデム学習ツール</p>
        </div>
      </footer>
    </div>
  )
}
