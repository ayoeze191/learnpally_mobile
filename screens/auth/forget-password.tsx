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
import {CustomToasterHelper} from '../../components/CustomToastComponent';
import {useAxios} from '../../content/AxiosContext';

const ForgetPassword = () => {
  const navigate = useNavigation();
  const {nonAuthAxios} = useAxios();
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({
    email: '',
  });

  const toLogin = () => {
    navigate.goBack();
  };

  const handleForgetPassword = async () => {
    try {
      setLoading(true);
      await nonAuthAxios?.post('/v1/auth/forget-password', {
        email: form.email,
      });

      navigate.navigate('verify-password-token', {
        email: 'email',
      });

      setLoading(false);
    } catch (err: any) {
      const messageError = err?.response?.data?.data?.message;
      CustomToasterHelper.show({
        text: messageError || 'Something went wrong, please try again',
        title: 'Error',
      });
      setLoading(false);
    }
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
          <UITextInput
            label="Email"
            placeholder="Enter your email"
            value={form.email}
            onChangeText={text => setForm({...form, email: text})}
          />
          <View className="mt-8 absolute w-full bottom-12">
            <KeyboardAvoidingView>
              <PrimaryButton
                title="Confirm"
                onPress={handleForgetPassword}
                loading={loading}
                disabled={loading || !form.email}
              />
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
