import React, {useEffect, useMemo, useRef, useState} from 'react';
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
import useMixpanel from '../../hooks/useMixpanel';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import gAuth from '@react-native-firebase/auth';
import {appleAuth} from '@invertase/react-native-apple-authentication';
import useGlobalLoader from '../../state/globalLoader';
import {useAuth} from '../../content/AuthContext';
import {useFormik} from 'formik';
import * as yup from 'yup';
import Toast from 'react-native-toast-message';
import Icon from '../../assets/svgs';
import useGetHelpModalStore from '../../state/getHelpStore';

const Signup = () => {
  const navigate = useNavigation();
  const mixpanel = useMixpanel();
  const {nonAuthAxios} = useAxios();
  const globalLoader = useGlobalLoader();

  const auth = useAuth();
  const [loading, setLoading] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingApple, setLoadingApple] = useState(false);

  const form = useFormik({
    initialValues: {
      email: '',
    },
    validationSchema: yup.object().shape({
      email: yup.string().email().required(),
    }),
    onSubmit: async values => {
      setLoading(true);
      try {
        await nonAuthAxios?.post('/v1/auth/onboarding/check-email', {
          email: values.email.toLowerCase().trim(),
        });
        setLoading(false);
        navigate.navigate('verify-email', {
          email: values.email.toLowerCase().trim(),
        });
      } catch (e: any) {
        const message = e.response?.data?.data?.message;
        console.log('Error', e.response?.data?.data);
        if (message === 'Account already exists, finish onboarding') {
          Toast.show({
            type: 'error',
            text1: 'Email already exists',
            text2:
              'This email is already registered. Kindly complete onboarding.',
          });
          const user = e.response?.data?.data?.data?.user;
          navigate.navigate('email-confirmed', {
            email: values.email.toLowerCase().trim(),
            user,
          });
          return;
        }
        Toast.show({
          type: 'error',
          text1: 'Email already exists',
          text2: e?.response?.data?.data?.message,
        });
        setLoading(false);
      }
    },
  });

  const disabledOtherAuth = useMemo(() => {
    return loading || loadingGoogle || loadingApple;
  }, [loadingGoogle, loadingApple, loading]);

  const helpModelStore = useGetHelpModalStore();

  const toLogin = () => {
    navigate.navigate('signin');
  };

  async function onGoogleButtonPress() {
    try {
      setLoadingGoogle(true);
      await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
      const {idToken} = await GoogleSignin.signIn();
      const googleCredential = gAuth.GoogleAuthProvider.credential(idToken);
      gAuth().signInWithCredential(googleCredential);
      setLoadingGoogle(false);
    } catch (error: any) {
      setLoadingGoogle(false);
      if (error.message === 'Sign in action cancelled') {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Sign up action cancelled',
        });
        return;
      }
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Unable to sign in',
      });
    }
  }

  async function onAppleButtonPress() {
    try {
      setLoadingApple(true);
      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
      });

      if (!appleAuthRequestResponse.identityToken) {
        throw new Error('Apple Sign-In failed - no identify token returned');
      }

      const {identityToken, nonce} = appleAuthRequestResponse;
      const appleCredential = gAuth.AppleAuthProvider.credential(
        identityToken,
        nonce,
      );

      gAuth().signInWithCredential(appleCredential);
      setLoadingApple(false);
    } catch (error) {
      setLoadingApple(false);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Unable to sign in',
      });
    }
  }

  useEffect(() => {
    const subscriber = gAuth().onAuthStateChanged(async gUser => {
      const authToken = await gUser?.getIdToken();
      const signInMethod = gUser?.providerData[0]?.providerId;

      if (!authToken) {
        return;
      }

      globalLoader.toggle();

      const req = await nonAuthAxios?.post('/v1/auth/continue/oauth-signin', {
        token: authToken,
      });

      const loginData = req?.data.data;
      const {token, user, isNewUser} = loginData;

      if (isNewUser) {
        globalLoader.toggle();
        navigate.navigate('create-account', {
          email: user.email,
          user,
          token,
          signInMethod,
        });
        return;
      } else {
        globalLoader.toggle();
        mixpanel.identify(user._id);
        mixpanel.getPeople().set('$name', `${user.firstName} ${user.lastName}`);
        mixpanel.getPeople().set('$email', user.email);
        mixpanel.getPeople().set('Country', user.countryOfResidence);
        mixpanel.track(`${signInMethod} Login`, {
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
        });

        auth.login(token, user);
      }
    });

    return subscriber;
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          flex: 1,
        }}>
        <View className="flex-row items-center justify-between">
          <Image
            source={require('../../assets/images/learnpally_icon_text.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Pressable
            hitSlop={20}
            onPress={() => {
              helpModelStore.toggle();
            }}>
            <Icon.GetHelp />
          </Pressable>
        </View>
        <Text className="font-dmsans" style={styles.titleGreetings}>
          Willkommen
        </Text>
        <View className="mt-[30] flex-col">
          <UITextInput
            onChangeText={form.handleChange('email')}
            label="Email"
            placeholder="Enter your email"
            error={form.touched.email && form.errors.email}
            value={form.values.email}
            onBlur={form.handleBlur('email')}
            keyboardType="email-address"
          />
          <View className="mt-8">
            <PrimaryButton
              loading={loading}
              disabled={loading}
              title="Sign up with email"
              onPress={form.handleSubmit}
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
          <OAuthButton
            onPress={onGoogleButtonPress}
            title={'Continue with Google'}
            loading={loadingGoogle}
            disabled={disabledOtherAuth}
          />
        </View>
        <View className="mt-8">
          <OAuthButton
            type="apple"
            onPress={onAppleButtonPress}
            title={'Continue with Apple'}
            loading={loadingApple}
            disabled={disabledOtherAuth}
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
        <Text className="text-center text-xs text-[#989898] max-w-sm font-dmsans mt-10">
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
    width: 174,
    height: 100,
    verticalAlign: 'top',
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
