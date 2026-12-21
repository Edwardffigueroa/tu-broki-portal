const toastMessage = jest.fn()
jest.mock('@/shared/lib/toast', () => ({ portalToast: { message: toastMessage } }))
jest.mock('@/web/features/chat/broki-chat-config', () => ({ isBrokiChatEnabled: () => true }))

import { brokiChat } from '@/web/features/chat/broki-chat'

const OPEN_CLASS = 'dapta-chatbot--open'

type FakeWindow = {
  setTimeout: typeof setTimeout
  setConversationParams?: jest.Mock
  toggleDaptaWidgetChat?: jest.Mock
}

function fakePanel(open = false) {
  const classes = new Set<string>(open ? [OPEN_CLASS] : [])
  return {
    classList: {
      contains: (c: string) => classes.has(c),
      toggle: (c: string) => (classes.has(c) ? classes.delete(c) : classes.add(c)),
    },
  }
}

const g = globalThis as unknown as { window?: FakeWindow; document?: unknown }
let win: FakeWindow
let panel: ReturnType<typeof fakePanel> | null

beforeEach(() => {
  toastMessage.mockReset()
  panel = null
  win = { setTimeout }
  g.window = win
  g.document = { getElementById: (id: string) => (id === 'chatbot' ? panel : null) }
})

afterAll(() => {
  delete g.window
  delete g.document
})

/** Mirrors the bundle: `toggleDaptaWidgetChat` flips `.dapta-chatbot--open` on `#chatbot`. */
function mountWidget(open = false) {
  panel = fakePanel(open)
  win.setConversationParams = jest.fn()
  win.toggleDaptaWidgetChat = jest.fn(() => {
    if (!panel) throw new TypeError("Cannot read properties of null (reading 'classList')")
    panel.classList.toggle(OPEN_CLASS)
  })
}

describe('brokiChat.setContext', () => {
  it('sends only non-empty, trimmed values to window.setConversationParams', () => {
    mountWidget()
    expect(brokiChat.setContext({ user_id: ' u1 ', user_name: '', case_id: null, order_id: 'o1' })).toBe(true)
    expect(win.setConversationParams).toHaveBeenCalledWith({ user_id: 'u1', order_id: 'o1' })
  })

  it('returns false before the script defines the global', () => {
    expect(brokiChat.setContext({ user_id: 'u1' })).toBe(false)
  })
})

describe('brokiChat.open', () => {
  it('toggles a mounted, closed panel open', async () => {
    mountWidget()
    await expect(brokiChat.open()).resolves.toBe('opened')
    expect(win.toggleDaptaWidgetChat).toHaveBeenCalledTimes(1)
    expect(panel?.classList.contains(OPEN_CLASS)).toBe(true)
  })

  it('does not toggle an already open panel closed (e.g. dashboard Auto Open)', async () => {
    mountWidget(true)
    await expect(brokiChat.open()).resolves.toBe('already-open')
    expect(win.toggleDaptaWidgetChat).not.toHaveBeenCalled()
    expect(panel?.classList.contains(OPEN_CLASS)).toBe(true)
  })

  it('waits for #chatbot to mount before toggling', async () => {
    win.toggleDaptaWidgetChat = jest.fn()
    setTimeout(() => mountWidget(), 300)
    await expect(brokiChat.open({ waitMs: 2_000 })).resolves.toBe('opened')
  })

  it('falls back to a toast when the widget never mounts', async () => {
    await expect(brokiChat.open()).resolves.toBe('unavailable')
    expect(toastMessage).toHaveBeenCalledWith('Abre el chat de Broki abajo a la derecha')
  })
})
