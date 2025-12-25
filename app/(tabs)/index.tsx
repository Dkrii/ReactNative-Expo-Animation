import SwipeDeck from '@/components/SwipeDeck'
import React from 'react'
import { View } from 'react-native'

const Home = () => {
  return (
    <View style={{ flex: 1, backgroundColor: '#ffffff' }}>
      <SwipeDeck />
    </View>
  )
}

export default Home