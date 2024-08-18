import {
  View,
  Text,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  SafeAreaView,
  Platform,
  Image,
} from 'react-native';
import React, {useEffect} from 'react';
import {PrimaryButton} from '../../components/Button';
import {ChevronLeftIcon} from 'react-native-heroicons/solid';
import {useAxios} from '../../content/AxiosContext';

import {useToast} from 'react-native-toast-notifications';
import {useAuth} from '../../content/AuthContext';
import useMixpanel from '../../hooks/useMixpanel';
import {useNavigation} from '@react-navigation/native';

const AccountCreated = ({navigation, route}) => {
  // const email = route.params.email;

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
            Your profile is all set up
          </Text>
          <Text className="text-[#707070] mt-2 leading-[24] font-normal text-base text-center">
            Congratulations, You're ready to dive in and enjoy everything we
            have to offer!
          </Text>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="mb-[48] w-full">
          <PrimaryButton
            title="Start Learning"
            onPress={() => {
              navigate.navigate('create-account', {});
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

export default AccountCreated;
