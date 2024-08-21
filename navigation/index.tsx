import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import AuthNavigation from './authNavigation';
import AppNavigation from './appNavigation';
import {useAuth} from '../content/AuthContext';
import AuthLoading from './loading';

export default function NavigationIndex() {
  const {isAuthenticated, isAuthenticating} = useAuth();

  console.log({isAuthenticated, isAuthenticating, NavigationIndex: true});

  return (
    <NavigationContainer>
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
