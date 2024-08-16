import React from 'react';

import {
  View,
  StyleSheet,
  Pressable,
  Text,
  useWindowDimensions,
} from 'react-native';
import Icon from '../../assets/svgs';

export const OnboardingAction = ({item, scrollTo, onSkip}) => {
  const {width} = useWindowDimensions();

  return (
    <View style={[styles.btnWrapper, {top: item.imageFirst ? 0 : -20}]}>
      <Pressable
        onPress={scrollTo}
        style={[
          styles.btn,
          {
            width: width - 16 * 2,
          },
        ]}>
        <Text className="font-dmsans" style={styles.btnText}>
          Next
        </Text>
        <View style={styles.btnIcon}>
          <Icon.ChevronRight />
        </View>
      </Pressable>
      <Pressable style={[styles.btn, styles.btnSkip]} onPress={onSkip}>
        <View style={styles.btnSkipIcon}>
          <Icon.CloseX24 fill="#4E4E4E" />
        </View>
        <Text className="font-dmsans" style={styles.btnSkipText}>
          Skip
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  btnWrapper: {
    paddingHorizontal: 16,
    top: -20,
  },
  btn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#604170',
    borderRadius: 8,
    paddingHorizontal: 16,
    height: 52,
    width: '100%',
    marginTop: 9,
    borderRightColor: '#ECE4EF',
    borderRightWidth: 2,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 24,
    letterSpacing: -0.43,
    marginLeft: 10 + 24,
  },
  btnIcon: {},
  btnSkip: {
    backgroundColor: 'transparent',
    justifyContent: 'flex-start',
    borderRightWidth: 0,
  },
  btnSkipText: {
    color: '#604170',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 24,
    letterSpacing: -0.43,
  },
  btnSkipIcon: {
    marginRight: 10,
  },
});
