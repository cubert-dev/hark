import { describe, expect, it } from 'vitest'
import { OPENROUTER_URL, isOpenRouter, notesAiName, sentTo, serverAddress, type NotesAi } from '../src/shared/notesAi'

/** El preset de la empresa: una sola dirección que nadie escribe a mano, y un nombre que se lee en Ajustes. */
describe('preset de OpenRouter', () => {
  it('la dirección del preset es la canónica, con /v1 y sin barra final', () => {
    expect(OPENROUTER_URL).toBe('https://openrouter.ai/api/v1')
    expect(serverAddress(OPENROUTER_URL)).toBe(OPENROUTER_URL)
  })

  it('reconoce la dirección con y sin barra final, pero no otro servidor', () => {
    expect(isOpenRouter('https://openrouter.ai/api/v1')).toBe(true)
    expect(isOpenRouter('https://openrouter.ai/api/v1/')).toBe(true)
    expect(isOpenRouter('https://openrouter.ai')).toBe(true) // serverAddress añade /v1
    expect(isOpenRouter('https://api.openai.com/v1')).toBe(false)
    expect(isOpenRouter('http://127.0.0.1:11434/v1')).toBe(false)
    expect(isOpenRouter('')).toBe(false)
    expect(isOpenRouter(undefined)).toBe(false)
  })

  it('se llama OpenRouter en Ajustes, y el resto de servidores por su dirección', () => {
    const preset: NotesAi = { kind: 'server', url: OPENROUTER_URL, model: 'anthropic/claude-sonnet-5.6' }
    expect(notesAiName(preset)).toBe('OpenRouter')
    expect(notesAiName({ kind: 'server', url: 'https://gateway.example.com/v1' })).toBe('gateway.example.com')
  })

  it('declara que el texto sale hacia openrouter.ai, y nada cuando es local', () => {
    expect(sentTo({ kind: 'server', url: OPENROUTER_URL })).toEqual({ address: 'openrouter.ai' })
    expect(sentTo({ kind: 'server', url: 'http://127.0.0.1:11434/v1' })).toBeUndefined()
    expect(sentTo({ kind: 'local' })).toBeUndefined()
  })
})
