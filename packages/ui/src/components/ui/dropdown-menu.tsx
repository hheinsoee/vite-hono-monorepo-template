import type { KeyboardEvent, ReactNode } from 'react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/utils.js'

export interface DropdownMenuItemDef {
  key: string
  label: ReactNode
  onSelect: () => void
  disabled?: boolean
  destructive?: boolean
}

export interface DropdownMenuProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  trigger: ReactNode
  items: DropdownMenuItemDef[]
  className?: string
}

export function DropdownMenu({ open, onOpenChange, trigger, items, className }: DropdownMenuProps) {
  const triggerRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useRef(`dropdown-menu-${Math.random().toString(36).slice(2)}`)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return
      }
      onOpenChange(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open, onOpenChange])

  useEffect(() => {
    if (!open) return
    const first = menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')
    first?.focus()
  }, [open])

  function focusItemAt(index: number) {
    const menuItems = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [],
    )
    if (menuItems.length === 0) return
    const clamped = ((index % menuItems.length) + menuItems.length) % menuItems.length
    menuItems[clamped]?.focus()
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const menuItems = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [],
    )
    const currentIndex = menuItems.indexOf(document.activeElement as HTMLElement)

    if (event.key === 'Escape') {
      event.preventDefault()
      onOpenChange(false)
      triggerRef.current?.querySelector<HTMLElement>('button, [tabindex]')?.focus()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      focusItemAt(currentIndex + 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      focusItemAt(currentIndex - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusItemAt(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusItemAt(menuItems.length - 1)
    }
  }

  function getMenuPosition() {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return { top: 0, left: 0 }
    return { top: rect.bottom + window.scrollY + 4, left: rect.left + window.scrollX }
  }

  const position = open ? getMenuPosition() : null

  return (
    <>
      <div
        ref={triggerRef}
        onClick={() => onOpenChange(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId.current : undefined}
      >
        {trigger}
      </div>
      {open && position
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId.current}
              role="menu"
              style={{ position: 'absolute', top: position.top, left: position.left }}
              onKeyDown={handleMenuKeyDown}
              className={cn(
                'z-50 min-w-40 overflow-hidden rounded-md border border-border bg-background p-1 shadow-md',
                className,
              )}
            >
              {items.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  aria-disabled={item.disabled}
                  disabled={item.disabled}
                  onClick={() => {
                    if (item.disabled) return
                    item.onSelect()
                    onOpenChange(false)
                  }}
                  className={cn(
                    'flex w-full items-center rounded-sm px-2 py-1.5 text-left text-sm outline-none transition-colors duration-(--duration-fast) hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground disabled:pointer-events-none disabled:opacity-50',
                    item.destructive && 'text-danger hover:bg-danger/10 focus:bg-danger/10',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
