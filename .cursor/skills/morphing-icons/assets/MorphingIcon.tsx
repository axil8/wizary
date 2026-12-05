// React wrapper over morph.js (no animation library needed). Copy both files into the project.
//   <MorphingIcon icon={open ? 'cross' : 'menu'} size={20} />
//   <MorphingIcon icon="arrow-right" dir="rtl" />   // mirrors by rotating to arrow-left
import { useEffect, useRef } from 'react'
import { mountMorphingIcon, forDir } from './morph.js'

type Props = { icon: string; size?: number; stroke?: number; dir?: 'ltr' | 'rtl'; animate?: boolean; className?: string }

export function MorphingIcon({ icon, size = 16, stroke = 1.5, dir = 'ltr', animate = true, className }: Props) {
  const host = useRef<HTMLSpanElement>(null)
  const inst = useRef<ReturnType<typeof mountMorphingIcon> | null>(null)
  const name = forDir(icon, dir)

  useEffect(() => {
    if (!host.current) return
    inst.current = mountMorphingIcon(host.current, { icon: name, size, stroke })
    return () => { inst.current?.destroy(); inst.current = null }
  }, [size, stroke]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (inst.current && inst.current.icon !== name) inst.current.set(name, { animate })
  }, [name, animate])

  return <span ref={host} className={className} style={{ display: 'inline-flex' }} />
}
