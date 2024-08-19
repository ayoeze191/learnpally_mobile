import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Image,
} from 'react-native';
import React from 'react';
import {PrimaryButton} from '../../components/Button';
import {useNavigation} from '@react-navigation/native';

const PasswordResetSuccess = () => {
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
            Your password has been reset successfully.
          </Text>
          <Text className="text-[#707070] mt-2 leading-[24] font-normal text-base text-center">
            Congratulations, You can now log in with your new password and
            continue where you left off.
          </Text>
        </View>

        <View className="mb-[48] w-full">
          <PrimaryButton
            title="Sign in"
            onPress={() => {
              navigate.navigate('signin');
            }}
          />
        </View>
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

export default PasswordResetSuccess;
