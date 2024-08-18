import React from 'react';

import {
  StyleSheet,
  Image,
  SafeAreaView,
  Text,
  ScrollView,
  View,
  Pressable,
} from 'react-native';
import {UIPasswordInput, UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {OAuthButton} from '../../components/Button/OAuthButton';
import {useNavigation} from '@react-navigation/native';

const Signin = () => {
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
        contentContainerStyle={{
          flex: 1,
        }}>
        <Image
          source={require('../../assets/images/learnpally_icon_text.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text className="font-dmsans" style={styles.titleGreetings}>
          Willkommen
        </Text>
        <View className="mt-[30] flex-col">
          <UITextInput label="Email" placeholder="Enter your email" />
          <View className="mt-5">
            <UIPasswordInput label="Password" placeholder="Enter password" />
            <Pressable onPress={toForgetPassword}>
              <Text className="text-right text-[#744F87] font-dmsans text-sm p-[10]">
                Forgot Password?
              </Text>
            </Pressable>
          </View>
          <View className="mt-8">
            <PrimaryButton title="Sign in" onPress={() => {}} />
          </View>
        </View>
        <View className="flex-row items-center justify-between mt-[32] mx-8">
          <View className="border-b border-[#E7E6E7] w-full flex-1" />
          <Text className="font-dmsans text-[#4E4E4E] text-base px-[10]">
            or
          </Text>
          <View className="border-b border-[#E7E6E7] w-full flex-1" />
        </View>
        <View className="mt-8">
          <OAuthButton onPress={() => {}} title={'Continue with Google'} />
        </View>
        <View className="mt-8">
          <OAuthButton
            type="apple"
            onPress={() => {}}
            title={'Continue with Apple'}
          />
        </View>
        <View className="mt-8">
          <Pressable onPress={signup}>
            <Text className="font-dmsans text-[#989898] text-base text-center">
              New here?{' '}
              <Text className="text-[#744F87] font-bold underline">
                Sign Up
              </Text>
            </Text>
          </Pressable>
        </View>
        {/* <Text className="absolute bottom-8 text-center text-xs text-[#989898] max-w-sm font-dmsans">
          Practicing for 18 minutes a day for more than a year makes you better
          than 95% of everyone in the world in that discipline.
        </Text> */}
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

export default Signin;
