import {
  View,
  Text,
  SafeAreaView,
  Image,
  Pressable,
  Platform,
} from 'react-native';
import React, {useCallback, useEffect, useMemo, useRef} from 'react';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import {UIPasswordInput, UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {useAxios} from '../../content/AxiosContext';
import {useAuth} from '../../content/AuthContext';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import CreateAccountSheet from '../../components/auth/CreateAccount';
import ForgetPasswordSheet from '../../components/auth/ForgetPasswordSheet';
// import {setCustomUserId} from 'react-native-clarity';
import useMixpanel from '../../hooks/useMixpanel';
import gAuth from '@react-native-firebase/auth';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome';
import {Colors} from '../../theme/shared';
import useGlobalLoader from '../../state/globalLoader';
import {Toast} from 'react-native-toast-notifications';
import {
  // AppleButton,
  appleAuth,
} from '@invertase/react-native-apple-authentication';

GoogleSignin.configure({
  webClientId:
    '354319478839-bm9r3p2ld5rhnpvkjngrhf6gs8g9cita.apps.googleusercontent.com',
});

const defaultForm = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  country: 'Nigeria',
};

const WelcomeScreen = ({navigation}) => {
  const createAccountBottomRef = useRef<BottomSheet>(null);
  const loginBottomRef = useRef<BottomSheet>(null);
  const forgetPasswordBottomRef = useRef<BottomSheet>(null);

  const snapPoints = useMemo(() => ['1%', '75%'], []);
  const [form, setForm] = React.useState(defaultForm);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
  });
  const [errorMessage, setErrorMessage] = React.useState('' as string);
  const {nonAuthAxios} = useAxios();
  const auth = useAuth();
  const mixpanel = useMixpanel();
  const globalLoader = useGlobalLoader();

  const handleLogin = useCallback(() => {
    createAccountBottomRef.current?.close();
    loginBottomRef.current?.snapToIndex(1);
    setErrorMessage('');
    setForm(defaultForm);
    setError({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
    });
  }, []);

  const handleCreateAccount = useCallback(() => {
    loginBottomRef.current?.close();
    forgetPasswordBottomRef.current?.close();
    createAccountBottomRef.current?.snapToIndex(1);
    setForm(defaultForm);
    setErrorMessage('');
    setError({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
    });
  }, []);

  const handleForgetPassword = async () => {
    loginBottomRef.current?.close();
    createAccountBottomRef.current?.close();
    forgetPasswordBottomRef.current?.snapToIndex(1);
    setForm(defaultForm);
    setErrorMessage('');
    setError({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
    });
  };

  const handleLoginSubmit = async () => {
    setError({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
    });
    setErrorMessage('');
    try {
      setLoading(true);
      const req = await nonAuthAxios?.post('/v1/auth/signin', {
        ...form,
      });
      const loginData = req?.data.data;
      const {token, user} = loginData;
      // setCustomUserId(user._id);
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
      console.log('err', err);
      const validationError = err?.response?.data?.data?.data;
      const messageError = err?.response?.data?.data?.message;
      const er = {} as any;
      if (validationError && Array.isArray(validationError)) {
        validationError.forEach((err: any) => {
          er[err.path] = err.message;
        });
      }
      // console.log('er', er);
      setErrorMessage(messageError);
      if (
        messageError ===
        "Email not verified. We've sent you a new verification code"
      ) {
        setTimeout(() => {
          navigation.navigate('verify-email', {email: form.email});
        }, 2500);
      }

      setError(er);
      setLoading(false);
    }
  };

  async function onGoogleButtonPress() {
    try {
      globalLoader.toggle();
      await GoogleSignin.hasPlayServices({showPlayServicesUpdateDialog: true});
      const {idToken} = await GoogleSignin.signIn();
      const googleCredential = gAuth.GoogleAuthProvider.credential(idToken);
      gAuth().signInWithCredential(googleCredential);

      globalLoader.set(false);

      // eslint-disable-next-line no-catch-shadow
    } catch (error) {
      globalLoader.set(false);
      console.log('error', error);
      if (error.message === 'Sign in action cancelled') {
        Toast.show('Sign in action cancelled', {
          type: 'error',
        });
        return;
      }
      Toast.show('Unable to sign in', {
        type: 'error',
      });
    }
  }

  async function onAppleButtonPress() {
    try {
      globalLoader.toggle();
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
      globalLoader.set(false);

      // Sign the user in with the credential
      gAuth().signInWithCredential(appleCredential);

      // eslint-disable-next-line no-catch-shadow
    } catch (error) {
      globalLoader.set(false);
      console.log(error);
      Toast.show('Unable to SignIn');
      // Toast.show(error.message || 'Unable to sign in', {
      //   type: 'error',
      // });
    }
  }

  useEffect(() => {
    const subscriber = gAuth().onAuthStateChanged(async gUser => {
      globalLoader.set(true);

      const authToken = await gUser?.getIdToken();
      const signInMethod = gUser?.providerData[0]?.providerId;

      if (!authToken) {
        globalLoader.set(false);
        return;
      }

      const req = await nonAuthAxios?.post('/v1/auth/oauth-signin', {
        token: authToken,
      });

      const loginData = req?.data.data;
      const {token, user} = loginData;

      // setCustomUserId(user._id);
      mixpanel.identify(user._id);
      mixpanel.getPeople().set('$name', `${user.firstName} ${user.lastName}`);
      mixpanel.getPeople().set('$email', user.email);
      mixpanel.getPeople().set('Country', user.countryOfResidence);
      mixpanel.track(`${signInMethod} Login`, {
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
      });

      auth.login(token, user);
      globalLoader.set(false);
    });

    return subscriber;
  }, []);

  return (
    <>
      <SafeAreaView className="flex-1 bg-primary/10">
        <View className="flex-row items-center justify-center pt-10">
          <Image
            resizeMode="contain"
            source={require('../../assets/images/learnpally.png')}
            className="w-10 h-10 mr-2 object-contain"
          />
          <Text className="font-dmsans font-bold text-xl text-black">
            Learnpally
          </Text>
        </View>
        <View className="flex-1 items-center justify-center">
          <Text className="font-bold text-3xl font-dmsans px-5 text-center text-primary">
            Degrees, Certificates and Free Courses from top African Institutions
          </Text>
        </View>
        <View className="items-center justify-end px-5">
          <Pressable
            className="bg-transparent border-2 border-primary mt-2 w-full px-6 py-2 rounded-lg shadow-md"
            onPress={() => {
              createAccountBottomRef.current?.snapToIndex(1);
            }}>
            <Text className="text-primary text-center font-bold uppercase text-sm font-dmsans">
              Sign up with email
            </Text>
          </Pressable>
          {Platform.OS === 'ios' && (
            <>
              <Pressable
                className="bg-primary border-2 border-primary mt-2 px-6 py-2 flex flex-row items-center justify-center w-full rounded-lg shadow-md"
                onPress={() => {
                  onAppleButtonPress();
                }}>
                <FontAwesomeIcon name="apple" size={18} color={Colors.white} />
                <Text className="text-white text-center font-bold uppercase text-sm font-dmsans ml-2">
                  Continue with Apple
                </Text>
              </Pressable>
            </>
          )}
          <Pressable
            className="bg-primary border-2 border-primary mt-2 flex flex-row items-center justify-center w-full px-6 py-2 rounded-lg shadow-md"
            onPress={() => {
              onGoogleButtonPress();
            }}>
            <FontAwesomeIcon name="google" size={18} color={Colors.white} />
            <Text className="text-white text-center font-bold uppercase text-sm font-dmsans ml-2">
              Continue with Google
            </Text>
          </Pressable>

          <Pressable
            className="my-10 items-center justify-center"
            onPress={handleLogin}>
            <Text className="font-normal font-dmsans text-gray-800">
              Already have an account?{' '}
              <Text className="text-primary">Login</Text>
            </Text>
          </Pressable>
        </View>

        <CreateAccountSheet
          createAccountBottomRef={createAccountBottomRef}
          handleLogin={handleLogin}
        />

        <ForgetPasswordSheet
          forgetPasswordBottomRef={forgetPasswordBottomRef}
          handleCreateAccount={handleCreateAccount}
          handleLogin={handleLogin}
        />

        <BottomSheet
          ref={loginBottomRef}
          index={-1}
          snapPoints={snapPoints}
          enablePanDownToClose={true}
          detached={true}>
          <BottomSheetScrollView keyboardShouldPersistTaps="handled">
            <KeyboardAwareScrollView
              className="px-5"
              keyboardShouldPersistTaps="handled">
              <View className="mt-10" />

              <Text className="font-bold text-2xl text-black font-dmsans">
                Welcome back!
              </Text>
              <Text className="font-normal text-gray-400 font-dmsans text-sm">
                Welcome back to Learnpally Login to continue your learning
              </Text>
              <View className="mt-10">
                <UITextInput
                  placeholder="Enter your email address"
                  enterKeyHint="done"
                  inputMode="email"
                  keyboardType="email-address"
                  value={form.email}
                  onChangeText={text => setForm({...form, email: text})}
                  error={error.email}
                />
                <UIPasswordInput
                  wrapperClassNames="mt-5"
                  placeholder="Enter your password"
                  enterKeyHint="done"
                  inputMode="text"
                  keyboardType="default"
                  value={form.password}
                  onChangeText={text => setForm({...form, password: text})}
                  error={error.password}
                />

                {errorMessage && (
                  <View className="my-4 bg-red-50 p-4 rounded">
                    <Text className="text-red-500 font-dmsans">
                      {errorMessage}
                    </Text>
                  </View>
                )}

                <Pressable
                  onPress={() => {
                    handleForgetPassword();
                  }}>
                  <Text className="text-right mt-5 font-dmsans text-primary/50">
                    Forgot Password?
                  </Text>
                </Pressable>

                <PrimaryButton
                  wrapperClassNames="mt-5"
                  title="Launch learning"
                  loading={loading}
                  onPress={handleLoginSubmit}
                />

                <Pressable
                  className="flex-row items-center justify-center mt-5 w-full py-4"
                  onPress={() => handleCreateAccount()}>
                  <Text className="text-gray-600 font-dmsans">
                    I don't have an account.{' '}
                  </Text>
                  <Text className="text-primary font-dmsans">
                    Create Account
                  </Text>
                </Pressable>
              </View>
            </KeyboardAwareScrollView>
          </BottomSheetScrollView>
        </BottomSheet>
      </SafeAreaView>
    </>
  );
};

export default WelcomeScreen;

// const styles = StyleSheet.create({
//   iosButton: {
//     width: '100%',
//     height: 45,
//     marginTop: 10,
//   },
// });
