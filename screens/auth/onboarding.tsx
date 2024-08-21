import React, {useEffect} from 'react';

import {FlatList, Text, Animated, StyleSheet, View} from 'react-native';
import {OnboardingItem} from '../../components/onboarding/onboardingItem';
import {Paginator} from '../../components/onboarding/paginator';
import {OnboardingAction} from '../../components/onboarding/action';
import STORAGE from '../../storage';
import {useNavigation} from '@react-navigation/native';

const data = [
  {
    id: '1',
    background: '#D6C4EE',
    title: (
      <Text>
        <Text className="font-medium">Customize </Text>Your Learning:{' '}
        <Text className="font-medium">Build </Text>a Path That Aligns with Your
        <Text className="font-medium"> Goals </Text>and
        <Text className="font-medium"> Dreams</Text>.
      </Text>
    ),
    description:
      'Our platform allows you focus on what matters most to you, ensuring that your education is as unique as your ambitions.',
    image: require('../../assets/images/onboarding/00111.png'),
  },
  {
    id: '2',
    background: '#FFEFC0',
    imageFirst: true,
    title: (
      <Text>
        Learn, <Text className="font-medium">Earn </Text>, and Lead: Tailored
        Education for Real-World <Text className="font-medium">Impact </Text>
      </Text>
    ),
    description: (
      <Text>
        Empower yourself with skills to earn at a global level.{' '}
        <Text className="font-medium">Learnpally </Text>provides the tools and
        network for global participation and leadership in your field.
      </Text>
    ),
    image: require('../../assets/images/onboarding/0022.png'),
  },
  {
    id: '3',
    background: '#CEEACA',
    title: (
      <Text>
        <Text className="font-medium">Transform </Text> Your Life: Gain the
        <Text className="font-medium">Skills </Text> and Confidence to Lead and
        Make a <Text className="font-medium">Difference </Text>.
      </Text>
    ),
    description:
      'Empower yourself with skills that increases access to global opportunities and ups your earning potential by a 100x.',
    image: require('../../assets/images/onboarding/0033.png'),
  },
];

const Onboarding = () => {
  const slideRef = React.useRef(null);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const scrollX = React.useRef(new Animated.Value(0)).current;

  const navigate = useNavigation();

  const viewableItemsChanged = React.useRef(({viewableItems}) => {
    setCurrentIndex(viewableItems[0].index);
  }).current;

  const viewConfig = React.useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;

  const scrollTo = () => {
    if (currentIndex < data.length - 1) {
      slideRef?.current.scrollToIndex({index: currentIndex + 1});
      if (currentIndex === data.length - 2) {
        STORAGE.NON_SECURE.storeString('@seenOnboarding', 'true');
      }
    } else {
      toWelcome();
    }
  };

  const toWelcome = () => {
    // TODO: save last time user saw onboarding
    STORAGE.NON_SECURE.storeString('@seenOnboarding', 'true');
    navigate.navigate('signup');
  };

  useEffect(() => {
    (async () => {
      const seenOnboarding = await STORAGE.NON_SECURE.getString(
        '@seenOnboarding',
      );
      if (seenOnboarding) {
        navigate.navigate('signup');
      }
    })();
  }, []);

  return (
    <View style={styles.container}>
      <View style={{flex: 3, position: 'relative'}}>
        <FlatList
          ref={slideRef}
          data={data}
          renderItem={({item}) => <OnboardingItem item={item} />}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          keyExtractor={item => item.id}
          scrollEventThrottle={32}
          onScroll={Animated.event(
            [{nativeEvent: {contentOffset: {x: scrollX}}}],
            {useNativeDriver: false},
          )}
          onViewableItemsChanged={viewableItemsChanged}
          viewabilityConfig={viewConfig}
        />
        <View className="absolute bottom-8">
          <Paginator items={data} scrollX={scrollX} />
          <OnboardingAction
            item={data}
            scrollTo={scrollTo}
            onSkip={toWelcome}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default Onboarding;
