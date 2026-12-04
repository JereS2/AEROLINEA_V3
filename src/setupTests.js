import '@testing-library/jest-dom/vitest'
import { afterEach, beforeEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// ningún test debe llamar al backend real: si falta simular fetch, falla
beforeEach(() => {
  vi.spyOn(global, 'fetch').mockRejectedValue(new Error('fetch sin simular'))
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.restoreAllMocks()
})
