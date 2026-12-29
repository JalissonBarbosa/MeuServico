import type { HTMLAttributes } from 'react'

export function Cartao({ className = '', ...resto }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={`rounded-superficie border border-borda bg-white shadow-cartao ${className}`}
      {...resto}
    />
  )
}
