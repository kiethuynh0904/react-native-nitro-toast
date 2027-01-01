import React, { useEffect, useState } from 'react'
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import FontAwesome6 from '@react-native-vector-icons/fontawesome6'
import { useNavigation } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../theme'

/** Names from the solid style of Font Awesome 6, the only icon set of the app. */
export type IconName = Extract<
  Parameters<typeof FontAwesome6>[0],
  { iconStyle: 'solid' }
>['name']

export function Icon({
  name,
  size = 18,
  color,
}: {
  name: IconName
  size?: number
  color?: string
}) {
  const t = useTheme()
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.icon, { minWidth: Math.max(24, size * 1.4) }]}
    >
      <FontAwesome6
        iconStyle="solid"
        name={name}
        size={size}
        color={color ?? t.text}
      />
    </View>
  )
}

function useIsKeyboardOpen(): boolean {
  const [isOpen, setIsOpen] = useState(false)
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setIsOpen(true))
    const hide = Keyboard.addListener('keyboardDidHide', () => setIsOpen(false))
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])
  return isOpen
}

/** Full-screen container. `header` and `footer` stay in place while content scrolls. */
export function Screen({
  children,
  header,
  footer,
  style,
}: {
  children: React.ReactNode
  header?: React.ReactNode
  footer?: React.ReactNode
  style?: StyleProp<ViewStyle>
}) {
  const t = useTheme()
  const insets = useSafeAreaInsets()
  const isKeyboardOpen = useIsKeyboardOpen()
  return (
    <KeyboardAvoidingView
      // On iOS the scroll view makes room for the keyboard itself. On Android the
      // padding can outlive the keyboard, so turn it off when that closes.
      enabled={Platform.OS === 'android' && isKeyboardOpen}
      behavior="padding"
      style={[
        styles.screen,
        {
          backgroundColor: t.bg,
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      {header}
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardDismissMode="on-drag"
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: footer ? 24 : insets.bottom + 24 },
          style,
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {footer ? (
        <View
          style={[
            styles.footer,
            {
              borderColor: t.line,
              backgroundColor: t.bg,
              paddingBottom: Math.max(insets.bottom, 12),
            },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  )
}

export function Header({
  title,
  action,
}: {
  title: string
  action?: { label: string; onPress: () => void }
}) {
  const t = useTheme()
  const navigation = useNavigation()
  return (
    <View style={[styles.header, { borderColor: t.line }]}>
      <Pressable
        testID="Back"
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => navigation.goBack()}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <Icon name="chevron-left" />
      </Pressable>
      <Text
        accessibilityRole="header"
        style={[styles.headerTitle, { color: t.text }]}
      >
        {title}
      </Text>
      {action ? (
        <Pressable
          testID={action.label}
          accessibilityRole="button"
          onPress={action.onPress}
          style={({ pressed }) => [
            styles.headerAction,
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.headerActionText, { color: t.text }]}>
            {action.label}
          </Text>
        </Pressable>
      ) : null}
    </View>
  )
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  const t = useTheme()
  return (
    <Text
      accessibilityRole="header"
      style={[styles.sectionTitle, { color: t.text }]}
    >
      {children}
    </Text>
  )
}

/** Bordered group of rows, with a line between them. */
export function RowGroup({ children }: { children: React.ReactNode }) {
  const t = useTheme()
  return (
    <View
      style={[styles.group, { backgroundColor: t.card, borderColor: t.line }]}
    >
      {React.Children.toArray(children).map((child, i) => (
        <View
          key={i}
          style={i > 0 && [styles.groupLine, { borderColor: t.line }]}
        >
          {child}
        </View>
      ))}
    </View>
  )
}

export function ListRow({
  icon,
  title,
  subtitle,
  opensScreen = false,
  onPress,
}: {
  icon: IconName
  title: string
  subtitle: string
  /** Adds an arrow. */
  opensScreen?: boolean
  onPress: () => void
}) {
  const t = useTheme()
  return (
    <Pressable
      testID={title}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.listRow,
        pressed && { backgroundColor: t.well },
      ]}
    >
      <Icon name={icon} />
      <View style={styles.flex}>
        <Text style={[styles.listTitle, { color: t.text }]}>{title}</Text>
        <Text style={[styles.listSubtitle, { color: t.muted }]}>
          {subtitle}
        </Text>
      </View>
      {opensScreen ? (
        <Icon name="chevron-right" size={12} color={t.muted} />
      ) : null}
    </Pressable>
  )
}

/** Row of a feed: initials, a title and a line below it. */
export function PersonRow({
  initials,
  title,
  subtitle,
  isHighlighted = false,
  children,
}: {
  initials: string
  title: string
  subtitle: string
  isHighlighted?: boolean
  /** Shown at the end of the row. */
  children?: React.ReactNode
}) {
  const t = useTheme()
  return (
    <View
      style={[
        styles.person,
        { borderColor: t.line },
        isHighlighted && { backgroundColor: t.well },
      ]}
    >
      <View
        style={[
          styles.avatar,
          { backgroundColor: isHighlighted ? t.selected : t.well },
        ]}
      >
        <Text style={[styles.initials, { color: t.text }]}>{initials}</Text>
      </View>
      <View style={styles.flex}>
        <Text style={[styles.personTitle, { color: t.text }]}>{title}</Text>
        <Text
          numberOfLines={1}
          style={[styles.personSubtitle, { color: t.muted }]}
        >
          {subtitle}
        </Text>
      </View>
      {children}
    </View>
  )
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  disabled = false,
  testID = title,
  style,
}: {
  title: string
  onPress: () => void
  kind?: 'primary' | 'secondary' | 'plain'
  disabled?: boolean
  testID?: string
  style?: StyleProp<ViewStyle>
}) {
  const t = useTheme()
  const look = {
    primary: { backgroundColor: t.ink, borderColor: t.ink },
    secondary: { backgroundColor: t.card, borderColor: t.line },
    plain: { backgroundColor: 'transparent', borderColor: 'transparent' },
  }[kind]
  const color = { primary: t.onInk, secondary: t.text, plain: t.muted }[kind]
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      // Fades the button as a whole instead of each layer.
      needsOffscreenAlphaCompositing
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        look,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text style={[styles.buttonText, { color }]}>{title}</Text>
    </Pressable>
  )
}

/** A setting with a few choices, e.g. "Position: Top | Bottom". */
export function OptionRow<T extends string | number | boolean | undefined>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly { label: string; value: T }[]
  onChange: (value: T) => void
}) {
  const t = useTheme()
  return (
    <View style={[styles.option, { borderColor: t.line }]}>
      <Text style={[styles.optionLabel, { color: t.text }]}>{label}</Text>
      <View style={[styles.segments, { backgroundColor: t.well }]}>
        {options.map((option) => {
          const isSelected = option.value === value
          return (
            <Pressable
              key={option.label}
              testID={`${label}: ${option.label}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`${label}: ${option.label}`}
              hitSlop={{ top: 6, bottom: 6 }}
              onPress={() => onChange(option.value)}
              style={[
                styles.segment,
                options.length > 2 && styles.segmentNarrow,
                isSelected && { backgroundColor: t.selected },
              ]}
            >
              <Text style={[styles.segmentText, { color: t.text }]}>
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
  icon: { alignItems: 'center', justifyContent: 'center' },
  screen: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 20,
    gap: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  back: {
    width: 44,
    height: 44,
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headerAction: {
    minHeight: 44,
    paddingHorizontal: 4,
    justifyContent: 'center',
  },
  headerActionText: { fontSize: 15, fontWeight: '600' },
  sectionTitle: {
    marginTop: 28,
    marginBottom: 10,
    fontSize: 17,
    fontWeight: '600',
  },
  group: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  groupLine: { borderTopWidth: StyleSheet.hairlineWidth },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 68,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  listTitle: { fontSize: 16, fontWeight: '600' },
  listSubtitle: { marginTop: 2, fontSize: 13 },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 76,
    paddingLeft: 20,
    paddingRight: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontSize: 14, fontWeight: '600' },
  personTitle: { fontSize: 15, fontWeight: '600' },
  personSubtitle: { marginTop: 2, fontSize: 14 },
  button: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  option: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 54,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionLabel: { fontSize: 15 },
  segments: { flexDirection: 'row', padding: 3, borderRadius: 11 },
  segment: {
    minWidth: 74,
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentNarrow: { minWidth: 52 },
  segmentText: { fontSize: 14, fontWeight: '500' },
})
