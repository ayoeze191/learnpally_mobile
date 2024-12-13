import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  SafeAreaView,
  Platform,
  Image,
} from 'react-native';
import React from 'react';
import {PrimaryButton} from '../../components/Button';

import {useNavigation} from '@react-navigation/native';

const EmailConfirmed = ({route}) => {
  const email = route.params.email;
  const user = route.params.user;

  const navigate = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        }}>
        <View className="items-center justify-center flex-1">
          <Image source={require('../../assets/images/confentti.png')} />
          <Text
            className="font-dmsans text-center"
            style={styles.titleGreetings}>
            Your email has been successfully verified.
          </Text>
          <Text className="text-[#707070] mt-2 leading-[24px] font-normal text-base text-center">
            You can now proceed to set up your account and start learning.
          </Text>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="mb-[48] w-full">
          <PrimaryButton
            title="Create Account"
            onPress={() => {
              navigate.navigate('create-account', {
                email,
                user,
              });
            }}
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
});

export default EmailConfirmed;
