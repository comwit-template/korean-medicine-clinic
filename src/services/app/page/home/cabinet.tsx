'use client'

import { useState, type CSSProperties } from 'react'
import { Button } from '@/lib/components/ui/button'
import { TODAY, type Cabinet as Content, type Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { nameplate, wordmark } from '@/services/app/_components'
import css from './cabinet.module.css'

type Side = Content['wide']
type Place = Content['name']
type Drawer = Content['drawers'][number]

/** 칸 하나의 자리와 크기를 약장 사진에 대한 비율로 바꾼다. */
function box({ xs, ys }: Side, { col, row }: Place['wide']) {
  const [x, y, right, bottom] = [xs[col], ys[row], xs[col + 1], ys[row + 1]].map((value) => value / 100)
  return { x, y, w: right - x, h: bottom - y }
}
function place({ wide, tall }: Content, spot: Place): CSSProperties {
  const [w, t] = [box(wide, spot.wide), box(tall, spot.tall)]
  return {
    '--wx': w.x, '--wy': w.y, '--ww': w.w, '--wh': w.h, '--tx': t.x, '--ty': t.y, '--tw': t.w, '--th': t.h,
    '--wide-photo': wide.image ? `url("${wide.image.url}")` : 'none',
    '--tall-photo': tall.image ? `url("${tall.image.url}")` : 'none',
  } as CSSProperties
}
const drawerImage = (clinic: Clinic, id: string) =>
  id === TODAY ? clinic.cabinet.todayImage : clinic.treatments.find((item) => item.id === id)!.image

/** 하얀 약장. 이름표가 붙은 서랍이 메뉴고 한 번에 하나만 열린다. */
export function Cabinet({ clinic, open, onOpen }: { clinic: Clinic; open: string; onOpen(id: string): void }) {
  const { cabinet } = clinic
  const [first, setFirst] = useState(true)
  const drawn = !cabinet.wide.image || !cabinet.tall.image
  return (
    <div className={css.frame}>
      <div className={css.photo}>
        <Photo cabinet={cabinet} />
        <div className={css.drawer} style={place(cabinet, cabinet.name)}>
          <h1 className={cn(css.plate, css.name, nameplate, wordmark)}>
            {clinic.name}
            <span className="sr-only"> {clinic.koreanName}</span>
          </h1>
        </div>
        {cabinet.drawers.map((drawer) => (
          <Front
            key={drawer.opens}
            drawer={drawer}
            style={place(cabinet, drawer)}
            image={drawerImage(clinic, drawer.opens)}
            open={drawer.opens === open}
            first={first}
            drawn={drawn}
            onOpen={() => {
              setFirst(false)
              onOpen(drawer.opens)
            }}
          />
        ))}
      </div>
    </div>
  )
}

function Front({ drawer, style, image, open, first, drawn, onOpen }: { drawer: Drawer; style: CSSProperties; image: ReturnType<typeof drawerImage>; open: boolean; first: boolean; drawn: boolean; onOpen(): void }) {
  return (
    <div className={css.drawer} style={style} data-open={open} data-first={first}>
      <span aria-hidden="true" className={css.hole} />
      <span aria-hidden="true" className={css.cast} />
      <div className={css.scene}>
        <span aria-hidden="true" className={css.tray}>
          <span className={css.fill}>
            <img src={image.thumb ?? image.url} width={image.width} height={image.height} alt="" />
          </span>
        </span>
        {/* 앞면은 사진에서 잘라 온 그림이라 단추의 모양을 쓰지 않는다. */}
        <Button type="button" variant="plain" size="none" className={css.front} data-drawn={drawn} aria-expanded={open} aria-controls="drawer-note" onClick={onOpen}>
          <span className={cn(css.plate, nameplate)}>{drawer.label}</span>
          {drawn ? <span aria-hidden="true" className={css.knob} style={{ left: '50%', top: '74%' }} /> : null}
        </Button>
      </div>
    </div>
  )
}

/** 약장 사진. 아직 없으면 금과 손잡이만 그린다. */
function Photo({ cabinet: { wide, tall } }: { cabinet: Content }) {
  if (wide.image && tall.image)
    return (
      <picture>
        <source media="(min-width: 768px) and (min-aspect-ratio: 1/1)" srcSet={wide.image.url} width={wide.image.width} height={wide.image.height} />
        <img src={tall.image.url} width={tall.image.width} height={tall.image.height} alt="" fetchPriority="high" />
      </picture>
    )
  return (
    <div aria-hidden="true">
      {[{ side: wide, only: css.wideOnly }, { side: tall, only: css.tallOnly }].map(({ side: { xs, ys }, only }) => (
        <div key={only} className={only}>
          {xs.slice(1, -1).map((at) => <span key={at} className={css.vertical} style={{ '--at': at } as CSSProperties} />)}
          {ys.slice(1, -1).map((at) => <span key={at} className={css.horizontal} style={{ '--at': at } as CSSProperties} />)}
          {ys.slice(1).flatMap((bottom, row) =>
            xs.slice(1).map((right, col) => (
              <span key={`${col}:${row}`} className={css.knob} style={{ left: `${(xs[col] + right) / 2}%`, top: `${ys[row] + (bottom - ys[row]) * 0.74}%` }} />
            )),
          )}
        </div>
      ))}
    </div>
  )
}
