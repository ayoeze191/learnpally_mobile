import {useNavigation} from '@react-navigation/native';
import React, {useCallback, useEffect} from 'react';

import {StyleSheet, View, useWindowDimensions} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withRepeat,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import STORAGE from '../storage';

const AuthLoading = ({isAuthenticated, isAuthenticating}) => {
  console.log({
    isAuthenticated,
    isAuthenticating,
  });

  const navigate = useNavigation();

  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.5, {duration: 1000}),
      withTiming(1, {duration: 1000}),
    );
    opacity.value = withTiming(1, {duration: 2000});
    rotation.value = withTiming(15, {duration: 1000}); // Rotate slightly
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{scale: scale.value}, {rotate: `${rotation.value}deg`}],
    };
  });

  const textAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  const onComplete = useCallback(async () => {
    console.log('isAuthenticating', isAuthenticating, 'onComplete');

    if (isAuthenticating) return;
    const seenOnboarding = await STORAGE.NON_SECURE.getString(
      '@seenOnboarding',
    );
    console.log({seenOnboarding});
    // STORAGE.NON_SECURE.storeString('@seenOnboarding', '');
    setTimeout(() => {
      if (isAuthenticated) {
        navigate.navigate('Courses');
      } else {
        if (seenOnboarding) {
          navigate.navigate('signup');
        } else {
          navigate.navigate('onboarding');
        }
      }
    }, 5000);
  }, [isAuthenticated, isAuthenticating, navigate]);

  useEffect(() => {
    if (!isAuthenticating) {
      onComplete();
    }
  }, [isAuthenticating, onComplete]);

  if (!isAuthenticating) {
    return null;
  }

  return (
    <View className="absolute z-10 top-0 left-0 right-0 bottom-0 bg-white">
      <View style={styles.container}>
        <View style={styles.images}>
          <Animated.Image
            source={require('../assets/images/learnpally.png')}
            style={[styles.image, animatedStyle]}
            resizeMode={'contain'}
          />
        </View>
        <Animated.Text
          className="text-center text-xs text-gray-500 max-w-sm font-dmsans"
          style={[styles.text, textAnimatedStyle]}>
          Practicing for 18 minutes a day for more than a year makes you better
          than 95% of everyone in the world in that discipline.
        </Animated.Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  text: {
    textAlign: 'center',
    position: 'absolute',
    bottom: 35,
    padding: 20,
  },
  images: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  image: {
    width: 80,
    height: 80,
    position: 'absolute',
  },
});

export default AuthLoading;
