import type { ReactNode } from 'react'

export default function Modal({ open, title, children, onClose, footer }: { open: boolean; title?: string; children: ReactNode; onClose: () => void; footer?: ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative glass rounded-2xl p-5 w-full max-w-lg border border-black/10 theme-dark:border-white/15 shadow-xl anim-slide-up">
        {title ? <h3 className="text-lg font-semibold mb-3">{title}</h3> : null}
        <div className="space-y-3">
          {children}
        </div>
        {footer ? <div className="mt-4 flex justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  )
}





