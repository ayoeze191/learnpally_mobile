import React from 'react';

import {StyleSheet, SafeAreaView, Text, ScrollView, View} from 'react-native';
import {UIPicker, UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {useNavigation} from '@react-navigation/native';
import COUNTRIES from '../../assets/data/counties.json';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {useFormik} from 'formik';
import * as yup from 'yup';

const COUNTRIES_LIST = COUNTRIES.map(country => {
  return {
    value: country.name,
    label: country.name,
  };
});

const GENDER_LIST = [
  {value: 'Male', label: 'Male'},
  {value: 'Female', label: 'Female'},
];

interface FromData {
  email: string;
  firstName: string;
  lastName: string;
  nameOnCertificate: string;
  gender: string;
  phoneNumber: string;
  countryOfResidence: string;
  referralCode: string;
}

const CreateAccount = ({route}) => {
  const email = route.params.email;
  const user = route.params.user;
  const token = route.params.token;

  const navigate = useNavigation();
  const form = useFormik<FromData>({
    initialValues: {
      email: email,
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      nameOnCertificate: user?.nameOnCertificate || '',
      gender: user?.gender || '',
      phoneNumber: user?.phoneNumber || '',
      countryOfResidence: 'Nigeria',
      referralCode: '',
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
    onSubmit(values) {
      navigate.navigate('set-password', {values, token});
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flex: 1,
        }}>
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          className="flex-col">
          <Text className="font-dmsans" style={styles.titleGreetings}>
            Create Account
          </Text>
          <Text className="font-dmsans text-[#707070] text-base mt-2">
            Let's get your profile set up. Please fill in the forms with your
            details to complete your registration.
          </Text>
          <View className="mt-[30]" />
          <UITextInput
            value={form.values.firstName}
            label="First Name"
            placeholder="Enter your first name"
            onChangeText={text => form.setFieldValue('firstName', text)}
            error={form.touched.firstName && form.errors.firstName}
          />
          <View className="mt-4">
            <UITextInput
              label="Last Name"
              placeholder="Enter your last email"
              value={form.values.lastName}
              onChangeText={text => form.setFieldValue('lastName', text)}
              error={form.touched.lastName && form.errors.lastName}
            />
          </View>
          <View className="mt-4">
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
            />
          </View>
          <View>
            <UIPicker
              wrapperClassNames="mt-5"
              items={GENDER_LIST}
              placeholder={'Gender at Birth'}
              label="Gender at Birth"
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

          <View className="mt-4">
            <UITextInput
              label="Phone number"
              placeholder="(234) 123 456 7890"
              keyboardType="phone-pad"
              value={form.values.phoneNumber}
              onChangeText={text => form.setFieldValue('phoneNumber', text)}
              error={form.touched.phoneNumber && form.errors.phoneNumber}
            />
          </View>

          <View className="mt-4">
            <UITextInput
              label="Referral Code"
              placeholder="e.g FAAxxLPyy"
              value={form.values.referralCode}
              onChangeText={text => form.setFieldValue('referralCode', text)}
            />
          </View>

          <View className="mt-8 mb-10">
            <PrimaryButton title="Continue" onPress={form.handleSubmit} />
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

export default CreateAccount;
