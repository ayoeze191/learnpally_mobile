import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';

import Welcome from '../screens/auth/welcome';
import VerifyEmail from '../screens/auth/verify-email';
import Onboarding from '../screens/auth/onboarding';
import Signup from '../screens/auth/signup';
import Signin from '../screens/auth/signin';
import ForgetPassword from '../screens/auth/forget-password';
import EmailConfirmed from '../screens/auth/email-confirmed';
import CreateAccount from '../screens/auth/create-account';
import SetPassword from '../screens/auth/set-password';
import AccountCreated from '../screens/auth/account-created';
import VerifyPasswordToken from '../screens/auth/verify-password-token';
import ResetPassword from '../screens/auth/reset-password';
import PasswordResetSuccess from '../screens/auth/password-reset-success';

const Stack = createStackNavigator();

const AuthNavigation = () => {
  return (
    <Stack.Navigator initialRouteName="onboarding">
      <Stack.Screen
        name="onboarding"
        component={Onboarding}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="signup"
        component={Signup}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="forgot-password"
        component={ForgetPassword}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="signin"
        component={Signin}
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
        }}
      />
      <Stack.Screen
        name="email-confirmed"
        component={EmailConfirmed}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="create-account"
        component={CreateAccount}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="set-password"
        component={SetPassword}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="account-created"
        component={AccountCreated}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="verify-password-token"
        component={VerifyPasswordToken}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="reset-password"
        component={ResetPassword}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="password-reset-success"
        component={PasswordResetSuccess}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default AuthNavigation;
