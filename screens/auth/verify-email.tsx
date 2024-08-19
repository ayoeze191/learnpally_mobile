import {
  View,
  Text,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  SafeAreaView,
  Platform,
} from 'react-native';
import React, {useEffect} from 'react';
import {PrimaryButton} from '../../components/Button';
import {ChevronLeftIcon} from 'react-native-heroicons/solid';
import {useAxios} from '../../content/AxiosContext';

import {useToast} from 'react-native-toast-notifications';
import {useAuth} from '../../content/AuthContext';
import useMixpanel from '../../hooks/useMixpanel';
import {useNavigation} from '@react-navigation/native';
// import * as burnt from 'burnt';

import OTPInputView from '@twotalltotems/react-native-otp-input';
import {CustomToasterHelper} from '../../components/CustomToastComponent';

const VerifyEmail = ({navigation, route}) => {
  const email = route.params.email;
  const mixpanel = useMixpanel();
  const navigate = useNavigation();

  const {authAxios} = useAxios();

  const [token, setToken] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const [timer, setTimer] = React.useState(30);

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

  const verifyEmail = async () => {
    if (token === '' || token.length < 6) {
      return;
    }

    setLoading(true);
    try {
      await authAxios?.post('/v1/auth/onboarding/verify-email', {
        token,
      });

      mixpanel.track('Verified Email', {
        email: email,
      });

      setLoading(false);
      navigate.navigate('email-confirmed', {
        email,
      });

      // auth.login(loginData.token, user);
    } catch (error: any) {
      console.log(error.response?.data?.data?.message);
      CustomToasterHelper.show({
        title: 'Error',
        text: error.response?.data?.data?.message || 'An error occurred',
      });
      setLoading(false);
    }
  };

  const resendToken = async () => {
    try {
      await authAxios?.post('/v1/auth/onboarding/resend-token', {
        email,
      });

      CustomToasterHelper.show({
        title: 'Token sent',
        text: 'We have sent a new token to your email',
      });

      setTimer(50);
    } catch (error: any) {
      console.log(error);
      if (error.response?.data?.data?.message === 'Email is already verified') {
        navigate.navigate('email-confirmed', {
          email,
        });
      } else {
        CustomToasterHelper.show({
          title: 'Error',
          text: 'An error occurred while sending token, please try again',
        });
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          flex: 1,
        }}>
        <ChevronLeftIcon
          className="w-6 h-6"
          color={'#000'}
          onPress={navigate.goBack}
        />
        <Text className="font-dmsans" style={styles.titleGreetings}>
          We just sent you a mail
        </Text>
        <Text className="text-[#4E4E4E] mt-2 leading-[24] font-normal text-base flex-row flex-wrap items-center">
          Please proceed to verify this email{' '}
          <Text className="text-[#744F87]">({email})</Text>. If this isn't
          correct, you can{' '}
          <Text>
            <Pressable onPress={navigate.goBack}>
              <Text className="text-[#604170] font-bold underline font-dmsans text-base">
                change your email
              </Text>
            </Pressable>
          </Text>
          .
        </Text>
        <View className="mt-[21] flex-col flex-1">
          <Text className="mb-1 font-dmsans text-[#989898] text-sm">
            Enter Code here
          </Text>
          <View className="mt-4">
            <OTPInputView
              pinCount={6}
              style={{width: '100%', height: 51}}
              autoFocusOnLoad
              codeInputFieldStyle={styles.underlineStyleBase}
              codeInputHighlightStyle={styles.underlineStyleHighLighted}
              keyboardType="number-pad"
              onCodeFilled={code => {
                setToken(code);
              }}
            />
          </View>
          <View className="mt-4">
            <Pressable disabled={timer !== 0} onPress={resendToken}>
              <Text
                className={` {
                  ${timer === 0 ? 'text-[#744F87]' : 'text-[#989898]'}
                } font-medium font-dmsans text-base`}>
                Resend Code{' '}
                {timer !== 0
                  ? `(00:${timer < 10 ? `0${timer})` : `${timer})`}`
                  : ''}
              </Text>
            </Pressable>
          </View>
        </View>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="mb-[48]">
          <PrimaryButton
            title="Confirm"
            onPress={verifyEmail}
            loading={loading}
            disabled={token.length < 6}
          />
        </KeyboardAvoidingView>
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

export default VerifyEmail;
