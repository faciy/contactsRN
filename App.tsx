import { View, Text , PermissionsAndroid, Alert} from 'react-native'
import React, { useEffect } from 'react'
import Transfert from './src/Transfert'
import SendMoney from './src/SendMoney'
import messaging from '@react-native-firebase/messaging';

export default function App() {

  const requestPermission = async () => {
    try{
      const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);

    if (result === PermissionsAndroid.RESULTS.GRANTED) {
      console.log('Permission granted');
      requestToken();
    } else {
      Alert.alert('Permission denied');
      console.log('Permission denied');
    }
    } catch (error) {
      console.log('Error:', error);
    }

  }

  const requestToken = async () => {
    try{
      await messaging().registerDeviceForRemoteMessages();
    const token = await messaging().getToken();
    console.log('Token:', token);
    } catch (error) {
      console.log('Error:', error);
    }
  }

  useEffect(() => {
    requestPermission();
  }, []);

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      Alert.alert('A new FCM message arrived!', JSON.stringify(remoteMessage));
    });

    return unsubscribe;
  }, []);

  return (
    // <SendMoney />
    // <Transfert />
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Hello</Text>
    </View>
  )
}