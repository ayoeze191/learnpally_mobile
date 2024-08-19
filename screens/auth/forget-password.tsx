import React from 'react';

import {
  StyleSheet,
  SafeAreaView,
  Text,
  ScrollView,
  View,
  Pressable,
  KeyboardAvoidingView,
} from 'react-native';
import {UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {useNavigation} from '@react-navigation/native';
import {ChevronLeftIcon} from 'react-native-heroicons/solid';

const ForgetPassword = () => {
  const navigate = useNavigation();

  const toLogin = () => {
    navigate.navigate('signin');
  };

  const handleForgetPassword = async () => {
    navigate.navigate('verify-password-token', {
      email: 'email',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          flex: 1,
        }}>
        <Pressable
          onPress={toLogin}
          hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}>
          <ChevronLeftIcon className="w-6 h-6" color={'#000'} />
        </Pressable>
        <Text className="font-dmsans" style={styles.titleGreetings}>
          Forgot Your Password?
        </Text>
        <Text className="text-[#4E4E4E] mt-2 leading-[24] text-base font-dmsans font-normal">
          Don't worry! Enter your email below, and we'll send you instructions
          to reset your password.
        </Text>
        <View className="mt-[54] flex-col flex-1">
          <UITextInput label="Email" placeholder="Enter your email" />
          <View className="mt-8 absolute w-full bottom-12">
            <KeyboardAvoidingView>
              <PrimaryButton title="Confirm" onPress={handleForgetPassword} />
            </KeyboardAvoidingView>
          </View>
        </View>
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
    marginTop: 24,
  },
});

export default ForgetPassword;
