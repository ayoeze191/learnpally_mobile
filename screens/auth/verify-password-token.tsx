import React, {useEffect} from 'react';

import {
  StyleSheet,
  SafeAreaView,
  Text,
  ScrollView,
  View,
  Pressable,
} from 'react-native';
import {PrimaryButton} from '../../components/Button';
import {useNavigation} from '@react-navigation/native';
import {ChevronLeftIcon} from 'react-native-heroicons/solid';
import OTPInputView from '@twotalltotems/react-native-otp-input';

const VerifyPasswordToken = () => {
  const navigate = useNavigation();
  const [timer, setTimer] = React.useState(30);
  const [token, setToken] = React.useState('');

  const handleVerify = async () => {
    navigate.navigate('reset-password', {
      token,
    });
  };

  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     if (timer === 0) {
  //       clearInterval(interval);
  //       return;
  //     }

  //     setTimer(timer - 1);
  //   }, 1000);

  //   return () => clearInterval(interval);
  // }, [timer]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          flex: 1,
        }}>
        <Pressable
          onPress={() => {
            navigate.goBack();
          }}
          hitSlop={{top: 20, bottom: 20, left: 20, right: 20}}>
          <ChevronLeftIcon className="w-6 h-6" color={'#000'} />
        </Pressable>
        <Text className="font-dmsans" style={styles.titleGreetings}>
          Verify Your Email
        </Text>
        <Text className="text-[#4E4E4E] mt-2 leading-[24px] text-base font-dmsans font-normal">
          We've sent a verification code to your email. Please enter the code
          below to reset your password.
        </Text>
        <View className="mt-[45] flex-col flex-1">
          <View className="mt-[21] flex-col flex-1">
            <Text className="ont-dmsans text-[#989898] text-sm">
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
              {/* <Pressable disabled={timer !== 0} onPress={() => {}}>
                <Text
                  className={` {
                  ${timer === 0 ? 'text-[#744F87]' : 'text-[#989898]'}
                } font-medium font-dmsans text-base`}>
                  Resend Code{' '}
                  {timer !== 0
                    ? `(00:${timer < 10 ? `0${timer})` : `${timer})`}`
                    : ''}
                </Text>
              </Pressable> */}
            </View>
          </View>
          <View className="mt-8 absolute w-full bottom-12">
            <Text className="text-[#4E4E4E] mt-2 leading-[24px] text-sm font-medium mb-6 font-dmsans">
              If you didn't receive the email, check your spam folder or request
              a new code.
            </Text>
            <View>
              <PrimaryButton
                title="Confirm"
                onPress={handleVerify}
                disabled={!token}
              />
            </View>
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

export default VerifyPasswordToken;
