import { describe, expect, it } from 'vitest'
import {
  buildEstimatePayload,
  DEFAULT_SERVER_URL,
  loadServerUrl,
  normalizeServerUrl,
  saveServerUrl,
  SERVER_URL_STORAGE_KEY,
} from '../src/estimate.js'

function makeStorage(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  }
}

describe('server address settings', () => {
  it('adds http to a host and removes trailing slash', () => {
    expect(normalizeServerUrl('localhost:8001/')).toBe('http://localhost:8001')
  })

  it('accepts a secure URL', () => {
    expect(normalizeServerUrl('https://api.example.test/')).toBe('https://api.example.test')
  })

  it('rejects unsupported protocols and URL paths', () => {
    expect(() => normalizeServerUrl('ftp://example.test')).toThrow()
    expect(() => normalizeServerUrl('http://example.test/api')).toThrow()
  })

  it('stores and loads the selected server URL', () => {
    const storage = makeStorage()
    expect(saveServerUrl('localhost:8001', storage)).toBe('http://localhost:8001')
    expect(storage.getItem(SERVER_URL_STORAGE_KEY)).toBe('http://localhost:8001')
    expect(loadServerUrl(storage)).toBe('http://localhost:8001')
  })

  it('uses the default URL when nothing has been saved', () => {
    expect(loadServerUrl(makeStorage())).toBe(DEFAULT_SERVER_URL)
  })
})

describe('estimate request validation', () => {
  it('builds the API request and trims user input', () => {
    expect(buildEstimatePayload('  Ремонт  ', [
      { name: ' Краска ', quantity: '2', unit_price: '1250.50' },
    ])).toEqual({
      project_name: 'Ремонт',
      items: [{ name: 'Краска', quantity: 2, unit_price: '1250.50' }],
    })
  })

  it('requires a project name and at least one item', () => {
    expect(() => buildEstimatePayload(' ', [{ name: 'Материал', quantity: 1, unit_price: '1' }])).toThrow()
    expect(() => buildEstimatePayload('Проект', [])).toThrow()
  })

  it('rejects invalid quantities and prices', () => {
    expect(() => buildEstimatePayload('Проект', [{ name: 'Работа', quantity: '0', unit_price: '10' }])).toThrow()
    expect(() => buildEstimatePayload('Проект', [{ name: 'Работа', quantity: '1.5', unit_price: '10' }])).toThrow()
    expect(() => buildEstimatePayload('Проект', [{ name: 'Работа', quantity: '1', unit_price: '-10' }])).toThrow()
    expect(() => buildEstimatePayload('Проект', [{ name: 'Работа', quantity: '1', unit_price: '10.123' }])).toThrow()
  })
})
