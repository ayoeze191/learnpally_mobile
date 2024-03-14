import {View, Image, ActivityIndicator} from 'react-native';
import React from 'react';
import {Colors} from '../theme/shared';
// import Animated, {useSharedValue} from 'react-native-reanimated';
import useGlobalLoader from '../state/globalLoader';

const GlobalLoader = () => {
  const globalLoader = useGlobalLoader();

  return (
    globalLoader.show && (
      <View className="flex-1 bg-black/40 items-center justify-center absolute h-full w-full">
        <View className="bg-white rounded-md p-5 px-10">
          <Image
            resizeMode="contain"
            source={require('../assets/images/learnpally.png')}
            className="w-20 h-20 mr-2 object-contain mb-2"
          />
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </View>
    )
  );
};

export default GlobalLoader;
