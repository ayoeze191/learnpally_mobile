import {View, Text, ScrollView, Pressable} from 'react-native';
import React from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAuth} from '../../../content/AuthContext';
import Icon from '../../../assets/svgs';
import {useNavigation} from '@react-navigation/native';
import {UIPicker, UITextInput} from '../../../components/Input';
import {useFormik} from 'formik';
import * as yup from 'yup';
import COUNTRIES from '../../../assets/data/counties.json';
import {PrimaryButton} from '../../../components/Button';
import {useAxios} from '../../../content/AxiosContext';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import Toast from 'react-native-toast-message';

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

export function EditProfile() {
  const {top} = useSafeAreaInsets();
  const {authState, setUser} = useAuth();
  const navigation = useNavigation();
  const {authAxios} = useAxios();

  const form = useFormik({
    initialValues: {
      email: authState.user?.email || '',
      firstName: authState.user?.firstName || '',
      lastName: authState.user?.lastName || '',
      nameOnCertificate: authState.user?.nameOnCertificate || '',
      gender: authState.user?.gender || '',
      phoneNumber: authState.user?.phoneNumber || '',
      countryOfResidence: 'Nigeria',
    },
    validationSchema: yup.object().shape({
      email: yup.string(),
      firstName: yup.string().required('First Name is required'),
      lastName: yup.string().required('Last Name is required'),
      nameOnCertificate: yup
        .string()
        .required('Name on certificate is required'),
      gender: yup.string().required('Name on certificate is required'),
      phoneNumber: yup
        .string()
        .required('Phone number is required')
        .min(10)
        .max(15)
        .matches(/^[0-9]+$/, 'Phone number must be a number'),
      countryOfResidence: yup.string().required('Country is required'),
    }),
    async onSubmit(values) {
      try {
        const req = await authAxios?.patch('/v1/user/profile', values);
        const user = req?.data?.data?.user;
        setUser(user);
        Toast.show({
          type: 'success',
          text1: 'Profile Updated',
          text2: 'Your profile has been updated successfully',
        });
        navigation.goBack();
      } catch (error) {
        console.log('error', error);
      }
    },
  });

  return (
    <View className="bg-[#FAFAFA] flex-1">
      <KeyboardAwareScrollView
        contentContainerStyle={{
          paddingTop: top,
          flex: 1,
        }}>
        <Pressable
          className="items-center justify-start mt-5 flex-row px-4"
          onPress={() => navigation.goBack()}>
          <View className="mr-3">
            <Icon.ChevronLeft fill="#2f2037" />
          </View>
          <Text className="font-dmsans text-2xl font-bold text-[#2F2037]">
            Edit Profile
          </Text>
          <View />
        </Pressable>

        <View className="mt-8 px-4">
          <UITextInput
            value={form.values.firstName}
            label="First Name"
            placeholder="Enter your first name"
            onChangeText={text => form.setFieldValue('firstName', text)}
            error={form.touched.firstName && form.errors.firstName}
            readOnly
          />
          <View className="mt-5">
            <UITextInput
              label="Last Name"
              placeholder="Enter your last email"
              value={form.values.lastName}
              onChangeText={text => form.setFieldValue('lastName', text)}
              error={form.touched.lastName && form.errors.lastName}
              readOnly
            />
          </View>
          <View className="mt-5">
            <UITextInput
              label="Name as you want it on certificate"
              placeholder="Name as you want it on certificate"
              value={form.values.nameOnCertificate}
              onChangeText={text =>
                form.setFieldValue('nameOnCertificate', text)
              }
              error={
                form.touched.nameOnCertificate && form.errors.nameOnCertificate
              }
              readOnly
            />
          </View>
          <View>
            <UIPicker
              wrapperClassNames="mt-5"
              items={GENDER_LIST}
              placeholder={'Gender'}
              label="Gender"
              value={form.values.gender}
              onChange={value => form.setFieldValue('gender', value)}
              error={form.touched.gender && form.errors.gender}
            />
          </View>

          <View>
            <UIPicker
              wrapperClassNames="mt-5"
              items={COUNTRIES_LIST}
              placeholder={'Select your country'}
              label="Country"
              onChange={value =>
                form.setFieldValue('countryOfResidence', value)
              }
              value={form.values.countryOfResidence}
              error={
                form.touched.countryOfResidence &&
                form.errors.countryOfResidence
              }
            />
          </View>

          <View className="mt-5">
            <UITextInput
              label="Phone number"
              placeholder="(234) 123 456 7890"
              keyboardType="phone-pad"
              value={form.values.phoneNumber}
              onChangeText={text => form.setFieldValue('phoneNumber', text)}
              error={form.touched.phoneNumber && form.errors.phoneNumber}
            />
          </View>

          <View className="mt-10">
            <PrimaryButton
              title="Save Changes"
              loading={form.isSubmitting}
              onPress={form.handleSubmit}
            />
            <View className="mt-3">
              <PrimaryButton
                variant="outline"
                title="Cancel"
                onPress={() => navigation.goBack()}
              />
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}
