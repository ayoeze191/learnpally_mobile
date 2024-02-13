import 'react-native-gesture-handler';
import React from 'react';
import {Text, View} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <View className="flex items-center justify-center">
        <Text className="text-4xl">learnpally;</Text>
      </View>
    </GestureHandlerRootView>
  );
}

export default App;
