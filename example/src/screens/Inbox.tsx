import React, { useState } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { dismissToast, showToast } from 'react-native-nitro-toast'
import { Header, Icon, PersonRow, Screen } from '../components/ui'
import { useTheme } from '../theme'

type Mail = { id: string; initials: string; from: string; subject: string }

const inbox: readonly Mail[] = [
  {
    id: 'notes',
    initials: 'JP',
    from: 'Jonas Peeters',
    subject: 'Notes from Tuesday',
  },
  {
    id: 'photos',
    initials: 'LT',
    from: 'Lan Tran',
    subject: 'Photos from the Da Lat trip',
  },
  {
    id: 'lunch',
    initials: 'AR',
    from: 'Amira Rahman',
    subject: 'Can we move lunch to one?',
  },
  {
    id: 'draft',
    initials: 'SK',
    from: 'Soren Kjaer',
    subject: 'Draft two is ready to read',
  },
  {
    id: 'rides',
    initials: 'CB',
    from: 'City Bikes',
    subject: 'Your October rides',
  },
  { id: 'sofa', initials: 'HD', from: 'Ha Do', subject: 'Re: the blue sofa' },
]

const newMails: readonly Mail[] = [
  {
    id: 'keys',
    initials: 'MO',
    from: 'Mira Okafor',
    subject: 'The keys are at the front desk',
  },
  {
    id: 'tickets',
    initials: 'NL',
    from: 'Night Line',
    subject: 'Your tickets for Friday',
  },
  {
    id: 'recipe',
    initials: 'PS',
    from: 'Priya Shah',
    subject: 'The soup recipe you asked for',
  },
]

const isNew = (id: string) => newMails.some((mail) => mail.id === id)

const Inbox = () => {
  const t = useTheme()
  const [archived, setArchived] = useState<readonly string[]>([])
  const [hasNewMail, setHasNewMail] = useState(false)

  const mails = (hasNewMail ? [...newMails, ...inbox] : inbox).filter(
    (mail) => !archived.includes(mail.id)
  )

  const archive = (mail: Mail) => {
    setArchived((ids) => [...ids, mail.id])
    showToast(mail.subject, {
      type: 'success',
      title: 'Archived',
      position: 'bottom',
      duration: 8000,
      haptics: true,
      action: {
        label: 'Undo',
        onPress: () => setArchived((ids) => ids.filter((id) => id !== mail.id)),
      },
    })
  }

  const getMail = () => {
    setHasNewMail(false)
    setArchived((ids) => ids.filter((id) => !isNew(id)))
    const toastId = showToast('The keys are at the front desk', {
      toastId: 'new-mail',
      type: 'info',
      title: 'Mira Okafor',
      position: 'top',
      duration: 10000,
      badgeCount: newMails.length,
      haptics: true,
      onPress: () => {
        setHasNewMail(true)
        dismissToast(toastId)
      },
    })
  }

  return (
    <Screen
      header={
        <Header
          title="Inbox"
          action={{ label: 'Get mail', onPress: getMail }}
        />
      }
      style={styles.content}
    >
      {mails.map((mail) => (
        <PersonRow
          key={mail.id}
          initials={mail.initials}
          title={mail.from}
          subtitle={mail.subject}
          isHighlighted={isNew(mail.id)}
        >
          <Pressable
            testID={`Archive ${mail.from}`}
            accessibilityRole="button"
            accessibilityLabel={`Archive ${mail.from}`}
            onPress={() => archive(mail)}
            style={({ pressed }) => [
              styles.archive,
              pressed && { backgroundColor: t.well },
            ]}
          >
            <Icon name="box-archive" color={t.muted} />
          </Pressable>
        </PersonRow>
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 0 },
  archive: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default Inbox
