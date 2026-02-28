import React from 'react'

interface ChipProps {
  label: string
  active?: boolean
  onClick?: () => void
  count?: number
}

export const Chip: React.FC<ChipProps> = ({ label, active = false, onClick, count }) => {
  return (
    <button
      onClick={onClick}
      className={`
        w-full group flex items-center justify-between px-4 py-3 rounded-2xl text-sm transition-all duration-300 border
        ${
          active
            ? 'bg-rose-600/10 border-rose-500/50 text-rose-500 font-bold shadow-[0_0_20px_rgba(225,29,72,0.05)]'
            : 'bg-transparent border-transparent text-rose-100/40 hover:bg-rose-950/20 hover:text-rose-200'
        }
      `}
    >
      <div className="flex items-center gap-3">
        {active && <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />}
        {!active && (
          <div className="w-1.5 h-1.5 rounded-full bg-rose-900/40 group-hover:bg-rose-700 transition-colors" />
        )}
        <span className="uppercase tracking-[0.1em]">{label}</span>
      </div>
      {count !== undefined && (
        <span
          className={`text-[10px] px-2 py-0.5 rounded-md ${active ? 'bg-rose-500 text-white' : 'bg-rose-950/40 text-rose-800'}`}
        >
          {count}
        </span>
      )}
    </button>
  )
}
