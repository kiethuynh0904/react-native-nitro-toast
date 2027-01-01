import React, { useCallback, useEffect, useRef } from 'react'
import { StyleSheet } from 'react-native'
import {
  dismissToast,
  showToast,
  type AlertToastType,
} from 'react-native-nitro-toast'
import { Header, PersonRow, Screen } from '../components/ui'

type News = { type: AlertToastType; message: string }

const firstNews: readonly News[] = [
  { type: 'warning', message: 'Lan asked for a review' },
  { type: 'info', message: 'Jonas commented on your draft' },
  { type: 'success', message: 'Version 2.4 is live' },
]

const moreNews: readonly News[] = [
  { type: 'info', message: 'Amira joined the project' },
  { type: 'success', message: 'All checks passed' },
  { type: 'error', message: 'The nightly build failed' },
]

const feed = [
  { initials: 'LT', title: 'Lan opened a pull request', time: '9 minutes ago' },
  { initials: 'JP', title: 'Jonas left four comments', time: '32 minutes ago' },
  { initials: 'AR', title: 'Amira closed six issues', time: '1 hour ago' },
  { initials: 'SK', title: 'Soren tagged version 2.4', time: '2 hours ago' },
  { initials: 'HD', title: 'Ha updated the docs', time: 'Yesterday' },
  { initials: 'LT', title: 'Lan merged dark mode', time: 'Yesterday' },
] as const

const Activity = () => {
  const toastIds = useRef<string[]>([])
  const added = useRef(0)

  const show = useCallback((news: News) => {
    toastIds.current.push(
      showToast(news.message, {
        type: news.type,
        presentation: 'stacked',
        position: 'bottom',
        duration: 0,
        maxToasts: 4,
        haptics: true,
      })
    )
  }, [])

  // The stack builds up after the screen has opened, and leaves with it.
  useEffect(() => {
    const ids = toastIds.current
    const timers = firstNews.map((news, i) =>
      setTimeout(() => show(news), 600 + i * 400)
    )
    return () => {
      timers.forEach(clearTimeout)
      ids.forEach(dismissToast)
    }
  }, [show])

  const addOne = () => {
    const news = moreNews[added.current % moreNews.length]
    added.current += 1
    if (news) show(news)
  }

  return (
    <Screen
      header={
        <Header
          title="Team activity"
          action={{ label: 'Add one', onPress: addOne }}
        />
      }
      style={styles.content}
    >
      {feed.map((item) => (
        <PersonRow
          key={item.title}
          initials={item.initials}
          title={item.title}
          subtitle={item.time}
        />
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 0 },
})

export default Activity
