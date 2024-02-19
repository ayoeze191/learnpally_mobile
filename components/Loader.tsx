import {ActivityIndicator, View} from 'react-native';
import React from 'react';

const Loader = () => {
  return (
    <View className="w-full flex-1 bg-primary/20 items-center justify-center">
      <ActivityIndicator size="large" />
    </View>
  );
};

export default Loader;
