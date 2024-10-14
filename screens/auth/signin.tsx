import React, {useEffect, useMemo, useState} from 'react';

import {
  StyleSheet,
  Image,
  SafeAreaView,
  Text,
  ScrollView,
  View,
  Pressable,
} from 'react-native';
import {UIPasswordInput, UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {OAuthButton} from '../../components/Button/OAuthButton';
import {useNavigation} from '@react-navigation/native';
import {useFormik} from 'formik';
import useMixpanel from '../../hooks/useMixpanel';
import {useAxios} from '../../content/AxiosContext';
import {useAuth} from '../../content/AuthContext';
import {CustomToasterHelper} from '../../components/CustomToastComponent';
import * as yup from 'yup';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import gAuth from '@react-native-firebase/auth';
import {appleAuth} from '@invertase/react-native-apple-authentication';
import useGlobalLoader from '../../state/globalLoader';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

GoogleSignin.configure({
  webClientId:
    '354319478839-bm9r3p2ld5rhnpvkjngrhf6gs8g9cita.apps.googleusercontent.com',
});

const Signin = () => {
  const {authAxios, nonAuthAxios} = useAxios();
  const {top, bottom} = useSafeAreaInsets();

  const globalLoader = useGlobalLoader();
  const [loading, setLoading] = useState(false);
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingApple, setLoadingApple] = useState(false);

  const mixpanel = useMixpanel();
  const navigate = useNavigation();
  const auth = useAuth();

  const disabledOtherAuth = useMemo(() => {
    return loading || loadingGoogle || loadingApple;
  }, [loadingGoogle, loadingApple, loading]);

  const signup = () => {
    navigate.navigate('signup');
  };
  const toForgetPassword = () => {
    navigate.navigate('forgot-password');
  };

  const form = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    onSubmit: async values => {
      try {
        setLoading(true);
        const req = await authAxios?.post('/v1/auth/signin', values);
        const loginData = req?.data.data;
        const {token, user} = loginData;

        mixpanel.identify(user._id);
        mixpanel.getPeople().set('$name', `${user.firstName} ${user.lastName}`);
        mixpanel.getPeople().set('$email', user.email);
        mixpanel.getPeople().set('Country', user.countryOfResidence);
        mixpanel.track('Login', {
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
        });
        console.log('loginData', loginData);
        auth.login(token, user);
        setLoading(false);
      } catch (err: any) {
        CustomToasterHelper.show({
          title: 'Signin Failed',
          text: 'Invalid email or password',
        });

        setLoading(false);
      }
    },
    validationSchema: yup.object().shape({
      email: yup.string().email().required('Email is required'),
      password: yup.string().required('Password is required'),
    }),
  });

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
        CustomToasterHelper.show({
          title: 'Signin Cancelled',
          text: 'Sign in action cancelled',
        });
        return;
      }

      CustomToasterHelper.show({
        title: 'Signin Failed',
        text: 'Unable to sign in',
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
      CustomToasterHelper.show({
        title: 'Signin Failed',
        text: 'Unable to sign in',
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
          token,
          user,
          signInMethod,
        });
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
        CustomToasterHelper.show({
          title: 'Signin Successful',
          text: 'You have successfully signed in',
        });
      }
    });

    return subscriber;
  }, []);

  return (
    <View
      style={{
        ...styles.container,
        marginTop: top,
      }}>
      <ScrollView
        style={{...styles.scrollView}}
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
            label="Email"
            placeholder="Enter your email"
            value={form.values.email}
            onChangeText={form.handleChange('email')}
            error={form.touched.email && form.errors.email}
          />
          <View className="mt-5">
            <UIPasswordInput
              label="Password"
              placeholder="Enter password"
              value={form.values.password}
              onChangeText={form.handleChange('password')}
              error={form.touched.password && form.errors.password}
            />
            <Pressable onPress={toForgetPassword}>
              <Text className="text-right text-[#744F87] font-dmsans text-sm p-[10]">
                Forgot Password?
              </Text>
            </Pressable>
          </View>
          <View className="mt-8">
            <PrimaryButton
              title="Sign in"
              onPress={form.handleSubmit}
              loading={loading}
              disabled={disabledOtherAuth}
            />
          </View>
        </View>
        <View className="flex-row items-center justify-between mt-[32] mx-8">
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
          <Pressable onPress={signup}>
            <Text className="font-dmsans text-[#989898] text-base text-center">
              New here?{' '}
              <Text className="text-[#744F87] font-bold underline">
                Sign Up
              </Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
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
    marginTop: 24.52,
  },
});

export default Signin;
