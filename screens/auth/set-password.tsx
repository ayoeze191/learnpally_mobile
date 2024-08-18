import React from 'react';

import {StyleSheet, SafeAreaView, Text, ScrollView, View} from 'react-native';
import {UIPasswordInput, UIPicker, UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {OAuthButton} from '../../components/Button/OAuthButton';
import {useNavigation} from '@react-navigation/native';
import {ChevronLeftIcon} from 'react-native-heroicons/outline';
import COUNTRIES from '../../assets/data/counties.json';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';

const COUNTRIES_LIST = COUNTRIES.map(country => {
  return {
    value: country.name,
    label: country.name,
  };
});

const GENDER_LIST = [
  {value: 'Male', label: 'Male'},
  {value: 'Female', label: 'Female'},
];

const SetPassword = () => {
  const navigate = useNavigation();
  const signup = () => {
    navigate.navigate('signup');
  };
  const toForgetPassword = () => {
    navigate.navigate('forgot-password');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flex: 1,
        }}>
        <ChevronLeftIcon
          className="w-6 h-6"
          color={'#000'}
          onPress={navigate.goBack}
        />
        <Text className="font-dmsans" style={styles.titleGreetings}>
          Set Password
        </Text>
        <Text className="font-dmsans text-[#707070] text-base mt-2">
          For security, Secure your account by creating a strong password.
        </Text>
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps="handled"
          className="mt-[30] flex-col">
          <UIPasswordInput label="Password" placeholder="Enter your password" />
          <View className="mt-4">
            <UIPasswordInput
              label="Confirm Password"
              placeholder="Confirm your password"
            />
          </View>

          <View className="mt-8">
            <PrimaryButton
              title="Sign in"
              onPress={() => {
                navigate.navigate('account-created');
              }}
            />
          </View>
        </KeyboardAwareScrollView>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollView: {
    marginTop: 20.52,
    paddingHorizontal: 16,
    flex: 1,
    position: 'relative',
  },
  logo: {},
  titleGreetings: {
    color: '#744F87',
    fontSize: 32,
    fontWeight: '400',
    lineHeight: 38.5,
    letterSpacing: -0.128,
    marginTop: 24.52,
  },
});

export default SetPassword;
