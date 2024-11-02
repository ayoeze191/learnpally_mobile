import React, {useEffect, useRef} from 'react';
import {View, Text, Animated, StyleSheet, Dimensions} from 'react-native';

interface MarqueeText {
  text: string;
  speed?: number;
  flashy?: boolean;
}

// Get the device width
const {width} = Dimensions.get('window');

const MarqueeText = ({text, speed = 50, flashy = false}: MarqueeText) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const colorAnimatedValue = useRef(new Animated.Value(0)).current;
  const textWidth = width * 2; // Set a length longer than screen width

  useEffect(() => {
    // Start scrolling
    const startScrolling = () => {
      animatedValue.setValue(-width); // Start from outside of the left edge
      Animated.loop(
        Animated.timing(animatedValue, {
          toValue: textWidth,
          duration: speed * 100,
          useNativeDriver: true,
        }),
      ).start();
    };

    startScrolling();

    // If flashy is enabled, start color animation
    if (flashy) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(colorAnimatedValue, {
            toValue: 1,
            duration: 500,
            useNativeDriver: false,
          }),
          Animated.timing(colorAnimatedValue, {
            toValue: 0,
            duration: 500,
            useNativeDriver: false,
          }),
        ]),
      ).start();
    }
  }, [animatedValue, colorAnimatedValue, speed, textWidth, flashy]);

  // Interpolating color change for flashy effect
  const textColor = colorAnimatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#ff0000', '#00ff00'], // Change colors between red and green
  });

  return (
    <View style={styles.container}>
      <Animated.Text
        style={[
          styles.marqueeText,
          {transform: [{translateX: animatedValue}]},
          flashy && {color: textColor}, // Apply flashy color if enabled
        ]}>
        {text}
      </Animated.Text>
    </View>
  );
};

const App = () => {
  return (
    <View style={styles.appContainer}>
      <MarqueeText
        text="This is a scrolling marquee text in React Native!"
        speed={30}
        flashy={true} // Enable flashy effect
      />
    </View>
  );
};

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  container: {
    width: width,
    overflow: 'hidden',
  },
  marqueeText: {
    fontSize: 24,
    color: '#ff0000', // Default color if flashy is off
    fontWeight: 'bold',
    width: width * 2, // Extend width to allow continuous scrolling
  },
});

export default App;
