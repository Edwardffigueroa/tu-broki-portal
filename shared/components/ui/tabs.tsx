'use client'

import * as React from 'react'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/components/ui/button'

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn('flex flex-col gap-2', className)}
      {...props}
    />
  )
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        'bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]',
        className,
      )}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "data-[state=active]:bg-background dark:data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 text-foreground dark:text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn('flex-1 outline-none', className)}
      {...props}
    />
  )
}

function ScrollableTabsList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  const listRef = React.useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = React.useState(false)
  const [canScrollRight, setCanScrollRight] = React.useState(false)

  const updateScrollState = React.useEffectEvent(() => {
    const el = listRef.current
    if (!el) return
    const { scrollLeft, scrollWidth, clientWidth } = el
    setCanScrollLeft(scrollLeft > 1)
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1)
  })

  React.useEffect(() => {
    const el = listRef.current
    if (!el) return

    updateScrollState()

    const resizeObserver = new ResizeObserver(() => updateScrollState())
    resizeObserver.observe(el)

    el.addEventListener('scroll', updateScrollState, { passive: true })

    const mutationObserver = new MutationObserver(() => {
      updateScrollState()
      const active = el.querySelector<HTMLElement>('[data-state="active"]')
      active?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
    })
    mutationObserver.observe(el, {
      attributes: true,
      attributeFilter: ['data-state'],
      subtree: true,
      childList: true,
    })

    return () => {
      resizeObserver.disconnect()
      mutationObserver.disconnect()
      el.removeEventListener('scroll', updateScrollState)
    }
  }, [])

  const scrollByDirection = (direction: 'left' | 'right') => {
    const el = listRef.current
    if (!el) return
    const amount = Math.max(el.clientWidth * 0.6, 120)
    el.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    })
  }

  return (
    <div data-slot="scrollable-tabs-list" className="relative w-full min-w-0">
      {canScrollLeft ? (
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center rounded-l-lg bg-linear-to-r from-muted from-60% to-transparent pr-6 pl-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="pointer-events-auto size-7 text-muted-foreground hover:bg-background/80"
            aria-label="Ver pestañas anteriores"
            onClick={() => scrollByDirection('left')}
          >
            <ChevronLeft />
          </Button>
        </div>
      ) : null}

      <TabsList
        ref={listRef}
        className={cn(
          'h-auto min-h-9 w-full min-w-0 justify-start overflow-x-auto',
          '[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          '**:data-[slot=tabs-trigger]:flex-none',
          className,
        )}
        {...props}
      >
        {children}
      </TabsList>

      {canScrollRight ? (
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex items-center rounded-r-lg bg-linear-to-l from-muted from-60% to-transparent pl-6 pr-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="pointer-events-auto size-7 text-muted-foreground hover:bg-background/80"
            aria-label="Ver más pestañas"
            onClick={() => scrollByDirection('right')}
          >
            <ChevronRight />
          </Button>
        </div>
      ) : null}
    </div>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, ScrollableTabsList }
