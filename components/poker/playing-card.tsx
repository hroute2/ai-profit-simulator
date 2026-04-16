'use client'

import { cn } from '@/lib/utils'
import type { Card } from '@/lib/poker-types'
import { SUIT_SYMBOLS } from '@/lib/poker-logic'

interface PlayingCardProps {
  card: Card
  size?: 'sm' | 'md' | 'lg'
  faceDown?: boolean
  highlight?: boolean
  className?: string
}

const suitColorMap = {
  spades: 'text-slate-200',
  hearts: 'text-red-500',
  diamonds: 'text-blue-400',
  clubs: 'text-green-400',
}

const sizeStyles = {
  sm: 'w-10 h-14 text-xs',
  md: 'w-14 h-20 text-sm',
  lg: 'w-20 h-28 text-lg',
}

export function PlayingCard({ card, size = 'md', faceDown = false, highlight = false, className }: PlayingCardProps) {
  if (faceDown) {
    return (
      <div
        className={cn(
          sizeStyles[size],
          'rounded-lg border-2 border-border bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center',
          className
        )}
      >
        <div className="text-muted-foreground text-lg font-bold">?</div>
      </div>
    )
  }

  const suitColor = suitColorMap[card.suit]
  const symbol = SUIT_SYMBOLS[card.suit]

  return (
    <div
      className={cn(
        sizeStyles[size],
        'rounded-lg border-2 flex flex-col items-center justify-center font-bold bg-slate-900 select-none transition-all',
        highlight ? 'border-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.4)]' : 'border-slate-600',
        suitColor,
        className
      )}
    >
      <span className={cn(
        size === 'sm' && 'text-xs',
        size === 'md' && 'text-base',
        size === 'lg' && 'text-xl',
        'leading-none font-mono'
      )}>
        {card.rank}
      </span>
      <span className={cn(
        size === 'sm' && 'text-sm',
        size === 'md' && 'text-lg',
        size === 'lg' && 'text-2xl',
        'leading-none'
      )}>
        {symbol}
      </span>
    </div>
  )
}

interface CardGroupProps {
  cards: Card[]
  size?: 'sm' | 'md' | 'lg'
  label?: string
  highlightIndices?: number[]
  className?: string
}

export function CardGroup({ cards, size = 'md', label, highlightIndices = [], className }: CardGroupProps) {
  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      {label && (
        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</span>
      )}
      <div className="flex gap-1.5">
        {cards.map((card, i) => (
          <PlayingCard
            key={`${card.rank}-${card.suit}-${i}`}
            card={card}
            size={size}
            highlight={highlightIndices.includes(i)}
          />
        ))}
      </div>
    </div>
  )
}
