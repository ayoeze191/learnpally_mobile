import React, {useRef, useState} from 'react';
import {
  StyleSheet,
  Image,
  SafeAreaView,
  Text,
  ScrollView,
  View,
  Pressable,
} from 'react-native';
import {UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {OAuthButton} from '../../components/Button/OAuthButton';
import {useNavigation} from '@react-navigation/native';
import {useAxios} from '../../content/AxiosContext';
import {CustomToasterHelper} from '../../components/CustomToastComponent';

const Signup = () => {
  const navigate = useNavigation();
  const {nonAuthAxios} = useAxios();

  const email = useRef('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setLoading(true);
    try {
      await nonAuthAxios?.post('/v1/auth/onboarding/check-email', {
        email: email.current.toLowerCase(),
      });
      setLoading(false);
      navigate.navigate('verify-email', {
        email: email.current,
      });
    } catch (e: any) {
      const message = e.response?.data?.data?.message;
      if (message === 'Account already exists, finish onboarding') {
        CustomToasterHelper.show({
          title: 'Account created',
          text: 'This email is already registered. Kindly complete onboarding.',
        });
        navigate.navigate('email-confirmed', {
          email: email.current,
        });
        return;
      }
      CustomToasterHelper.show({
        title: 'Email already exists',
        text: 'This email is already registered. Please sign in instead.',
      });
      setLoading(false);
    }
  };

  const toLogin = () => {
    // CustomToasterHelper.show({
    //   title: 'Custom Toaster',
    //   text: 'This is a custom toaster',
    // });
    navigate.navigate('signin');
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
          <UITextInput
            onChangeText={text => (email.current = text)}
            label="Email"
            placeholder="Enter your email"
          />
          <View className="mt-8">
            <PrimaryButton
              loading={loading}
              disabled={loading}
              title="Sign up with email"
              onPress={handleSignup}
            />
          </View>
        </View>
        <View className="flex-row items-center justify-between mt-[15] mx-8">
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
          <Pressable onPress={toLogin}>
            <Text className="font-dmsans text-[#989898] text-base text-center">
              Already have an account?{' '}
              <Text className="text-[#744F87] font-bold underline">
                Sign in
              </Text>
            </Text>
          </Pressable>
        </View>
        <Text className="absolute bottom-8 text-center text-xs text-[#989898] max-w-sm font-dmsans">
          Practicing for 18 minutes a day for more than a year makes you better
          than 95% of everyone in the world in that discipline.
        </Text>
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
  logo: {
    width: 100,
    height: 100,
  },
  titleGreetings: {
    color: '#744F87',
    fontSize: 32,
    fontWeight: '400',
    lineHeight: 38.5,
    letterSpacing: -0.128,
    marginTop: 64.52,
  },
});

export default Signup;
