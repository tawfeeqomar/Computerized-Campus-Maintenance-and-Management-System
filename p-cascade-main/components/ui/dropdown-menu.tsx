import * as React from 'react'
import { cn } from '@/lib/utils'

interface DropdownMenuContextValue {
  open: boolean
  setOpen: (open: boolean) => void
}

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | undefined>(undefined)

function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div className="relative">{children}</div>
    </DropdownMenuContext.Provider>
  )
}

function DropdownMenuTrigger({ children }: { children: React.ReactNode }) {
  const { open, setOpen } = React.useContext(DropdownMenuContext)!
  return <div onClick={() => setOpen(!open)}>{children}</div>
}

function DropdownMenuContent({ children, className }: { children: React.ReactNode; className?: string }) {
  const { open } = React.useContext(DropdownMenuContext)!
  if (!open) return null
  
  return (
    <div
      className={cn(
        'absolute z-50 min-w-[8rem] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg',
        className
      )}
    >
      {children}
    </div>
  )
}

function DropdownMenuItem({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'relative flex cursor-pointer select-none items-center px-2 py-1.5 text-sm outline-none',
        'hover:bg-gray-100',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem }



