import React, {useEffect} from 'react';
import {Link, NavigationContainer} from '@react-navigation/native';
import AuthNavigation from './authNavigation';
import AppNavigation from './appNavigation';
import {useAuth} from '../content/AuthContext';
import {ActivityIndicator, Linking, StyleSheet, Text, View} from 'react-native';
import {Colors} from '../theme/shared';
import {checkVersion} from 'react-native-check-version';
import {PrimaryButton} from '../components/Button';
import {ArrowPathIcon} from 'react-native-heroicons/micro';
import DeviceInfo from 'react-native-device-info';

export default function NavigationIndex() {
  const {isAuthenticated, isAuthenticating} = useAuth();
  const [checkingVersion, setCheckingVersion] = React.useState(false);
  const [needsUpdate, setNeedsUpdate] = React.useState(false);
  const [versionInfo, setVersionInfo] = React.useState(null);

  useEffect(() => {
    const checkAppVersion = async () => {
      setCheckingVersion(true);
      const version = await checkVersion({
        currentVersion: DeviceInfo.getBuildNumber(),
      });
      setVersionInfo(version);

      if (version.needsUpdate) {
        setNeedsUpdate(true);
      } else {
        setNeedsUpdate(false);
      }
      setCheckingVersion(false);
    };

    checkAppVersion();
  }, []);

  if (needsUpdate) {
    return (
      <View style={styles.container}>
        <View></View>
        <View>
          <View className="flex items-center mb-5">
            <ArrowPathIcon size={75} color={Colors.primary} />
          </View>
          <Text className="font-dmsans font-bold text-xl text-gray-800 mt-2 text-center">
            Update Required
          </Text>
          <Text className="text-center text-gray-400 mt-2">
            Hi there! We have released a new version of the app to improve your
            experience. Please update the app to the latest version to continue
            learning.
          </Text>
          <View>
            <PrimaryButton
              wrapperClassNames={'mt-4'}
              title="Update Now"
              onPress={() => {
                Linking.openURL(versionInfo?.url);
              }}
            />
          </View>
        </View>
        <View className="mb-10">
          <Text className="text-center text-xs text-gray-400 max-w-sm font-dmsans">
            Practicing for 18 minutes a day for more than a year makes you
            better than 95% of everyone in the world in that discipline.
          </Text>
        </View>
      </View>
    );
  }

  if (isAuthenticating || checkingVersion) {
    return (
      <View style={styles.container}>
        <View></View>
        <View>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text className="font-dmsans font-bold text-lg text-gray-800 mt-2 text-center">
            Setting things up...
          </Text>
        </View>
        <View className="mb-10">
          <Text className="text-center text-xs text-gray-400 max-w-sm font-dmsans">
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
