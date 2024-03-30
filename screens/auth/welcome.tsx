import {
  View,
  Text,
  SafeAreaView,
  Image,
  Pressable,
  KeyboardAvoidingView,
} from 'react-native';
import React, {useCallback, useMemo, useRef} from 'react';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import {UIPasswordInput, UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {UIPicker} from '../../components/Input/UIPicker';
import COUNTRIES from '../../assets/data/counties.json';
import {useAxios} from '../../content/AxiosContext';
import {useAuth} from '../../content/AuthContext';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';

const COUNTRIES_LIST = COUNTRIES.map(country => {
  return {
    value: country.name,
    label: country.name,
  };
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
  const snapPoints = useMemo(() => ['1%', '60%'], []);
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

  const handleCreateAccount = useCallback(() => {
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

  const handleLogin = useCallback(() => {
    loginBottomRef.current?.close();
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

  const handleCreateAccountSubmit = async () => {
    setError({
      email: '',
      password: '',
      firstName: '',
      lastName: '',
    });
    setErrorMessage('');
    try {
      setLoading(true);
      const req = await nonAuthAxios?.post('/auth/signup', {
        ...form,
        countryOfResidence: form.country || 'Nigeria',
      });
      const loginData = req?.data.data;
      navigation.navigate('verify-email', {email: loginData.email});
    } catch (err: any) {
      const validationError = err.response.data.data.data;
      const messageError = err.response.data.data.message;
      const er = {} as any;
      if (validationError && Array.isArray(validationError)) {
        validationError.forEach((err: any) => {
          er[err.path] = err.message;
        });
      }
      setErrorMessage(messageError);
      setError(er);
      setLoading(false);
    }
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
      const req = await nonAuthAxios?.post('/auth/signin', {
        ...form,
      });
      const loginData = req?.data.data;
      const {token, user} = loginData;
      console.log('loginData', loginData);
      auth.login(token, user);
      setLoading(false);
    } catch (err: any) {
      console.log('err', err);
      const validationError = err?.response?.data?.data.data;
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

  return (
    <>
      <SafeAreaView className="flex-1 bg-primary/10">
        <View className="flex-row items-center justify-center pt-10">
          <Image
            resizeMode="contain"
            source={require('../../assets/images/learnpally.png')}
            className="w-10 h-10 mr-2 object-contain"
          />
          <Text className="font-now font-bold text-xl text-black">
            learnpally;
          </Text>
        </View>
        <View className="flex-1 items-center justify-center">
          <Text className="font-bold text-3xl font-now px-5 text-center text-primary">
            The best way to get started in tech. Learn from the best.
          </Text>
        </View>
        <View className="items-center justify-end px-5">
          <Pressable
            className="bg-primary border-2 border-primary mt-2 w-full py-3 rounded-md shadow-md"
            onPress={() => {
              createAccountBottomRef.current?.snapToIndex(1);
            }}>
            <Text className="text-white text-center font-bold uppercase text-sm font-now">
              Sign up with email
            </Text>
          </Pressable>
          <Pressable
            className="my-10 items-center justify-center"
            onPress={handleCreateAccount}>
            <Text className="font-normal font-now text-gray-800">
              Already have an account?{' '}
              <Text className="text-primary">Login</Text>
            </Text>
          </Pressable>
        </View>
        <BottomSheet
          ref={createAccountBottomRef}
          index={-1}
          snapPoints={snapPoints}
          enablePanDownToClose={true}
          detached={true}>
          <BottomSheetScrollView>
            <KeyboardAwareScrollView className="px-5">
              <View className="mt-10" />
              <Text className="font-bold text-2xl text-black font-now">
                Let's create your account!
              </Text>
              <Text className="font-normal text-gray-400 font-now text-sm">
                It's time to create your account, get your learning plan and
                save your progress.
              </Text>
              <View className="mt-10">
                <View className="flex flex-row w-full justify-between">
                  <UITextInput
                    wrapperClassNames="w-[48%] flex-shrink-0"
                    placeholder="Enter your first name"
                    enterKeyHint="done"
                    inputMode="text"
                    value={form.firstName}
                    onChangeText={text => setForm({...form, firstName: text})}
                    error={error.firstName}
                  />
                  <UITextInput
                    wrapperClassNames="w-[48%] flex-shrink-0"
                    placeholder="Enter your last name"
                    enterKeyHint="done"
                    inputMode="text"
                    value={form.lastName}
                    onChangeText={text => setForm({...form, lastName: text})}
                    error={error.lastName}
                  />
                </View>
                <UITextInput
                  wrapperClassNames="mt-5"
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
                  placeholder="Create a password"
                  enterKeyHint="done"
                  inputMode="text"
                  keyboardType="default"
                  value={form.password}
                  onChangeText={text => setForm({...form, password: text})}
                  error={error.password}
                />
                <UIPicker
                  wrapperClassNames="mt-5"
                  items={COUNTRIES_LIST}
                  onChange={value => setForm({...form, country: value})}
                  value={form.country}
                  placeholder={'Select your country'}
                  label="Country"
                />
                {errorMessage && (
                  <View className="my-4 bg-red-50 p-4 rounded">
                    <Text className="text-red-500 font-now">
                      {errorMessage}
                    </Text>
                  </View>
                )}
                <PrimaryButton
                  wrapperClassNames="mt-5"
                  title="Create Account"
                  loading={loading}
                  onPress={handleCreateAccountSubmit}
                />
                <Pressable
                  className="flex-row items-center justify-center mt-5 w-full py-4"
                  onPress={() => handleCreateAccount()}>
                  <Text className="text-gray-800 font-now">
                    I already have an account.{' '}
                  </Text>
                  <Text className="text-primary font-now">Login</Text>
                </Pressable>
              </View>
            </KeyboardAwareScrollView>
          </BottomSheetScrollView>
        </BottomSheet>
        <BottomSheet
          ref={loginBottomRef}
          index={-1}
          snapPoints={snapPoints}
          enablePanDownToClose={true}
          detached={true}>
          <BottomSheetScrollView>
            <KeyboardAwareScrollView className="px-5">
              <View className="mt-10" />

              <Text className="font-bold text-2xl text-black font-now">
                Welcome back!
              </Text>
              <Text className="font-normal text-gray-400 font-now text-sm">
                Welcome back to learnpally; Login to continue your learning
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
                    <Text className="text-red-500 font-now">
                      {errorMessage}
                    </Text>
                  </View>
                )}
                <PrimaryButton
                  wrapperClassNames="mt-5"
                  title="Launch learning"
                  loading={loading}
                  onPress={handleLoginSubmit}
                />
                <Pressable
                  className="flex-row items-center justify-center mt-5 w-full py-4"
                  onPress={() => handleLogin()}>
                  <Text className="text-gray-600 font-now">
                    I don't have an account.{' '}
                  </Text>
                  <Text className="text-primary font-now">Create Account</Text>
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
