jest.mock('@/shared/lib/toast', () => ({ portalToast: { message: jest.fn() } }))
jest.mock('@/web/features/chat/broki-chat-config', () => ({ isBrokiChatEnabled: () => true }))

type BrokiChat = (typeof import('@/web/features/chat/broki-chat'))['brokiChat']

const AGENT = 'c93801b4-8362-4efc-b1f8-f7a80ab7266c'
const CONVERSATION_KEY = `${AGENT}_conversation_id`
const USER_KEY = 'chatbot_user_id'

type FakeNode = { selector: string; remove: () => void }

const g = globalThis as unknown as { window?: unknown; document?: unknown }
let store: Map<string, string>
let nodes: FakeNode[]
let scriptTag: boolean
let reload: jest.Mock
let win: {
  localStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
  location: { reload: jest.Mock }
  setTimeout: typeof setTimeout
  clearTimeout: typeof clearTimeout
  conversation_params?: Record<string, string>
  toggleDaptaWidgetChat?: () => void
}
let brokiChat: BrokiChat

function addNode(selector: string) {
  const node: FakeNode = { selector, remove: () => (nodes = nodes.filter((n) => n !== node)) }
  nodes.push(node)
}

/** What the bundle leaves behind once it has booted. */
function bootWidget() {
  scriptTag = true
  win.toggleDaptaWidgetChat = jest.fn()
  win.conversation_params = { user_email: 'a@b.co' }
  addNode('#chatbot')
  addNode('.dapta-fab-container')
  addNode('#dapta-widget-dynamic-styles')
}

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 5))

beforeEach(async () => {
  jest.resetModules()
  store = new Map()
  nodes = []
  scriptTag = false
  reload = jest.fn()
  win = {
    localStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => void store.set(k, v),
      removeItem: (k) => void store.delete(k),
    },
    location: { reload },
    setTimeout,
    clearTimeout,
  }
  g.window = win
  g.document = {
    getElementById: (id: string) => (id === 'dapta-broki-widget' && scriptTag ? {} : null),
    querySelectorAll: (selector: string) => nodes.filter((n) => n.selector === selector),
  }
  ;({ brokiChat } = await import('@/web/features/chat/broki-chat'))
})

afterAll(() => {
  delete g.window
  delete g.document
})

describe('brokiChat.bindIdentity', () => {
  it('sets chatbot_user_id when absent', () => {
    brokiChat.bindIdentity('user-1', AGENT)
    expect(store.get(USER_KEY)).toBe('user-1')
  })

  it('overwrites a different id and drops the cached conversation', () => {
    store.set(USER_KEY, 'random-uuid-from-dapta')
    store.set(CONVERSATION_KEY, 'conv-old')
    brokiChat.bindIdentity('user-1', AGENT)
    expect(store.get(USER_KEY)).toBe('user-1')
    expect(store.has(CONVERSATION_KEY)).toBe(false)
  })

  it('keeps the conversation when the stored id already matches', () => {
    store.set(USER_KEY, 'user-1')
    store.set(CONVERSATION_KEY, 'conv-1')
    brokiChat.bindIdentity('user-1', AGENT)
    expect(store.get(CONVERSATION_KEY)).toBe('conv-1')
  })

  it('does nothing without a user id', () => {
    store.set(USER_KEY, 'other')
    brokiChat.bindIdentity('  ', AGENT)
    expect(store.get(USER_KEY)).toBe('other')
  })

  it('on release removes the widget DOM, its keys and the handed params', async () => {
    const release = brokiChat.bindIdentity('user-1', AGENT)
    bootWidget()
    store.set(CONVERSATION_KEY, 'conv-1')
    release()
    await flush()
    expect(nodes).toHaveLength(0)
    expect(store.size).toBe(0)
    expect(win.conversation_params).toEqual({})
  })

  it('an immediate re-bind (Strict Mode remount) cancels the teardown', async () => {
    const release = brokiChat.bindIdentity('user-1', AGENT)
    bootWidget()
    release()
    brokiChat.bindIdentity('user-1', AGENT)
    await flush()
    expect(nodes).toHaveLength(3)
    expect(store.get(USER_KEY)).toBe('user-1')
    expect(reload).not.toHaveBeenCalled()
  })

  it('reloads with the new identity when the user changes after boot', () => {
    const release = brokiChat.bindIdentity('user-1', AGENT)
    bootWidget()
    store.set(CONVERSATION_KEY, 'conv-1')
    release()
    brokiChat.bindIdentity('user-2', AGENT)
    expect(reload).toHaveBeenCalledTimes(1)
    expect(store.get(USER_KEY)).toBe('user-2')
    expect(store.has(CONVERSATION_KEY)).toBe(false)
    expect(nodes).toHaveLength(0)
  })

  it('reloads on re-login in the same document after a logout teardown', async () => {
    const release = brokiChat.bindIdentity('user-1', AGENT)
    bootWidget()
    release()
    await flush()
    brokiChat.bindIdentity('user-1', AGENT)
    expect(reload).toHaveBeenCalledTimes(1)
    expect(store.get(USER_KEY)).toBe('user-1')
  })
})
