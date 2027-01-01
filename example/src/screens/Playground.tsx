import React, { useState } from 'react'
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import {
  dismissAllToasts,
  showToast,
  type AlertToastType,
  type NitroToastConfig,
  type PositionToastType,
  type PresentationToastType,
} from 'react-native-nitro-toast'
import { useNavigation } from '@react-navigation/native'
import FontAwesome6 from '@react-native-vector-icons/fontawesome6'
import { accentColor, ToastPreview } from '../components/ToastPreview'
import {
  Button,
  Header,
  OptionRow,
  Screen,
  SectionTitle,
} from '../components/ui'
import { demoFonts, typeColors, useTheme } from '../theme'

const types: readonly {
  value: AlertToastType
  label: string
  title: string
}[] = [
  { value: 'success', label: 'Success', title: 'Saved' },
  { value: 'error', label: 'Error', title: 'Not saved' },
  { value: 'info', label: 'Info', title: 'Good to know' },
  { value: 'warning', label: 'Warning', title: 'Check this' },
  { value: 'loading', label: 'Loading', title: 'Saving' },
  { value: 'default', label: 'Default', title: 'Notice' },
]

const colors: readonly { value?: string; label: string }[] = [
  { label: 'Default' },
  { value: '#4338CA', label: 'Indigo' },
  { value: '#9D174D', label: 'Plum' },
  { value: '#115E59', label: 'Teal' },
  { value: '#334155', label: 'Slate' },
]

const offOn = [
  { label: 'Off', value: false },
  { label: 'On', value: true },
] as const

/** The call that shows the toast. Functions and the icon path are shortened to names. */
function toCode(message: string, config: Partial<NitroToastConfig>): string {
  const print = (value: unknown): string => {
    if (typeof value === 'string') return `'${value.replace(/['\\]/g, '\\$&')}'`
    if (typeof value === 'object' && value !== null) {
      const fields = Object.entries(value).map(([key, field]) =>
        typeof field === 'function' ? key : `${key}: ${print(field)}`
      )
      return `{ ${fields.join(', ')} }`
    }
    return String(value)
  }
  const lines = Object.entries(config).map(([key, value]) =>
    key === 'iconUri' ? '  iconUri,' : `  ${key}: ${print(value)},`
  )
  return [`showToast(${print(message)}, {`, ...lines, '})'].join('\n')
}

const Playground = () => {
  const t = useTheme()
  const navigation = useNavigation()
  const [type, setType] = useState<AlertToastType>('success')
  const [position, setPosition] = useState<PositionToastType>('top')
  const [presentation, setPresentation] =
    useState<PresentationToastType>('alert')
  const [hasAction, setHasAction] = useState(true)
  const [hasBadge, setHasBadge] = useState(false)
  const [color, setColor] = useState<string>()
  const [hasCustomIcon, setHasCustomIcon] = useState(false)
  const [fontFamily, setFontFamily] = useState<string>()
  const [customTitle, setCustomTitle] = useState('')
  const [customMessage, setCustomMessage] = useState('')
  const [duration, setDuration] = useState<number>()
  const [haptics, setHaptics] = useState(false)
  const [offset, setOffset] = useState<number>()
  const [maxToasts, setMaxToasts] = useState<number>()
  const [maxWidth, setMaxWidth] = useState<number>()

  const title =
    customTitle.trim() || types.find((option) => option.value === type)?.title
  // A toast at the bottom stays clear of the pinned button.
  const edgeOffset = offset ?? (position === 'bottom' ? 64 : 0)
  const message = customMessage.trim() || 'Your changes are live.'

  const iconUri = hasCustomIcon
    ? FontAwesome6.getImageSourceSync(
        'solid',
        'face-smile',
        20,
        color ? '#FFFFFF' : accentColor(type, t.dark)
      )?.uri
    : undefined

  // Only what differs from the defaults, to keep the code short.
  const config: Partial<NitroToastConfig> = {
    type,
    ...(presentation === 'alert' && { title }),
    position,
    ...(presentation === 'stacked' && { presentation }),
    ...(hasAction && {
      action: {
        label: 'Undo',
        onPress: () => showToast('Undone', { type: 'info', position }),
      },
    }),
    ...(hasBadge && { badgeCount: 3 }),
    ...(color && { backgroundColor: color, useOverlay: false }),
    ...(iconUri && { iconUri }),
    ...(fontFamily && { fontFamily }),
    ...(duration !== undefined && { duration }),
    ...(haptics && { haptics }),
    ...(edgeOffset > 0 && { offset: edgeOffset }),
    ...(maxToasts !== undefined && { maxToasts }),
    ...(maxWidth !== undefined && { maxWidth }),
  }

  return (
    <Screen
      header={<Header title="Playground" />}
      footer={
        <Button title="Show toast" onPress={() => showToast(message, config)} />
      }
    >
      <View style={[styles.well, { backgroundColor: t.well }]}>
        <ToastPreview
          type={type}
          title={presentation === 'alert' ? title : undefined}
          message={message}
          action={hasAction ? 'Undo' : undefined}
          badge={hasBadge ? '3' : undefined}
          color={color}
          icon={hasCustomIcon ? 'face-smile' : undefined}
          fontFamily={fontFamily}
          hasCloseButton={presentation === 'stacked'}
        />
      </View>

      <View style={styles.types}>
        {types.map((option) => {
          const isSelected = option.value === type
          return (
            <Pressable
              key={option.value}
              testID={`Type: ${option.label}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => setType(option.value)}
              style={[
                styles.type,
                {
                  backgroundColor: t.card,
                  borderColor: isSelected ? t.ink : t.line,
                },
              ]}
            >
              <View
                style={[
                  styles.dot,
                  { backgroundColor: typeColors[option.value] },
                ]}
              />
              <Text style={[styles.typeLabel, { color: t.text }]}>
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <OptionRow
        label="Position"
        value={position}
        onChange={setPosition}
        options={[
          { label: 'Top', value: 'top' },
          { label: 'Bottom', value: 'bottom' },
        ]}
      />
      <OptionRow
        label="Style"
        value={presentation}
        onChange={setPresentation}
        options={[
          { label: 'Alert', value: 'alert' },
          { label: 'Stacked', value: 'stacked' },
        ]}
      />
      <OptionRow
        label="Action button"
        value={hasAction}
        onChange={setHasAction}
        options={offOn}
      />
      <OptionRow
        label="Badge"
        value={hasBadge}
        onChange={setHasBadge}
        options={offOn}
      />
      <View style={styles.colorRow}>
        <Text style={[styles.label, { color: t.text }]}>Color</Text>
        <View style={styles.swatches}>
          {colors.map((option) => {
            const isSelected = option.value === color
            return (
              <Pressable
                key={option.label}
                testID={`Color: ${option.label}`}
                accessibilityRole="button"
                accessibilityLabel={`Color: ${option.label}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => setColor(option.value)}
                style={styles.swatchArea}
              >
                <View
                  style={[
                    styles.ring,
                    { borderColor: isSelected ? t.ink : 'transparent' },
                  ]}
                >
                  <View
                    style={[
                      styles.swatch,
                      {
                        backgroundColor: option.value ?? t.card,
                        borderColor: option.value ?? t.line,
                      },
                    ]}
                  />
                </View>
              </Pressable>
            )
          })}
        </View>
      </View>

      <Text
        testID="Code"
        selectable
        style={[
          styles.code,
          { color: t.text, backgroundColor: t.card, borderColor: t.line },
        ]}
      >
        {toCode(message, config)}
      </Text>

      <SectionTitle>More options</SectionTitle>
      <Input
        label="Title"
        value={customTitle}
        placeholder="Title"
        onChangeText={setCustomTitle}
      />
      <Input
        label="Message"
        value={customMessage}
        placeholder="Message"
        onChangeText={setCustomMessage}
      />
      <OptionRow
        label="Icon"
        value={hasCustomIcon}
        onChange={setHasCustomIcon}
        options={[
          { label: 'Type', value: false },
          { label: 'Custom', value: true },
        ]}
      />
      <OptionRow
        label="Font"
        value={fontFamily}
        onChange={setFontFamily}
        options={[
          { label: 'System', value: undefined },
          { label: 'Rubik', value: demoFonts.rubik },
          { label: 'Delius', value: demoFonts.delius },
        ]}
      />
      <OptionRow
        label="Duration"
        value={duration}
        onChange={setDuration}
        options={[
          { label: 'Auto', value: undefined },
          { label: '2 s', value: 2000 },
          { label: '8 s', value: 8000 },
          { label: 'Stay', value: 0 },
        ]}
      />
      <OptionRow
        label="Haptics"
        value={haptics}
        onChange={setHaptics}
        options={offOn}
      />
      <OptionRow
        label="Edge offset"
        value={offset}
        onChange={setOffset}
        options={[
          { label: 'Auto', value: undefined },
          { label: '0', value: 0 },
          { label: '24', value: 24 },
          { label: '96', value: 96 },
        ]}
      />
      <OptionRow
        label="Max toasts"
        value={maxToasts}
        onChange={setMaxToasts}
        options={[
          { label: 'Any', value: undefined },
          { label: '2', value: 2 },
          { label: '3', value: 3 },
        ]}
      />
      <OptionRow
        label="Max width"
        value={maxWidth}
        onChange={setMaxWidth}
        options={[
          { label: '480', value: undefined },
          { label: '320', value: 320 },
          { label: '600', value: 600 },
        ]}
      />
      <Button
        kind="secondary"
        title="Dismiss all toasts"
        style={styles.dismiss}
        onPress={dismissAllToasts}
      />
      <Button
        kind="plain"
        title="Test cases"
        onPress={() => navigation.navigate('TestCases')}
      />
    </Screen>
  )
}

function Input({
  label,
  value,
  placeholder,
  onChangeText,
}: {
  label: string
  value: string
  placeholder: string
  onChangeText: (text: string) => void
}) {
  const t = useTheme()
  return (
    <TextInput
      accessibilityLabel={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={t.muted}
      style={[
        styles.input,
        { color: t.text, backgroundColor: t.card, borderColor: t.line },
      ]}
    />
  )
}

const styles = StyleSheet.create({
  well: {
    minHeight: 100,
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderRadius: 22,
    justifyContent: 'center',
  },
  types: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
    marginBottom: 6,
  },
  type: {
    flexGrow: 1,
    flexBasis: '30%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  typeLabel: { fontSize: 14, fontWeight: '500' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  label: { fontSize: 15 },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  swatches: { flexDirection: 'row', gap: 2, marginRight: -7 },
  swatchArea: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: { padding: 2, borderWidth: 2, borderRadius: 999 },
  swatch: { width: 26, height: 26, borderRadius: 13, borderWidth: 1 },
  code: {
    marginTop: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: 12,
    lineHeight: 18,
  },
  input: {
    minHeight: 48,
    marginBottom: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    fontSize: 15,
  },
  dismiss: { marginTop: 16 },
})

export default Playground
