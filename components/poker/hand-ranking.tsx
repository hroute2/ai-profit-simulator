'use client'

import { HAND_RANKINGS } from '@/lib/poker-logic'
import { CardGroup } from './playing-card'
import { Badge } from '@/components/ui/badge'

export function HandRanking() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold mb-1">ハンドランキング</h2>
        <p className="text-sm text-muted-foreground">
          テキサスホールデムの役一覧。上から強い順に表示。
        </p>
      </div>

      <div className="grid gap-3">
        {HAND_RANKINGS.map((hand, index) => (
          <div
            key={hand.rank}
            className="flex items-center gap-4 p-4 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
          >
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-bold text-primary">{index + 1}</span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-foreground">{hand.name}</span>
                <Badge variant="outline" className="text-xs font-mono">
                  {hand.nameEn}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{hand.description}</p>
            </div>

            <div className="flex-shrink-0">
              <CardGroup cards={hand.example} size="sm" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
