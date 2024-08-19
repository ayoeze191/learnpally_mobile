import {View, Image, ActivityIndicator} from 'react-native';
import React from 'react';
import {Colors} from '../theme/shared';
// import Animated, {useSharedValue} from 'react-native-reanimated';
import useGlobalLoader from '../state/globalLoader';

const GlobalLoader = () => {
  const globalLoader = useGlobalLoader();

  return (
    globalLoader.show && (
      <View className="flex-1 bg-black/60 items-center justify-center absolute h-full w-full">
        <View className="bg-white p-5 rounded">
          <ActivityIndicator size="small" color={Colors.primary} />
        </View>
      </View>
    )
  );
};

export default GlobalLoader;
