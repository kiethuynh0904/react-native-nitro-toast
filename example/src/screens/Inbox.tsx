import React, {useState} from 'react'
import {Pressable, StyleSheet} from 'react-native'
import {dismissToast, showToast} from 'react-native-nitro-toast'
import {Header, Icon, PersonRow, Screen} from '../components/ui'
import {useTheme} from '../theme'

type Mail = {id: string; initials: string; from: string; subject: string}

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
  {id: 'sofa', initials: 'HD', from: 'Ha Do', subject: 'Re: the blue sofa'},
]

const newMail: Mail = {
  id: 'keys',
  initials: 'MO',
  from: 'Mira Okafor',
  subject: 'The keys are at the front desk',
}

const Inbox = () => {
  const t = useTheme()
  const [archived, setArchived] = useState<readonly string[]>([])
  const [hasNewMail, setHasNewMail] = useState(false)

  const mails = (hasNewMail ? [newMail, ...inbox] : inbox).filter(
    (mail) => !archived.includes(mail.id),
  )

  const archive = (mail: Mail) => {
    setArchived((ids) => [...ids, mail.id])
    showToast(mail.subject, {
      type: 'success',
      title: 'Archived',
      position: 'bottom',
      duration: 5000,
      haptics: true,
      action: {
        label: 'Undo',
        onPress: () => setArchived((ids) => ids.filter((id) => id !== mail.id)),
      },
    })
  }

  const getMail = () => {
    setHasNewMail(false)
    setArchived((ids) => ids.filter((id) => id !== newMail.id))
    const toastId = showToast(newMail.subject, {
      toastId: 'new-mail',
      type: 'info',
      title: newMail.from,
      position: 'top',
      duration: 6000,
      badgeCount: 3,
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
        <Header title="Inbox" action={{label: 'Get mail', onPress: getMail}} />
      }
      style={styles.content}>
      {mails.map((mail) => (
        <PersonRow
          key={mail.id}
          initials={mail.initials}
          title={mail.from}
          subtitle={mail.subject}
          isHighlighted={mail.id === newMail.id}>
          <Pressable
            testID={`Archive ${mail.from}`}
            accessibilityRole="button"
            accessibilityLabel={`Archive ${mail.from}`}
            onPress={() => archive(mail)}
            style={({pressed}) => [
              styles.archive,
              pressed && {backgroundColor: t.well},
            ]}>
            <Icon name="box-archive" color={t.muted} />
          </Pressable>
        </PersonRow>
      ))}
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: {paddingHorizontal: 0},
  archive: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

export default Inbox
