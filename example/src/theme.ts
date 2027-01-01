import { useColorScheme } from 'react-native'
import type { AlertToastType } from 'react-native-nitro-toast'

export type Theme = {
  dark: boolean
  bg: string
  card: string
  line: string
  text: string
  muted: string
  /** Fill of the main button, and the color on top of it. */
  ink: string
  onInk: string
  /** Recessed areas: previews, avatars and segmented controls. */
  well: string
  selected: string
}

const light: Theme = {
  dark: false,
  bg: '#F4F5F7',
  card: '#FFFFFF',
  line: '#E3E5E9',
  text: '#14171C',
  muted: '#5C636E',
  ink: '#14171C',
  onInk: '#FFFFFF',
  well: '#E9EBEE',
  selected: '#FFFFFF',
}

const dark: Theme = {
  dark: true,
  bg: '#0E1013',
  card: '#191C21',
  line: '#2A2E35',
  text: '#F3F4F6',
  muted: '#A3A9B3',
  ink: '#F3F4F6',
  onInk: '#0E1013',
  well: '#22262C',
  selected: '#3D434D',
}

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light
}

/** Dot next to the name of a toast type. */
export const typeColors: Record<AlertToastType, string> = {
  success: '#16A34A',
  error: '#DC2626',
  info: '#2563EB',
  warning: '#D97706',
  loading: '#6B7280',
  default: '#9CA3AF',
}

/**
 * Linked custom fonts (see assets/fonts). iOS finds a font by its family name.
 * Android finds it by file name: `Rubik.ttf`, and `Rubik_bold.ttf` for bold text.
 */
export const demoFonts = {
  rubik: 'Rubik',
  delius: 'Delius',
} as const
