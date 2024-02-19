import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import AuthNavigation from './authNavigation';
import AppNavigation from './appNavigation';
import {useAuth} from '../content/AuthContext';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';

export default function NavigationIndex() {
  const {isAuthenticated, isAuthenticating} = useAuth();

  if (isAuthenticating) {
    return (
      <View style={styles.container}>
        <View>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text className="font-now font-bold text-lg text-gray-800 mt-2">
            Preparing your account...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppNavigation /> : <AuthNavigation />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
