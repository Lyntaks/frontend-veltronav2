import { useEffect, useRef, useState } from 'react'

export default function Reveal({ children, delay = 0, y = 12 }: { children: React.ReactNode; delay?: number; y?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      })
    }, { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms`, transform: visible ? 'translateY(0)' : `translateY(${y}px)` }}
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100' : 'opacity-0'}`}
    >
      {children}
    </div>
  )
}

