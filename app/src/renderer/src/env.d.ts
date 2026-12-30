/// <reference types="vite/client" />
import type { HarkApi } from '../../shared/types'

declare global {
  interface Window { yogurt: HarkApi }
}
