import React, {useEffect, useMemo} from 'react';

import {StyleSheet, SafeAreaView, Text, ScrollView, View} from 'react-native';
import {UIPasswordInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {useNavigation} from '@react-navigation/native';
import {ChevronLeftIcon} from 'react-native-heroicons/solid';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {useAxios} from '../../content/AxiosContext';
import Toast from 'react-native-toast-message';

const ResetPassword = ({route}) => {
  const navigate = useNavigation();
  const {nonAuthAxios} = useAxios();

  const token = route.params.token;

  const [loading, setLoading] = React.useState(false);
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');

  const isPasswordMatch = useMemo(() => {
    return password === confirmPassword && password.length >= 6;
  }, [password, confirmPassword]);

  const handleResetPassword = async () => {
    console.log({
      token,
      password,
    });

    try {
      setLoading(true);
      await nonAuthAxios?.post('/v1/auth/reset-password', {
        token,
        newPassword: password,
      });
      setLoading(false);
      navigate.navigate('password-reset-success');
    } catch (err: any) {
      const messageError = err?.response?.data?.data?.message;
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: messageError || 'Something went wrong, please try again',
      });
      setLoading(false);
    }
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
            <Text className="text-[#4E4E4E] mt-2 leading-[24px] text-sm font-medium mb-6 font-dmsans">
              Choose a strong password that you haven't used before. It should
              be at least 6 characters long and include a mix of letters,
              numbers, and symbols.
            </Text>
            <PrimaryButton
              title="Confirm"
              disabled={!isPasswordMatch || loading}
              loading={loading}
              onPress={handleResetPassword}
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
