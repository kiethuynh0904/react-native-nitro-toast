import React, { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { showToastPromise } from 'react-native-nitro-toast'
import { Button, Header, Icon, Screen } from '../components/ui'
import { useTheme } from '../theme'

/** Stands in for a real upload. */
const sendPhotos = (isOnline: boolean) =>
  new Promise<number>((resolve, reject) => {
    setTimeout(
      () =>
        isOnline ? resolve(24) : reject(new Error('The connection was lost')),
      2000
    )
  })

const Upload = () => {
  const t = useTheme()
  const [isSending, setIsSending] = useState(false)

  const upload = async (isOnline: boolean) => {
    setIsSending(true)
    try {
      await showToastPromise(
        sendPhotos(isOnline),
        {
          loading: '24 photos to your library',
          success: (count) => `${count} photos are in your library`,
          error: (e) =>
            e instanceof Error ? e.message : 'Something went wrong',
        },
        {
          position: 'top',
          haptics: true,
          loading: { title: 'Uploading' },
          success: { title: 'Uploaded' },
          error: {
            title: 'Upload stopped',
            duration: 10000,
            action: { label: 'Retry', onPress: () => upload(true) },
          },
        }
      )
    } catch {
      // The toast already reports the failure.
    } finally {
      setIsSending(false)
    }
  }

  return (
    <Screen header={<Header title="Upload" />} style={styles.content}>
      <View style={[styles.album, { backgroundColor: t.well }]}>
        <View>
          <View
            style={[
              styles.photo,
              styles.photoBehind,
              { backgroundColor: t.line },
            ]}
          />
          <View
            style={[
              styles.photo,
              { backgroundColor: t.card, borderColor: t.line },
            ]}
          >
            <Icon name="mountain-sun" size={44} color={t.muted} />
          </View>
        </View>
        <View>
          <Text style={[styles.albumTitle, { color: t.text }]}>
            Da Lat trip
          </Text>
          <Text style={[styles.albumDetail, { color: t.muted }]}>
            24 photos, 86 MB
          </Text>
        </View>
      </View>

      <Button
        title="Upload photos"
        disabled={isSending}
        onPress={() => upload(true)}
      />
      <Button
        kind="plain"
        title="Try it with a lost connection"
        disabled={isSending}
        onPress={() => upload(false)}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { paddingTop: 24, gap: 8 },
  album: {
    height: 320,
    marginBottom: 12,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  photo: {
    width: 116,
    height: 92,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoBehind: { position: 'absolute', top: -14, left: 16 },
  albumTitle: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  albumDetail: { marginTop: 2, fontSize: 14, textAlign: 'center' },
})

export default Upload
