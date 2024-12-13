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

import {useAuth} from '../../content/AuthContext';
import useMixpanel from '../../hooks/useMixpanel';
import useCourseStore from '../../state/courseStore';
import {useAxios} from '../../content/AxiosContext';

const AccountCreated = ({route}) => {
  const {token, user} = route.params;
  const mixpanel = useMixpanel();
  const auth = useAuth();
  const courseStore = useCourseStore();
  const {authAxios} = useAxios();


  const startLearning = async () => {
    // setCustomUserId(user._id);
    mixpanel.identify(user._id);
    mixpanel.getPeople().set('$name', `${user.firstName} ${user.lastName}`);
    mixpanel.getPeople().set('$email', user.email);
    mixpanel.getPeople().set('Country', user.countryOfResidence);

    mixpanel.track('Onboarding Complete', {
      email: user.email,
      firstName: user.firstName,
      country: user.countryOfResidence,
    });

    auth.login(token, user, () => {
      if (authAxios) {
        authAxios.defaults.headers.common.Authorization = `Bearer ${token}`;
        courseStore.getCourses(authAxios);
        courseStore.getEnrollmentInfo(authAxios);
      }
    });
  };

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
          <Text className="text-[#707070] mt-2 leading-[24px] font-normal text-base text-center">
            Congratulations, You're ready to dive in and enjoy everything we
            have to offer!
          </Text>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="mb-[48] w-full">
          <PrimaryButton title="Start Learning" onPress={startLearning} />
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
