import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';

import Welcome from '../screens/auth/welcome';
import VerifyEmail from '../screens/auth/verify-email';
import Onboarding from '../screens/auth/onboarding';
import Login from '../screens/auth/login';

const Stack = createStackNavigator();

const AuthNavigation = () => {
  return (
    <Stack.Navigator initialRouteName="welcome">
      <Stack.Screen
        name="onboarding"
        component={Onboarding}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="login"
        component={Login}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="welcome"
        component={Welcome}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="verify-email"
        component={VerifyEmail}
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
};

export default AuthNavigation;
