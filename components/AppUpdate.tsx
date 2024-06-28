import {View, Text, StyleSheet, Linking, Image, Pressable} from 'react-native';
import React, {useEffect} from 'react';
import {checkVersion} from 'react-native-check-version';
import {PrimaryButton} from '../components/Button';
import DeviceInfo from 'react-native-device-info';
import Icon from '../assets/svgs';
import useMixpanel from '../hooks/useMixpanel';

const AppUpdate = () => {
  const mixpanel = useMixpanel();
  const [checkingVersion, setCheckingVersion] = React.useState(false);
  const [needsUpdate, setNeedsUpdate] = React.useState(false);
  const [versionInfo, setVersionInfo] = React.useState(null);
  const [close, setClose] = React.useState(false);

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

  if (!needsUpdate || close || checkingVersion) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.modal}
        onPress={() => {
          mixpanel.track('App Update Modal - Area Clicked', {
            version: versionInfo?.version,
          });
        }}>
        <View style={styles.imageView}>
          <Pressable
            onPress={() => {
              setClose(true);
              mixpanel.track('App Update Modal - Closed', {
                version: versionInfo?.version,
              });
            }}
            style={styles.closeX}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Icon.CloseX12 fill="#000000" />
          </Pressable>
          <Image
            source={require('../assets/images/update2x.png')}
            style={styles.image}
          />
        </View>
        <View style={styles.textView}>
          <Text style={styles.title}>New Version Available!</Text>
          <Text style={styles.description}>
            Hi there! We have released a new version of the app to improve your
            experience. Please update the app to the best version to continue
            learning.
          </Text>
          <PrimaryButton
            wrapperClassNames={'mt-4 w-[80%] mx-auto'}
            title="UPDATE NOW"
            onPress={() => {
              mixpanel.track('App Update Modal - Update Now', {
                version: versionInfo?.version,
              });
              Linking.openURL(versionInfo?.url);
            }}
          />
        </View>
      </Pressable>
    </View>
  );
};

export default AppUpdate;

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    paddingHorizontal: 42,
    overflow: 'hidden',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 8,
    width: '100%',
    position: 'relative',
  },
  imageView: {
    position: 'relative',
  },
  closeX: {
    position: 'absolute',
    top: 15,
    right: 15,
    padding: 10,
    zIndex: 999,
  },
  image: {
    height: 158,
    width: '100%',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  textView: {
    padding: 20,
  },
  title: {
    color: '#4E4E4E',
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'DM Sans',
    letterSpacing: -0.103,
    lineHeight: 36,
  },
  description: {
    color: '#878787',
    fontSize: 16,
    fontFamily: 'DM Sans',
    lineHeight: 24,
    marginTop: 3.5,
    letterSpacing: -0.43,
  },
});

{
  /* <PrimaryButton
            wrapperClassNames={'mt-4'}
            title="Update Now"
            onPress={() => {
              Linking.openURL(versionInfo?.url);
            }}
          /> */
}
