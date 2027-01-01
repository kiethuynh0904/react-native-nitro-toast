import React, { useState } from 'react'
import { Alert, I18nManager } from 'react-native'
import { showToast, type ToastDismissReason } from 'react-native-nitro-toast'
import { Header, ListRow, RowGroup, Screen } from '../components/ui'

/**
 * Edge cases for the UI tests in `.maestro`, which find rows by title. Features
 * are shown in the other screens.
 */
const TestCases = () => {
  const [lastReason, setLastReason] = useState<ToastDismissReason>()

  const showInOrder = () =>
    ['First', 'Second', 'Third'].forEach((title) =>
      showToast('Shown in call order', {
        title,
        type: 'info',
        position: 'top',
        duration: 8000,
      })
    )

  const showBothEdges = () => {
    showToast('I stay at the bottom', { type: 'info', duration: 8000 })
    showToast('I stay at the top', {
      type: 'success',
      position: 'top',
      duration: 8000,
    })
  }

  const showHoldToPause = () =>
    showToast('Press and hold me, the timer pauses while held.', {
      title: 'Hold to pause',
      type: 'info',
      duration: 8000,
    })

  const showDismissReason = () =>
    showToast('Message archived', {
      type: 'success',
      duration: 8000,
      action: {
        label: 'Undo',
        onPress: () =>
          showToast('Message restored', { type: 'info', position: 'top' }),
      },
      onDismiss: setLastReason,
    })

  const showDeck = (position: 'top' | 'bottom') =>
    ['Build passed', 'Review requested', 'New comment'].forEach((message) =>
      showToast(message, {
        type: 'info',
        presentation: 'stacked',
        position,
        duration: 0,
        onPress: () => Alert.alert('Toast tapped', message),
      })
    )

  return (
    <Screen header={<Header title="Test cases" />}>
      <RowGroup>
        <ListRow
          icon="list-ol"
          title="Three at once"
          subtitle="Called back to back, shown in call order"
          onPress={showInOrder}
        />
        <ListRow
          icon="arrows-up-down"
          title="Top and bottom together"
          subtitle="Each toast keeps its own position"
          onPress={showBothEdges}
        />
        <ListRow
          icon="pause"
          title="Hold to pause"
          subtitle="Holding a toast stops its timer"
          onPress={showHoldToPause}
        />
        <ListRow
          icon="rotate-left"
          title="Dismiss reason"
          subtitle={`Last dismissal: ${lastReason ?? 'none yet'}`}
          onPress={showDismissReason}
        />
        <ListRow
          icon="arrow-up"
          title="Top stack"
          subtitle="Opens downwards, newest at the edge"
          onPress={() => showDeck('top')}
        />
        <ListRow
          icon="arrow-down"
          title="Bottom stack"
          subtitle="The first tap opens it, the next presses a toast"
          onPress={() => showDeck('bottom')}
        />
        <ListRow
          icon="right-left"
          title="Right to left"
          subtitle={`Turned ${
            I18nManager.isRTL ? 'on' : 'off'
          }, changes after a restart`}
          onPress={() => I18nManager.forceRTL(!I18nManager.isRTL)}
        />
      </RowGroup>
    </Screen>
  )
}

export default TestCases
