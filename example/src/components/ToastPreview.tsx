import React from 'react'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import type { AlertToastType } from 'react-native-nitro-toast'
import { useTheme } from '../theme'
import { Icon, type IconName } from './ui'

type Colors = {
  accent: string
  surface: string
  border: string
  action: string
}

// Copies of the native colors, see ios/Model/ToastPalette.swift.
const neutral = {
  light: {
    accent: '#6B7280',
    surface: '#F8F9FA',
    border: '#DADDE2',
    action: '#374151',
  },
  dark: {
    accent: '#9CA3AF',
    surface: '#23262C',
    border: '#444A54',
    action: '#E5E7EB',
  },
}

const palettes: Record<AlertToastType, { light: Colors; dark: Colors }> = {
  success: {
    light: {
      accent: '#16A34A',
      surface: '#F1FAF4',
      border: '#B9E3C7',
      action: '#166534',
    },
    dark: {
      accent: '#4ADE80',
      surface: '#1D2A25',
      border: '#345244',
      action: '#86EFAC',
    },
  },
  error: {
    light: {
      accent: '#DC2626',
      surface: '#FDF3F3',
      border: '#F3C4C4',
      action: '#991B1B',
    },
    dark: {
      accent: '#F87171',
      surface: '#2D2124',
      border: '#5A3A3E',
      action: '#FCA5A5',
    },
  },
  info: {
    light: {
      accent: '#2563EB',
      surface: '#F2F6FE',
      border: '#C1D3F8',
      action: '#1E40AF',
    },
    dark: {
      accent: '#60A5FA',
      surface: '#1E2633',
      border: '#38496A',
      action: '#93C5FD',
    },
  },
  warning: {
    light: {
      accent: '#D97706',
      surface: '#FEF8EE',
      border: '#F2D6A6',
      action: '#92400E',
    },
    dark: {
      accent: '#FBBF24',
      surface: '#2C271E',
      border: '#57492C',
      action: '#FCD34D',
    },
  },
  loading: neutral,
  default: neutral,
}

const icons: Record<AlertToastType, IconName> = {
  success: 'circle-check',
  error: 'circle-exclamation',
  info: 'circle-info',
  warning: 'triangle-exclamation',
  loading: 'spinner',
  default: 'bell',
}

/** Color of a toast's icon. */
export const accentColor = (type: AlertToastType, isDark: boolean) =>
  palettes[type][isDark ? 'dark' : 'light'].accent

/** A drawing of a toast, to preview settings in place. Real toasts are native. */
export function ToastPreview({
  type,
  title,
  message,
  action,
  badge,
  color,
  icon,
  fontFamily,
  hasCloseButton = false,
}: {
  type: AlertToastType
  title?: string
  message: string
  action?: string
  badge?: string
  /** Fills the card. The app only offers dark colors, so the content is white. */
  color?: string
  /** Replaces the icon of the type. */
  icon?: IconName
  fontFamily?: string
  hasCloseButton?: boolean
}) {
  const t = useTheme()
  const preset = palettes[type][t.dark ? 'dark' : 'light']
  const accent = color ? '#FFFFFF' : preset.accent
  const text = color ? '#FFFFFF' : t.text
  const detail = color ? '#FFFFFF' : t.dark ? '#B8BEC8' : '#4B525D'
  const actionFill = color ? '#FFFFFF2E' : t.dark ? '#FFFFFF1A' : '#14171C12'

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: color ?? preset.surface,
          borderColor: color ?? preset.border,
        },
      ]}
    >
      {type === 'loading' && !icon ? (
        <ActivityIndicator color={accent} style={styles.spinner} />
      ) : (
        <Icon name={icon ?? icons[type]} size={20} color={accent} />
      )}
      <View style={styles.texts}>
        {title ? (
          <Text
            style={[
              styles.title,
              fontFamily && styles.bold,
              { color: text, fontFamily },
            ]}
          >
            {title}
          </Text>
        ) : null}
        <Text
          style={[styles.message, { color: title ? detail : text, fontFamily }]}
        >
          {message}
        </Text>
      </View>
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      {action ? (
        <View style={[styles.action, { backgroundColor: actionFill }]}>
          <Text
            style={[
              styles.actionText,
              fontFamily && styles.bold,
              { color: color ? '#FFFFFF' : preset.action, fontFamily },
            ]}
          >
            {action}
          </Text>
        </View>
      ) : null}
      {hasCloseButton ? <Icon name="xmark" size={16} color={text} /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingVertical: 9,
    paddingLeft: 14,
    paddingRight: 12,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  spinner: { width: 24 },
  texts: { flex: 1 },
  title: { fontSize: 14, fontWeight: '600', includeFontPadding: false },
  // Android only has a regular and a bold file of a custom font.
  bold: { fontWeight: '700' },
  message: { fontSize: 13, includeFontPadding: false },
  badge: {
    minWidth: 22,
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: '#DC2626',
  },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  action: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 10,
    justifyContent: 'center',
  },
  actionText: { fontSize: 13, fontWeight: '600' },
})
