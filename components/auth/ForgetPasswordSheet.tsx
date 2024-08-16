import {View, Text, Pressable} from 'react-native';
import React, {useMemo} from 'react';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import {UIPasswordInput, UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {useAxios} from '../../content/AxiosContext';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import Toast from 'react-native-simple-toast';

import {ArrowLeftIcon} from 'react-native-heroicons/solid';

interface forgetPasswordProps {
  forgetPasswordBottomRef: any;
  handleCreateAccount: any;
  handleLogin: any;
}

const defaultForm = {
  email: '',
};

const ForgetPasswordSheet = ({
  forgetPasswordBottomRef,
  handleCreateAccount,
  handleLogin,
}: forgetPasswordProps) => {
  const snapPoints = useMemo(() => ['1%', '70%'], []);

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [form, setForm] = React.useState(defaultForm);
  const [resetForm, setResetForm] = React.useState({
    token: '',
    newPassword: '',
  });
  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState('' as string);
  const {nonAuthAxios} = useAxios();

  const handleForgetPassword = async () => {
    setErrorMessage('');
    try {
      setLoading(true);
      await nonAuthAxios?.post('/v1/auth/forget-password', {
        email: form.email,
      });

      Toast.show('Password reset link sent to your email', Toast.LONG);
      setActiveIndex(1);

      setLoading(false);
    } catch (err: any) {
      const messageError = err?.response?.data?.data?.message;
      setErrorMessage(messageError);
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setErrorMessage('');
    try {
      setLoading(true);
      await nonAuthAxios?.post('/v1/auth/reset-password', resetForm);

      Toast.show('Password reset successfully', Toast.LONG);
      handleLogin();

      setLoading(false);
    } catch (err: any) {
      const messageError = err?.response?.data?.data?.message;
      setErrorMessage(messageError);
      setLoading(false);
    }
  };

  return (
    <BottomSheet
      ref={forgetPasswordBottomRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose={true}
      detached={true}>
      <BottomSheetScrollView>
        {activeIndex === 0 && (
          <KeyboardAwareScrollView
            className="px-5"
            keyboardShouldPersistTaps="handled">
            <View className="mt-10" />

            <Text className="font-bold text-2xl text-black font-dmsans">
              Forgot Password?
            </Text>
            <Text className="font-normal text-gray-400 font-dmsans text-sm">
              Enter your email address to reset your password
            </Text>
            <View className="mt-10">
              <UITextInput
                placeholder="Enter your email address"
                enterKeyHint="done"
                inputMode="email"
                keyboardType="email-address"
                value={form.email}
                onChangeText={text => setForm({...form, email: text})}
              />

              {errorMessage && (
                <View className="my-4 bg-red-50 p-4 rounded">
                  <Text className="text-red-500 font-dmsans">
                    {errorMessage}
                  </Text>
                </View>
              )}

              <PrimaryButton
                wrapperClassNames="mt-5"
                title="Continue"
                loading={loading}
                onPress={handleForgetPassword}
              />

              <Pressable
                className="flex-row items-center justify-center mt-5 w-full py-4"
                onPress={() => handleCreateAccount()}>
                <Text className="text-gray-600 font-dmsans">
                  I don't have an account.{' '}
                </Text>
                <Text className="text-primary font-dmsans">Create Account</Text>
              </Pressable>
            </View>
          </KeyboardAwareScrollView>
        )}

        {activeIndex === 1 && (
          <KeyboardAwareScrollView
            className="px-5"
            keyboardShouldPersistTaps="handled">
            <View className="mt-10" />

            <Text className="font-bold text-2xl text-black font-dmsans">
              Reset Password
            </Text>
            <Text className="font-normal text-gray-400 font-dmsans text-sm">
              Enter the code sent to your email address
            </Text>
            <View className="mt-10">
              <UITextInput
                placeholder="Enter the code"
                enterKeyHint="done"
                inputMode="numeric"
                keyboardType="number-pad"
                value={resetForm.token}
                onChangeText={text => setResetForm({...resetForm, token: text})}
              />

              <PrimaryButton
                wrapperClassNames="mt-5"
                title="Proceed"
                onPress={() => {
                  setActiveIndex(2);
                }}
              />
            </View>
          </KeyboardAwareScrollView>
        )}

        {activeIndex === 2 && (
          <KeyboardAwareScrollView
            className="px-5"
            keyboardShouldPersistTaps="handled">
            <View className="mt-10" />

            <Pressable
              onPress={() => {
                setActiveIndex(1);
              }}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
              style={{
                marginBottom: 10,
              }}>
              <ArrowLeftIcon color={'#444444'} />
            </Pressable>

            <Text className="font-bold text-2xl text-black font-dmsans">
              New Password
            </Text>
            <Text className="font-normal text-gray-400 font-dmsans text-sm">
              Enter your new password
            </Text>
            <View className="mt-10">
              <UIPasswordInput
                placeholder="Enter your new password"
                enterKeyHint="done"
                inputMode="text"
                value={resetForm.newPassword}
                onChangeText={text =>
                  setResetForm({...resetForm, newPassword: text})
                }
              />

              {errorMessage && (
                <View className="my-4 bg-red-50 p-4 rounded">
                  <Text className="text-red-500 font-dmsans">
                    {errorMessage}
                  </Text>
                </View>
              )}

              <PrimaryButton
                wrapperClassNames="mt-5"
                title="Change Password"
                loading={loading}
                onPress={handleResetPassword}
              />
            </View>
          </KeyboardAwareScrollView>
        )}
      </BottomSheetScrollView>
    </BottomSheet>
  );
};

export default ForgetPasswordSheet;
