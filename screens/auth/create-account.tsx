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

const CreateAccount = () => {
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
        <Text className="font-dmsans" style={styles.titleGreetings}>
          Create Account
        </Text>
        <Text className="font-dmsans text-[#707070] text-base mt-2">
          Let's get your profile set up. Please fill in the forms with your
          details to complete your registration.
        </Text>
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps="handled"
          className="mt-[30] flex-col">
          <UITextInput label="First Name" placeholder="Enter your first name" />
          <View className="mt-4">
            <UITextInput
              label="Last Name"
              placeholder="Enter your last email"
            />
          </View>
          <View className="mt-4">
            <UITextInput
              label="Name as you want it on certificate"
              placeholder="Name as you want it on certificate"
            />
          </View>
          <View>
            <UIPicker
              wrapperClassNames="mt-5"
              items={GENDER_LIST}
              placeholder={'Gender at Birth'}
              label="Gender at Birth"
            />
          </View>

          <View>
            <UIPicker
              wrapperClassNames="mt-5"
              items={COUNTRIES_LIST}
              placeholder={'Select your country'}
              label="Country"
            />
          </View>

          <View className="mt-4">
            <UITextInput
              label="Phone number"
              placeholder="(234) 123 456 7890"
              keyboardType="phone-pad"
            />
          </View>

          <View className="mt-8">
            <PrimaryButton
              title="Continue"
              onPress={() => {
                navigate.navigate('set-password');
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

export default CreateAccount;
