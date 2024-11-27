import React, {useMemo} from 'react';

import {StyleSheet, SafeAreaView, Text, ScrollView, View} from 'react-native';
import {UIPasswordInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {useNavigation} from '@react-navigation/native';
import {ChevronLeftIcon} from 'react-native-heroicons/outline';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {useAxios} from '../../content/AxiosContext';
import Toast from 'react-native-toast-message';

const SetPassword = ({route}) => {
  const navigate = useNavigation();
  const {nonAuthAxios} = useAxios();

  const form = route.params.values;
  // const token = route.params.token;

  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const isPasswordMatch = useMemo(() => {
    return password === confirmPassword && password.length >= 6;
  }, [password, confirmPassword]);

  const handleCreateAccount = async () => {
    setLoading(true);

    try {
      const req = await nonAuthAxios?.post(
        '/v1/auth/onboarding/create-account',
        {
          ...form,
          password,
        },
      );

      const loginData = req?.data.data;
      const {user, token} = loginData;

      setLoading(false);

      navigate.navigate('account-created', {
        user,
        token: token,
      });

      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Account created successfully',
      });
    } catch (error) {
      console.log('error', error.response);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An error occurred, please try again',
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
              Set Password
            </Text>
            <Text className="font-dmsans text-[#707070] text-base mt-2">
              For security, Secure your account by creating a strong password.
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
            <PrimaryButton
              title="Set Password"
              disabled={!isPasswordMatch || loading}
              loading={loading}
              onPress={handleCreateAccount}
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
