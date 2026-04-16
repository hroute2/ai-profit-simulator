'use client'

import { cn } from '@/lib/utils'
import type { Card, Rank, Suit } from '@/lib/poker-types'
import { SUIT_SYMBOLS, RANKS, SUITS } from '@/lib/board-analysis'

const suitColorMap: Record<Suit, string> = {
  spades: 'text-slate-200',
  hearts: 'text-red-500',
  diamonds: 'text-blue-400',
  clubs: 'text-green-400',
}

interface PlayingCardProps {
  card: Card
  size?: 'sm' | 'md' | 'lg'
  highlight?: boolean
  onClick?: () => void
  className?: string
}

const sizeStyles = {
  sm: 'w-9 h-13 text-xs',
  md: 'w-12 h-17 text-sm',
  lg: 'w-16 h-22 text-base',
}

export function PlayingCard({ card, size = 'md', highlight = false, onClick, className }: PlayingCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        sizeStyles[size],
        'rounded-md border-2 flex flex-col items-center justify-center font-bold bg-slate-900 select-none transition-all',
        highlight ? 'border-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.4)]' : 'border-slate-600',
        onClick && 'cursor-pointer hover:border-primary/50 active:scale-95',
        !onClick && 'cursor-default',
        suitColorMap[card.suit],
        className,
      )}
    >
      <span className="leading-none font-mono">{card.rank}</span>
      <span className={cn(size === 'sm' ? 'text-sm' : size === 'md' ? 'text-base' : 'text-xl', 'leading-none')}>
        {SUIT_SYMBOLS[card.suit]}
      </span>
    </button>
  )
}

export function CardGroup({ cards, size = 'md', label, className }: {
  cards: Card[]
  size?: 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      {label && <span className="text-xs text-muted-foreground font-medium">{label}</span>}
      <div className="flex gap-1">
        {cards.map((card, i) => (
          <PlayingCard key={`${card.rank}${card.suit}${i}`} card={card} size={size} />
        ))}
      </div>
    </div>
  )
}

// ボード入力用カードピッカー
interface CardPickerProps {
  selectedCards: Card[]
  maxCards: number
  onToggle: (card: Card) => void
  excludeCards?: Card[]
}

export function CardPicker({ selectedCards, maxCards, onToggle, excludeCards = [] }: CardPickerProps) {
  const isSelected = (card: Card) =>
    selectedCards.some(c => c.rank === card.rank && c.suit === card.suit)

  const isExcluded = (card: Card) =>
    excludeCards.some(c => c.rank === card.rank && c.suit === card.suit)

  const canAdd = selectedCards.length < maxCards

  return (
    <div className="space-y-1">
      {SUITS.map(suit => (
        <div key={suit} className="flex gap-0.5 justify-center flex-wrap">
          {RANKS.map(rank => {
            const card: Card = { rank, suit }
            const selected = isSelected(card)
            const excluded = isExcluded(card)
            const disabled = excluded || (!selected && !canAdd)

            return (
              <button
                key={`${rank}${suit}`}
                type="button"
                onClick={() => !disabled && onToggle(card)}
                disabled={disabled}
                className={cn(
                  'w-7 h-9 rounded text-xs font-bold flex flex-col items-center justify-center transition-all',
                  selected
                    ? 'bg-primary text-primary-foreground border-2 border-primary'
                    : excluded
                    ? 'bg-muted/30 text-muted-foreground/30 cursor-not-allowed border border-transparent'
                    : disabled
                    ? 'bg-muted/50 text-muted-foreground/50 cursor-not-allowed border border-transparent'
                    : 'bg-slate-800 border border-slate-600 cursor-pointer hover:border-primary/50',
                  suitColorMap[suit],
                  selected && '!text-primary-foreground',
                )}
              >
                <span className="leading-none text-[10px]">{rank}</span>
                <span className="leading-none text-[10px]">{SUIT_SYMBOLS[suit]}</span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
