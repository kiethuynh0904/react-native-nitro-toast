import React, { useCallback } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import {
  dismissToast,
  showToast,
  type AlertToastType,
} from 'react-native-nitro-toast'
import {
  Button,
  ListRow,
  RowGroup,
  Screen,
  SectionTitle,
} from '../components/ui'
import { typeColors, useTheme } from '../theme'

type Sample = {
  type: AlertToastType
  label: string
  title: string
  message: string
}

const samples: readonly Sample[] = [
  {
    type: 'success',
    label: 'Success',
    title: 'Saved',
    message: 'Your changes are live.',
  },
  {
    type: 'error',
    label: 'Error',
    title: 'Payment failed',
    message: 'Check your card and try again.',
  },
  {
    type: 'info',
    label: 'Info',
    title: 'Update ready',
    message: 'Restart to get version 2.4.',
  },
  {
    type: 'warning',
    label: 'Warning',
    title: 'Storage almost full',
    message: '1.2 GB left on this phone.',
  },
  {
    type: 'loading',
    label: 'Loading',
    title: 'Syncing',
    message: 'This takes a few seconds.',
  },
]

const sampleId = 'home-sample'

const Home = () => {
  const t = useTheme()
  const navigation = useNavigation()

  // Leaves with the screen, so it never covers the buttons of the next one.
  useFocusEffect(useCallback(() => () => dismissToast(sampleId), []))

  const show = (sample: Sample) =>
    showToast(sample.message, {
      // One id, so the next type replaces the toast on screen.
      toastId: sampleId,
      type: sample.type,
      title: sample.title,
      position: 'bottom',
      duration: 3000,
      haptics: true,
    })

  return (
    <Screen style={styles.content}>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: t.text }]}
      >
        Nitro Toast
      </Text>
      <Text style={[styles.subtitle, { color: t.muted }]}>
        Native toasts for React Native
      </Text>

      <SectionTitle>Tap to show a toast</SectionTitle>
      <View style={styles.types}>
        {samples.map((sample) => (
          <Pressable
            key={sample.type}
            testID={`Show ${sample.type}`}
            accessibilityRole="button"
            accessibilityLabel={`Show ${sample.label.toLowerCase()} toast`}
            onPress={() => show(sample)}
            style={({ pressed }) => [
              styles.type,
              {
                backgroundColor: pressed ? t.well : t.card,
                borderColor: t.line,
              },
            ]}
          >
            <View
              style={[styles.dot, { backgroundColor: typeColors[sample.type] }]}
            />
            <Text
              numberOfLines={1}
              style={[styles.typeLabel, { color: t.text }]}
            >
              {sample.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <SectionTitle>See it in an app</SectionTitle>
      <RowGroup>
        <ListRow
          icon="inbox"
          title="Inbox"
          subtitle="Undo an archive, tap to open new mail"
          opensScreen
          onPress={() => navigation.navigate('Inbox')}
        />
        <ListRow
          icon="arrow-up-from-bracket"
          title="Upload"
          subtitle="One toast, from loading to done"
          opensScreen
          onPress={() => navigation.navigate('Upload')}
        />
        <ListRow
          icon="layer-group"
          title="Team activity"
          subtitle="A stack that opens when tapped"
          opensScreen
          onPress={() => navigation.navigate('Activity')}
        />
      </RowGroup>

      <Button
        title="Open playground"
        testID="Playground"
        style={styles.button}
        onPress={() => navigation.navigate('Playground')}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { paddingTop: 8 },
  title: { fontSize: 34, fontWeight: '700', letterSpacing: -1 },
  subtitle: { marginTop: 4, fontSize: 15 },
  types: { flexDirection: 'row', gap: 8 },
  type: {
    flex: 1,
    minHeight: 72,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  typeLabel: { fontSize: 12, fontWeight: '500' },
  button: { marginTop: 16 },
})

export default Home
