/**
 * Nitro Toast example app
 */

import React from 'react'
import { StatusBar } from 'react-native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import {
  createStaticNavigation,
  DefaultTheme,
  DarkTheme,
  type StaticParamList,
} from '@react-navigation/native'
import Activity from './src/screens/Activity'
import Home from './src/screens/Home'
import Inbox from './src/screens/Inbox'
import Playground from './src/screens/Playground'
import TestCases from './src/screens/TestCases'
import Upload from './src/screens/Upload'
import { useTheme } from './src/theme'

const RootStack = createNativeStackNavigator({
  // Screens draw their own header, see `Header` in src/components/ui.tsx.
  screenOptions: { headerShown: false },
  screens: { Home, Inbox, Upload, Activity, Playground, TestCases },
})

type RootStackParamList = StaticParamList<typeof RootStack>

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

const Navigation = createStaticNavigation(RootStack)

function App(): React.JSX.Element {
  const t = useTheme()
  const base = t.dark ? DarkTheme : DefaultTheme
  return (
    <>
      <StatusBar
        barStyle={t.dark ? 'light-content' : 'dark-content'}
        backgroundColor={t.bg}
      />
      <Navigation
        theme={{ ...base, colors: { ...base.colors, background: t.bg } }}
      />
    </>
  )
}

export default App
