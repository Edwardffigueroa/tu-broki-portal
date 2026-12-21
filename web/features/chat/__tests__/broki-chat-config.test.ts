import { buildDaptaWidgetConfig } from '@/web/features/chat/broki-chat-config'

const AGENT_ID = 'c93801b4-8362-4efc-b1f8-f7a80ab7266c'

describe('buildDaptaWidgetConfig', () => {
  it('builds the official embed src with agentId in the query', () => {
    expect(buildDaptaWidgetConfig('true', ` ${AGENT_ID} `)).toEqual({
      scriptSrc: `https://widget-v2.dapta.ai/agent.min.js?agentId=${AGENT_ID}`,
      agentId: AGENT_ID,
    })
  })

  it('is off unless the flag is exactly "true"', () => {
    expect(buildDaptaWidgetConfig(undefined, AGENT_ID)).toBeNull()
    expect(buildDaptaWidgetConfig('false', AGENT_ID)).toBeNull()
    expect(buildDaptaWidgetConfig('1', AGENT_ID)).toBeNull()
  })

  it('rejects a missing or non-UUID agent id', () => {
    expect(buildDaptaWidgetConfig('true', undefined)).toBeNull()
    expect(buildDaptaWidgetConfig('true', '  ')).toBeNull()
    expect(buildDaptaWidgetConfig('true', `${AGENT_ID}&autoOpen=true`)).toBeNull()
  })
})
