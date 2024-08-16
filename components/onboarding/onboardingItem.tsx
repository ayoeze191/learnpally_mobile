import React from 'react';
import {useWindowDimensions} from 'react-native';
import {Image, Text, StyleSheet, ScrollView} from 'react-native';

export const OnboardingItem = ({item}) => {
  const {width} = useWindowDimensions();

  return (
    <ScrollView
      style={[
        styles.container,
        {
          width,
          backgroundColor: item.background,
          paddingTop: item.imageFirst ? 37 : 80,
        },
      ]}
      contentContainerStyle={{
        alignItems: 'center',
        justifyContent: 'flex-start',
      }}>
      {item.imageFirst && (
        <Image
          source={item.image}
          style={[
            styles.image,
            {
              width: width,
              height: width,
              marginTop: 0,
            },
          ]}
        />
      )}
      <Text className="font-dmsans" style={styles.title}>
        {item.title}
      </Text>
      <Text className="font-dmsans" style={styles.description}>
        {item.description}
      </Text>
      {!item.imageFirst && (
        <Image
          source={item.image}
          style={[
            styles.image,
            {
              width: width,
              height: width,
            },
          ]}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#D6C4EE',
    paddingTop: 80,
  },
  image: {
    resizeMode: 'contain',
    marginTop: 33,
    paddingHorizontal: 16 - 8,
  },
  title: {
    fontSize: 30,
    fontWeight: '400',
    color: '#1A2022',
    lineHeight: 45,
    paddingHorizontal: 16,
    letterSpacing: -0.129,
  },
  description: {
    fontSize: 16,
    paddingHorizontal: 16,
    color: '#4E4E4E',
    textAlign: 'left',
    marginTop: 16,
    fontWeight: '400',
    lineHeight: 24,
    letterSpacing: -0.069,
  },
});
