import { View, Text , PermissionsAndroid, Alert, Button} from 'react-native'
import React, { useEffect } from 'react'
import Transfert from './src/Transfert'
import SendMoney from './src/SendMoney'
import messaging from '@react-native-firebase/messaging';

export default function App() {

  return (
    <View>
      <Text>Hello</Text>
      <Button title="Send Money" onPress={() => {}} />
    </View>
  )
}