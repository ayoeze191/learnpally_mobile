import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {ChevronLeftIcon} from 'react-native-heroicons/solid';
import {useAuth} from '../../content/AuthContext';

const Profile = ({navigation}) => {
  const {authState, logout} = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <SafeAreaView>
      <View className="bg-primary h-[210] px-5 pt-10">
        <View className="flex-row items-center">
          <Pressable onPress={() => navigation.goBack()} className="pr-2 py-2">
            <ChevronLeftIcon color={'#fff'} size={24} className="text-white" />
          </Pressable>

          <Text className="text-white font-now font-bold text-lg">
            Your Profile
          </Text>
        </View>
        <Text className="text-white mt-10 text-lg font-now font-bold">
          {authState.user?.firstName}
        </Text>
        <Text className="text-white opacity-50 mt-1">
          {authState.user?.email}
        </Text>

        <Pressable onPress={handleLogout}>
          <Text className="text-white opacity-50 mt-1">Logout</Text>
        </Pressable>
      </View>
      <ScrollView className="px-5"></ScrollView>
    </SafeAreaView>
  );
};

export default Profile;

const styles = StyleSheet.create({});
