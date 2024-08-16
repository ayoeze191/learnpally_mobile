import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import AuthNavigation from './authNavigation';
import AppNavigation from './appNavigation';
import {useAuth} from '../content/AuthContext';
import AuthLoading from './loading';

export default function NavigationIndex() {
  const {isAuthenticated, isAuthenticating} = useAuth();

  return (
    <NavigationContainer>
      {isAuthenticating ? (
        <AuthLoading isAuthenticated={isAuthenticated} />
      ) : null}
      {isAuthenticated ? <AppNavigation /> : <AuthNavigation />}
    </NavigationContainer>
  );
}
