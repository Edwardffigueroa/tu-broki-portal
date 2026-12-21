'use client'

import { formatDistanceToNowStrict } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import type { PortalNotification } from '@/shared/schemas/notifications'
import { useNotifications } from '@/web/use-queries/hooks/use-notifications'
import { usePortalRealtime } from '@/web/use-queries/hooks/use-portal-realtime'
import { useOpenNotification } from '@/web/features/notifications/use-open-notification'

function relativeTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return formatDistanceToNowStrict(date, { addSuffix: true, locale: es })
}

function badgeLabel(count: number): string {
  return count > 9 ? '9+' : String(count)
}

export function NotificationsBell({ immersive }: { immersive: boolean }) {
  const { data, isLoading, isError } = useNotifications()
  const openNotification = useOpenNotification()
  usePortalRealtime(openNotification)

  const items = data?.items ?? []
  const unread = data?.unreadCount ?? 0

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={unread > 0 ? `Notificaciones, ${unread} sin leer` : 'Notificaciones'}
          className={cn(
            'motion-press relative flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition hover:text-primary',
            immersive
              ? 'border-white/15 bg-white/10 text-violet-100 hover:text-white'
              : 'border-indigo-50/60 bg-white text-on-surface-variant'
          )}
        >
          <Icon name="notifications" size={20} filled={unread > 0} />
          {unread > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold tabular-nums text-destructive-foreground ring-2 ring-surface">
              {badgeLabel(unread)}
            </span>
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[min(22rem,calc(100vw-2rem))] rounded-2xl p-1.5"
      >
        <DropdownMenuLabel className="flex items-center justify-between px-3 py-2">
          <span className="text-[13px] font-bold text-on-surface">Notificaciones</span>
          {unread > 0 ? (
            <span className="text-[11px] font-semibold text-primary">
              {unread} sin leer
            </span>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <NotificationsList
          items={items}
          isLoading={isLoading}
          isError={isError}
          onOpen={openNotification}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function NotificationsList({
  items,
  isLoading,
  isError,
  onOpen,
}: {
  items: PortalNotification[]
  isLoading: boolean
  isError: boolean
  onOpen: (notification: PortalNotification) => void
}) {
  if (isLoading) {
    return <p className="px-3 py-6 text-center text-[13px] text-muted-foreground">Cargando…</p>
  }
  if (isError && items.length === 0) {
    return (
      <p className="px-3 py-6 text-center text-[13px] text-muted-foreground">
        No pudimos cargar tus notificaciones. Inténtalo en un momento.
      </p>
    )
  }
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 px-4 py-8 text-center">
        <Icon name="notifications_off" size={28} className="text-muted-foreground" />
        <p className="text-[13px] font-semibold text-on-surface">No tienes notificaciones</p>
        <p className="text-[12px] text-muted-foreground">
          Cuando haya novedades de tus servicios, te avisamos aquí.
        </p>
      </div>
    )
  }
  return (
    <div className="max-h-[min(24rem,60vh)] overflow-y-auto">
      {items.map((item) => (
        <DropdownMenuItem
          key={item.id}
          onSelect={() => onOpen(item)}
          className="flex cursor-pointer items-start gap-3 rounded-xl px-3 py-2.5"
        >
          <span
            aria-hidden
            className={cn(
              'mt-1.5 h-2 w-2 shrink-0 rounded-full',
              item.readAt ? 'bg-transparent' : 'bg-primary'
            )}
          />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span
              className={cn(
                'truncate text-[13px] text-on-surface',
                item.readAt ? 'font-medium' : 'font-bold'
              )}
            >
              {item.title}
            </span>
            {item.body ? (
              <span className="line-clamp-2 text-[12px] text-muted-foreground">{item.body}</span>
            ) : null}
            <span className="text-[11px] text-muted-foreground">{relativeTime(item.createdAt)}</span>
          </span>
        </DropdownMenuItem>
      ))}
    </div>
  )
}
