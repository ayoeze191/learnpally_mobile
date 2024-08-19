import React, {useEffect, useMemo} from 'react';

import {
  StyleSheet,
  SafeAreaView,
  Text,
  ScrollView,
  View,
  Pressable,
} from 'react-native';
import {UIPasswordInput, UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {useNavigation} from '@react-navigation/native';
import {ChevronLeftIcon} from 'react-native-heroicons/solid';
import OTPInputView from '@twotalltotems/react-native-otp-input';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';

const ResetPassword = () => {
  const navigate = useNavigation();
  const [timer, setTimer] = React.useState(30);
  const [token, setToken] = React.useState('');

  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const isPasswordMatch = useMemo(() => {
    return password === confirmPassword && password.length >= 6;
  }, [password, confirmPassword]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (timer === 0) {
        clearInterval(interval);
        return;
      }

      setTimer(timer - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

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
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps="handled"
          className="flex-col flex-1"
          contentContainerStyle={{
            flex: 1,
            justifyContent: 'space-between',
          }}>
          <View>
            <Text className="font-dmsans" style={styles.titleGreetings}>
              Reset Your Password
            </Text>
            <Text className="font-dmsans text-[#707070] text-base mt-2">
              Please enter a new password for your account.
            </Text>
            <View className="mt-[30] " />
            <UIPasswordInput
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
            />
            <View className="mt-4">
              <UIPasswordInput
                label="Confirm Password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>
          </View>

          <View className="mt-8 mb-10">
            <Text className="text-[#4E4E4E] mt-2 leading-[24] text-sm font-medium mb-6 font-dmsans">
              Choose a strong password that you haven't used before. It should
              be at least 8 characters long and include a mix of letters,
              numbers, and symbols.
            </Text>
            <PrimaryButton
              title="Confirm"
              // disabled={!isPasswordMatch}
              loading={loading}
              onPress={() => {
                navigate.navigate('password-reset-success');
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
  borderStyleBase: {
    width: 30,
    height: 45,
  },

  underlineStyleBase: {
    width: 51,
    height: 51,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: '#989898',
    color: '#989898',
  },

  underlineStyleHighLighted: {
    borderColor: '#744F87',
  },
});

export default ResetPassword;
