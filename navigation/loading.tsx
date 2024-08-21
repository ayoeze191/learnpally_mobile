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

  const {width} = useWindowDimensions();

  const navigate = useNavigation();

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

  const translateX1 = useSharedValue(width); // Image 1 starts off-screen left
  const translateX2 = useSharedValue(-width); // Image 2 starts off-screen right
  const translateY1 = useSharedValue(0);
  const translateY2 = useSharedValue(0);

  const textOpacity = useSharedValue(0);

  useEffect(() => {
    textOpacity.value = withTiming(1, {duration: 500}); // Fade in text

    translateX1.value = withTiming(0, {duration: 1000}); // Slide in image 1
    translateX2.value = withTiming(0, {duration: 1000}); // Slide in image 2

    translateY1.value = withRepeat(
      withSequence(
        // withSpring(20, {damping: 2, stiffness: 100}), // Move up
        // withSpring(40, {damping: 2, stiffness: 100}), // Move down
        withSpring(-15, {damping: 2, stiffness: 100}), // Move up
      ),
      1, // Repeat 3 times
    );

    translateY2.value = withRepeat(
      withSequence(
        // withSpring(-20, {damping: 2, stiffness: 100}), // Move down
        // withSpring(-40, {damping: 2, stiffness: 100}), // Move up
        withSpring(15, {damping: 2, stiffness: 100}), // Move down/ Move down
      ),
      1, // Repeat 3 times
    );

    // Final positions
    translateX1.value = withTiming(width * 0.085, {duration: 500}, () =>
      runOnJS(onComplete)(),
    );
    translateX2.value = withTiming(-width * 0.085, {duration: 500});

    // translateY1.value = withTiming(-15, {duration: 500});
    // translateY2.value = withTiming(15, {duration: 500});
  }, []);

  const animatedStyle1 = useAnimatedStyle(() => {
    return {
      transform: [
        {translateX: translateX1.value},
        {translateY: translateY1.value},
      ],
    };
  });

  const animatedStyle2 = useAnimatedStyle(() => {
    return {
      transform: [
        {translateX: translateX2.value},
        {translateY: translateY2.value},
      ],
    };
  });

  const animatedStyle3 = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
    };
  });

  if (!isAuthenticating) {
    return null;
  }

  return (
    <View className="absolute z-10 top-0 left-0 right-0 bottom-0 bg-white">
      <View style={styles.container}>
        <View style={styles.images}>
          <Animated.Image
            source={require('../assets/images/logo/right.png')}
            style={[styles.image, animatedStyle2]}
            resizeMode={'contain'}
          />
          <Animated.Image
            source={require('../assets/images/logo/left.png')}
            style={[styles.image, animatedStyle1]}
            resizeMode={'contain'}
          />
        </View>
        <Animated.Text
          className="text-center text-xs text-gray-500 max-w-sm font-dmsans"
          style={[styles.text, animatedStyle3]}>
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
