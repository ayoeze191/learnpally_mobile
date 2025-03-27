import React, {useEffect} from 'react';

import {createStackNavigator} from '@react-navigation/stack';

import CourseScreen from '../screens/app/course';
import Learn from '../screens/app/learn';
import Video from '../screens/app/take_video';
import Certificate from '../screens/app/certificate';
import CourseDetails from '../screens/app/course_details';
import NewProfile from '../screens/app/new_profile';
import {EditProfile} from '../screens/app/profile/edit_profile';
import {MyCourses} from '../screens/app/profile/my_courses';
import {InviteUsers} from '../screens/app/profile/invite_users';
import {ManageSubscription} from '../screens/app/profile/manage_subscrition';
import {Achievement} from '../screens/app/profile/achievement';
import {CertificatePreview} from '../screens/app/profile/certificate-preview';

import notifee from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import {useAxios} from '../content/AxiosContext';
import {PermissionsAndroid, Platform} from 'react-native';
import useMixpanel from '../hooks/useMixpanel';

const Stack = createStackNavigator();

export enum NOTIFICATION_TYPE {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
}

export enum NOTIFICATION_ACTION {
  NONE = 'none',
  OPEN_LINK = 'open_link',
  OPEN_MODAL = 'open_modal',
  OPEN_ROUTE = 'open_route',
}

type Notification = {
  title: string;
  message: string;
  type: NOTIFICATION_TYPE;
  read: boolean;
  link?: string;
  action: NOTIFICATION_ACTION;
};

const AppNavigation = () => {
  const {authAxios} = useAxios();
  const mixpanel = useMixpanel();

  async function onMessageReceived(message: any) {
    mixpanel.track('notification_received', {
      title: message.data?.title,
      message: message.data?.message,
      type: message.data?.type,
      action: message.data?.action,
      link: message.data?.link,
      platform: Platform.OS,
    });

    // Create a channel for notifications (Android only)
    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
    });

    const data = message.data;
    const dataNotification = message.notification;

    // Extract notification data from message
    const notificationData: Notification = {
      title: data?.title || dataNotification?.title || '',
      message: data?.message || dataNotification?.body || '',
      type: (data?.type as NOTIFICATION_TYPE) || NOTIFICATION_TYPE.INFO,
      action: (data?.action as NOTIFICATION_ACTION) || NOTIFICATION_ACTION.NONE,
      link: data?.link,
      read: false,
    };

    // Display the notification with iOS support
    await notifee.displayNotification({
      title: notificationData.title,
      body: notificationData.message,
      ios: {
        foregroundPresentationOptions: {
          alert: true,
          badge: true,
          sound: true,
        },
      },
      android: {
        channelId,
        pressAction: {
          id: 'default',
        },
      },
    });
  }

  const _setUpMessaging = async () => {
    // Request iOS notification permissions
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    console.log('enabled', enabled);
    console.log('authStatus', authStatus);

    if (Platform.OS === 'android') {
      await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
    }

    if (enabled) {
      await messaging().registerDeviceForRemoteMessages();
      const token = await messaging().getToken();

      await authAxios?.post('/v1/user/fcm-token', {token});
    }
  };

  useEffect(() => {
    const messageListener = messaging().onMessage(onMessageReceived);
    messaging().setBackgroundMessageHandler(onMessageReceived);

    _setUpMessaging();

    return () => {
      messageListener();
    };
  }, []);

  return (
    <Stack.Navigator
      initialRouteName="Courses"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Courses" component={CourseScreen} />
      <Stack.Screen name="Learn" component={Learn} />
      <Stack.Screen name="Video" component={Video} />
      <Stack.Screen name="course_details" component={CourseDetails} />
      <Stack.Screen name="Profile_2" component={NewProfile} />
      <Stack.Screen name="edit_profile" component={EditProfile} />
      <Stack.Screen name="my_courses" component={MyCourses} />
      <Stack.Screen name="achievement" component={Achievement} />
      <Stack.Screen name="certificate_preview" component={CertificatePreview} />
      <Stack.Screen name="manage_subscription" component={ManageSubscription} />
      <Stack.Screen name="invite_users" component={InviteUsers} />

      <Stack.Screen
        name="Certificate"
        component={Certificate}
        options={{
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigation;
