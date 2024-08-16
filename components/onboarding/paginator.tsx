import React from 'react';

import {View, StyleSheet, Animated, useWindowDimensions} from 'react-native';

export const Paginator = ({items, scrollX}) => {
  const {width} = useWindowDimensions();

  return (
    <View
      style={[
        styles.progressContainer,
        {
          width,
        },
      ]}>
      {items.map((_, index) => {
        const inputRange = [
          (index - 1) * width,
          index * width,
          (index + 1) * width,
        ];

        return (
          <Animated.View
            key={index}
            style={[
              styles.progress,
              {
                backgroundColor: scrollX.interpolate({
                  inputRange,
                  outputRange: ['#E7E6E7', '#744F87', '#744F87'],
                  extrapolate: 'clamp',
                }),
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    position: 'relative',
    paddingHorizontal: 16,
    top: -20,
  },
  progress: {
    width: '100%',
    height: 4,
    borderRadius: 8,
    backgroundColor: '#744F87',
    marginHorizontal: 5,
    flexShrink: 1,
  },
  progressInactive: {
    backgroundColor: '#E7E6E7',
  },
});
