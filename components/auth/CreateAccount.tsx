import {View, Text, Pressable} from 'react-native';
import React, { useMemo} from 'react';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import {UIPasswordInput, UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {UIPicker} from '../../components/Input/UIPicker';
import COUNTRIES from '../../assets/data/counties.json';
import {useAxios} from '../../content/AxiosContext';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {useNavigation} from '@react-navigation/native';

interface createAccountProps {
  createAccountBottomRef: any;
  handleLogin: any;
}

const defaultForm = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  gender: '',
  phoneNumber: '',
  country: 'Nigeria',
};

const COUNTRIES_LIST = COUNTRIES.map(country => {
  return {
    value: country.name,
    label: country.name,
  };
});

const GENDER_LIST = [
  {value: 'Male', label: 'Male'},
  {value: 'Female', label: 'Female'},
  {value: 'Others', label: 'Others'},
];

const CreateAccountSheet = ({
  createAccountBottomRef,
  handleLogin,
}: createAccountProps) => {
  const {nonAuthAxios} = useAxios();
  const navigation = useNavigation();
  const snapPoints = useMemo(() => ['1%', '75%'], []);

  const [form, setForm] = React.useState(defaultForm);

  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState('' as string);
  const [error, setError] = React.useState({
    email: '',
    password: '',
    gender: '',
    firstName: '',
    phoneNumber: '',
    lastName: '',
  });

  const handleCreateAccountSubmit = async () => {
    setError({
      email: '',
      password: '',
      firstName: '',
      gender: '',
      phoneNumber: '',
      lastName: '',
    });
    setErrorMessage('');
    try {
      setLoading(true);
      await nonAuthAxios?.post('/v1/auth/signup', {
        ...form,
        countryOfResidence: form.country || 'Nigeria',
      });

      // @ts-ignore
      navigation.navigate('verify-email', {email: form.email});
    } catch (err: any) {
      const validationError = err?.response?.data?.data?.data;
      const messageError = err?.response?.data?.data?.message;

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

  return (
    <BottomSheet
      ref={createAccountBottomRef}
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
            Let's create your account!
          </Text>
          <Text className="font-normal text-gray-400 font-dmsans text-sm">
            It's time to create your account, get your learning plan and save
            your progress.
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

            <UITextInput
              wrapperClassNames="mt-5"
              placeholder="Phone Number"
              enterKeyHint="done"
              inputMode="tel"
              keyboardType="phone-pad"
              value={form.phoneNumber}
              onChangeText={text => setForm({...form, phoneNumber: text})}
              error={error.phoneNumber}
            />

            <UIPicker
              wrapperClassNames="mt-5"
              items={GENDER_LIST}
              onChange={value => setForm({...form, gender: value})}
              value={form.gender}
              placeholder={'Gender'}
              label="Gender"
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
                <Text className="text-red-500 font-dmsans">{errorMessage}</Text>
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
              onPress={() => handleLogin()}>
              <Text className="text-gray-800 font-dmsans">
                I already have an account.{' '}
              </Text>
              <Text className="text-primary font-dmsans">Login</Text>
            </Pressable>
          </View>
        </KeyboardAwareScrollView>
      </BottomSheetScrollView>
    </BottomSheet>
  );
};

export default CreateAccountSheet;
