import { EXPERT_MAX_INPUT, mockExpertReply } from '@/web/features/expert/mock-reply'

describe('mockExpertReply', () => {
  it('mentions fixed fees for commission / savings prompts', () => {
    const text = mockExpertReply('¿Cuánto me ahorro vs el 10%?')
    expect(text).toMatch(/499\.000/)
    expect(text.toLowerCase()).toMatch(/comisión/)
  })

  it('covers Te Cuida + póliza', () => {
    const text = mockExpertReply('Me conviene Te Cuida o solo la poliza')
    expect(text).toMatch(/59\.000/)
    expect(text).toMatch(/SURA/)
  })

  it('matches publicar without false-positive on publicitario', () => {
    const pub = mockExpertReply('Quiero publicar mi apto')
    expect(pub).toMatch(/499\.000/)
    const noise = mockExpertReply('algo publicitario irrelevante')
    expect(noise.toLowerCase()).toMatch(/inmuebles|servicios/)
    expect(noise).not.toMatch(/portales premium/)
  })

  it('falls back with catalog nudge', () => {
    const text = mockExpertReply('hola, no sé por dónde empezar')
    expect(text.toLowerCase()).toMatch(/inmuebles|servicios/)
  })
})

describe('EXPERT_MAX_INPUT', () => {
  it('caps chat length for the mock UI', () => {
    expect(EXPERT_MAX_INPUT).toBe(500)
  })
})
