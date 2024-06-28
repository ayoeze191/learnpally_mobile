import {Linking, Pressable, ScrollView, Text, View} from 'react-native';
import React from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  ChevronLeftIcon,
  ArrowTopRightOnSquareIcon,
} from 'react-native-heroicons/solid';
import {useAuth} from '../../content/AuthContext';
import {Colors} from 'react-native/Libraries/NewAppScreen';
import useMixpanel from '../../hooks/useMixpanel';
import auth from '@react-native-firebase/auth';

const Profile = ({navigation}) => {
  const {authState, logout} = useAuth();
  const mixpanel = useMixpanel();

  const handleLogout = async () => {
    try {
      mixpanel.track('Logout', {
        userId: authState.user?._id,
        email: authState.user?.email,
      });
      mixpanel.reset();
      if (
        (authState.user?.authMethod === 'google' ||
          authState.user?.authMethod === 'apple') &&
        auth().currentUser
      ) {
        await auth().signOut();
      }
      logout();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <SafeAreaView>
      <View className="bg-[#604170] h-[210] px-5 pt-10">
        <View className="flex-row items-center">
          <Pressable onPress={() => navigation.goBack()} className="pr-2 py-2">
            <ChevronLeftIcon color={'#fff'} size={24} className="text-white" />
          </Pressable>

          <Text className="text-white font-dmsans font-bold text-lg">
            Your Profile
          </Text>
        </View>
        <Text className="text-white mt-10 text-lg font-dmsans font-bold">
          {authState.user?.firstName} {authState.user?.lastName}
        </Text>
        <Text className="text-white opacity-50 mt-1">
          {authState.user?.email}
        </Text>

        <Pressable onPress={handleLogout}>
          <Text className="text-white opacity-50 mt-1">Logout</Text>
        </Pressable>
      </View>
      <ScrollView className="py-2">
        <View className="">
          <LinkAction
            title="Contact Support"
            subtitle="Get help from our support team"
            onPress={() => Linking.openURL('mailto:support@learnpally.com')}
          />
          <LinkAction
            title="Give Feedback"
            subtitle="Send us your feedback and suggestions"
            onPress={() => Linking.openURL('mailto:support@learnpally.com')}
          />
          <LinkAction
            title="Request account deletion"
            subtitle="Request to delete your account"
            onPress={() =>
              Linking.openURL(
                'https://www.learnpally.com/account/request-delete',
              )
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;

// const styles = StyleSheet.create({});

const LinkAction = ({title, subtitle, onPress}) => {
  return (
    <Pressable
      onPress={onPress}
      className="flex flex-row items-center justify-start bg-gray-200 border border-gray-500 rounded-md px-5 mx-3 mt-3">
      <View className="mr-2">
        <ArrowTopRightOnSquareIcon size={24} color={Colors.black} />
      </View>
      <View className="flex-1 pb-3">
        <Text className="text-base font-dmsans font-bold mt-5 text-gray-900">
          {title}
        </Text>
        <Text className="text-gray-400 text-sm">{subtitle}</Text>
      </View>
    </Pressable>
  );
};
