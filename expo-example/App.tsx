import { Button, StyleSheet, View } from 'react-native'
import { showToast, showToastPromise } from 'react-native-nitro-toast'

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

export default function App() {
  return (
    <View style={styles.screen}>
      <Button
        title="Show a toast"
        onPress={() =>
          showToast('Your changes are live.', {
            type: 'success',
            title: 'Saved',
            haptics: true,
          })
        }
      />
      <Button
        title="Follow a promise"
        onPress={() =>
          showToastPromise(
            wait(1500),
            {
              loading: 'Sending photos',
              success: 'Photos sent',
              error: 'Something went wrong',
            },
            { position: 'top' }
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    gap: 24,
    backgroundColor: '#fff',
  },
})
