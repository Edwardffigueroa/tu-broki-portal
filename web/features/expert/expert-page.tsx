'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/shared/components/ui/icon'
import { cn } from '@/shared/lib/utils'
import { AiStar } from '@/web/features/expert/ai-star'
import { MagicalEnterGroup, MagicalEnterItem } from '@/web/features/expert/magical-enter'
import { EXPERT_MAX_INPUT, mockExpertReply } from '@/web/features/expert/mock-reply'

type ChatRole = 'assistant' | 'user'

type ChatMessage = {
  id: string
  role: ChatRole
  text: string
}

const PROMPTS = [
  'Quiero publicar mi apto en Cali sin pagar comisión cada mes',
  '¿Me conviene Te Cuida o solo la póliza?',
  'Necesito contrato + firma digital para un arriendo',
  '¿Cuánto me ahorro vs una inmobiliaria al 10%?',
  'Ayúdame a elegir servicios para arrendar más rápido',
]

function ExpertComposer({
  input,
  setInput,
  thinking,
  onSend,
  glassShell,
}: {
  input: string
  setInput: (v: string) => void
  thinking: boolean
  onSend: (raw: string) => void
  glassShell?: boolean
}) {
  return (
    <>
      <form
        className={cn(
          'flex items-end gap-2 rounded-2xl p-2',
          glassShell
            ? 'expert-glass'
            : 'bg-white/10 ring-1 ring-white/15 backdrop-blur-xl'
        )}
        onSubmit={(e) => {
          e.preventDefault()
          onSend(input)
        }}
      >
        <textarea
          rows={1}
          maxLength={EXPERT_MAX_INPUT}
          value={input}
          onChange={(e) => setInput(e.target.value.slice(0, EXPERT_MAX_INPUT))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              onSend(input)
            }
          }}
          placeholder="¿Qué quieres lograr con tu arriendo?"
          className="max-h-28 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[14px] font-medium text-white placeholder:text-violet-200/45 outline-none"
        />
        <button
          type="submit"
          disabled={thinking || !input.trim()}
          aria-label="Enviar"
          className="motion-press flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 via-violet-400 to-indigo-500 text-white shadow-[0_8px_20px_rgba(167,139,250,0.45)] disabled:opacity-40"
        >
          <Icon name="send" size={20} />
        </button>
      </form>
      <p className="mt-2 text-center text-[10px] font-medium text-violet-200/45">
        Demo mock · Respuestas orientativas con precios del catálogo TuBroki
      </p>
    </>
  )
}

export function ExpertPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const pendingTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set())
  const pendingCountRef = useRef(0)

  useEffect(() => {
    const el = listRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, thinking])

  useEffect(() => {
    const timers = pendingTimersRef.current
    return () => {
      for (const t of timers) clearTimeout(t)
      timers.clear()
    }
  }, [])

  const send = (raw: string) => {
    const text = raw.trim().slice(0, EXPERT_MAX_INPUT)
    if (!text) return
    // Never cancel prior timers — each user message gets its own reply (Bugbot race).
    const userMsg: ChatMessage = { id: `u-${Date.now()}-${pendingCountRef.current}`, role: 'user', text }
    setMessages((m) => [...m, userMsg])
    setInput('')
    pendingCountRef.current += 1
    setThinking(true)
    const timer = setTimeout(() => {
      pendingTimersRef.current.delete(timer)
      setMessages((m) => [
        ...m,
        {
          id: `a-${Date.now()}-${pendingCountRef.current}`,
          role: 'assistant',
          text: mockExpertReply(text),
        },
      ])
      pendingCountRef.current = Math.max(0, pendingCountRef.current - 1)
      if (pendingCountRef.current === 0) setThinking(false)
    }, 700 + Math.random() * 500)
    pendingTimersRef.current.add(timer)
  }

  const empty = messages.length === 0 && !thinking

  return (
    <div className="expert-realm relative -mx-5 -mt-4 flex min-h-[calc(100dvh-4.5rem)] flex-col lg:-mx-8 lg:min-h-[calc(100dvh-5rem)]">
      <div className="expert-aurora pointer-events-none absolute inset-0" aria-hidden>
        <span className="expert-orb expert-orb-a" />
        <span className="expert-orb expert-orb-b" />
        <span className="expert-orb expert-orb-c" />
        <span className="expert-stars" />
        <span className="expert-sparkles" />
        <span className="expert-veil" />
      </div>

      <MagicalEnterGroup className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-6 pt-4 lg:px-6 lg:pt-6">
        <MagicalEnterItem className="mb-5 flex flex-col items-center text-center">
          <div className="expert-hero-ring mb-4 flex h-16 w-16 items-center justify-center rounded-full">
            <AiStar size={32} className="text-white" />
          </div>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-violet-200/90">
            Espacio guiado
          </p>
          <h1 className="expert-title-shimmer bg-gradient-to-r from-white via-violet-100 to-indigo-200 bg-clip-text text-[28px] font-extrabold tracking-tight text-transparent lg:text-[32px]">
            TuBroki Expert
          </h1>
          <p className="mt-2 max-w-md text-[14px] leading-snug text-violet-100/75">
            Pregunta lo que necesites para arrendar con claridad. Tarifas fijas, sin comisiones
            porcentuales — tú decides.
          </p>
        </MagicalEnterItem>

        <MagicalEnterItem className="flex w-full flex-col gap-3">
          {empty ? (
            <div className="mx-auto w-full max-w-xl">
              <ExpertComposer
                input={input}
                setInput={setInput}
                thinking={thinking}
                onSend={send}
                glassShell
              />
            </div>
          ) : (
            <div className="expert-glass flex min-h-[280px] flex-col overflow-hidden rounded-[28px] lg:min-h-[360px]">
              <div
                ref={listRef}
                className="no-scrollbar max-h-[50vh] flex-1 space-y-3 overflow-y-auto px-4 py-5 sm:px-5"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex expert-msg-in',
                      msg.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[88%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed',
                        msg.role === 'user'
                          ? 'rounded-br-md bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-[0_8px_24px_rgba(99,102,241,0.35)]'
                          : 'rounded-bl-md bg-white/10 text-violet-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md'
                      )}
                    >
                      {msg.role === 'assistant' ? (
                        <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-violet-200/80">
                          <AiStar size={12} className="text-amber-200" />
                          Expert
                        </span>
                      ) : null}
                      {msg.text}
                    </div>
                  </div>
                ))}
                {thinking ? (
                  <div className="flex justify-start expert-msg-in">
                    <div className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-white/10 px-4 py-3 text-violet-100/80 backdrop-blur-md">
                      <AiStar size={14} className="text-amber-200" />
                      <span className="expert-typing text-[13px] font-medium">Pensando…</span>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="border-t border-white/10 px-3 pb-3 pt-2 sm:px-4">
                <ExpertComposer
                  input={input}
                  setInput={setInput}
                  thinking={thinking}
                  onSend={send}
                />
              </div>
            </div>
          )}

          <div className="px-0.5">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-violet-200/55">
              Ideas para empezar
            </p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={thinking}
                  onClick={() => send(p)}
                  className="motion-press shrink-0 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-left text-[12px] font-semibold text-violet-100/90 backdrop-blur-sm transition hover:border-white/30 hover:bg-white/10 disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </MagicalEnterItem>
      </MagicalEnterGroup>
    </div>
  )
}
