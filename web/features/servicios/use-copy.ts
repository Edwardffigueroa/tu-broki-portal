'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/** ops-20: copy to the clipboard with a short «Copiado» state; falls back to execCommand. */
export function useCopy(resetMs = 2000) {
  const [copied, setCopied] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const copy = useCallback(
    async (key: string, text: string) => {
      let ok = false
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text)
          ok = true
        }
      } catch {
        ok = false
      }
      if (!ok) {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        try {
          ok = document.execCommand('copy')
        } catch {
          ok = false
        }
        document.body.removeChild(area)
      }
      if (ok) {
        setCopied(key)
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(null), resetMs)
      }
      return ok
    },
    [resetMs],
  )

  return { copied, copy }
}
