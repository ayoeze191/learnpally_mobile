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
import Tabs from '../../../components/Tab/Tabs';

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

export function MyCourses() {
  const {top} = useSafeAreaInsets();
  const {authState} = useAuth();
  const navigation = useNavigation();

  return (
    <View className="bg-[#FAFAFA] flex-1">
      <View
        style={{
          paddingTop: top,
          flex: 1,
        }}>
        <Pressable
          className="items-center justify-between mt-5 flex-row px-4"
          onPress={() => navigation.goBack()}>
          <View className="mr-3">
            <Icon.ChevronLeft fill="#2f2037" />
          </View>
          <Text className="font-dmsans text-2xl font-bold text-[#2F2037]">
            My Courses
          </Text>
          <View />
        </Pressable>

        <View className="mt-8 px-4">
          <Tabs
            initialActive={0}
            items={[
              {
                title: 'Ongoing',
                children: (
                  <ScrollView>
                    <Text className="text-[#5C6068] font-dmsans">
                      Great job 💪 You're making progress!
                    </Text>
                  </ScrollView>
                ),
              },
              {
                title: 'Completed',
                children: (
                  <ScrollView>
                    <Text>Completed</Text>
                  </ScrollView>
                ),
              },
              {
                title: 'Saved',
                children: (
                  <ScrollView>
                    <Text>Archived</Text>
                  </ScrollView>
                ),
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}
