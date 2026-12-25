'use client'

import type { Clinic } from '@/lib/clinic'
import { container, Photo, sectionTitle } from '@/services/app/_components'
import { cn } from '@/lib/utils'

/** 약장처럼 칸을 나눈 사진들. 첫 칸은 제목이다. 일곱 장이면 네 칸 두 줄이 꼭 찬다. */
export function ToolGrid({ tools: { title, items } }: { tools: Clinic['tools'] }) {
  if (!items.length) return null
  return (
    <section className={cn(container, 'pt-24 md:pt-40')}>
      <ul className="grid grid-cols-2 border-t border-l border-border md:grid-cols-4">
        <li className="flex border-r border-b border-border p-4 md:p-7"><h2 className={cn(sectionTitle, 'mt-auto')}>{title}</h2></li>
        {items.map(({ name, text, image }) => (
          <li key={name} className="border-r border-b border-border">
            <Photo image={image} alt={name} sizes="(min-width: 768px) 25vw, 50vw" className="aspect-square w-full" />
            <div className="px-4 pt-3 pb-5 md:px-5 md:pt-4 md:pb-6">
              <h3 className="font-serif text-title-md">{name}</h3>
              <p className="mt-1 text-body-sm text-pretty text-soft-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
