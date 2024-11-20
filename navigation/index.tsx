import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import AuthNavigation from './authNavigation';
import AppNavigation from './appNavigation';
import {useAuth} from '../content/AuthContext';
import AuthLoading from './loading';
import {ActivityIndicator, View} from 'react-native';
import {Colors} from '../theme/shared';

export default function NavigationIndex() {
  const {isAuthenticated, isAuthenticating} = useAuth();

  console.log({isAuthenticated, isAuthenticating, NavigationIndex: true});

  return (
    <NavigationContainer
      fallback={
        <>
          <View
            style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <ActivityIndicator color={Colors.primary} />
          </View>
        </>
      }
      linking={{
        prefixes: [
          'https://learnpally.com',
          'learnpally://',
          'https://learn.learnpally.com',
        ],
      }}>
      {/* {isAuthenticating && ( */}
      <AuthLoading
        isAuthenticated={isAuthenticated}
        isAuthenticating={isAuthenticating}
      />
      {/* )} */}
      {isAuthenticated ? <AppNavigation /> : <AuthNavigation />}
    </NavigationContainer>
  );
}
