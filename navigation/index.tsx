import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import AuthNavigation from './authNavigation';
import AppNavigation from './appNavigation';
import {useAuth} from '../content/AuthContext';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';
import {Colors} from '../theme/shared';

export default function NavigationIndex() {
  const {isAuthenticated, isAuthenticating} = useAuth();
  // const isAuthenticating = true;
  // const isAuthenticated = false;

  if (isAuthenticating) {
    return (
      <View style={styles.container}>
        <View></View>
        <View>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text className="font-now font-bold text-lg text-gray-800 mt-2 text-center">
            Setting things up...
          </Text>
        </View>
        <View className="mb-10">
          <Text className="text-center text-xs text-gray-400 max-w-sm font-now">
            Practicing for 18 minutes a day for more than a year makes you
            better than 95% of everyone in the world in that discipline.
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
    justifyContent: 'space-between',
    padding: 20,
  },
});
