import {View, Text, ScrollView, Pressable} from 'react-native';
import React, {useCallback} from 'react';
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
import useCourseStore from '../../../state/courseStore';
import CourseTileInfo from '../../../components/CourseTileInfo';
import useMixpanel from '../../../hooks/useMixpanel';

export function MyCourses() {
  const {top} = useSafeAreaInsets();
  const {authState} = useAuth();
  const navigation = useNavigation();
  const enrollmentOverview = useCourseStore().enrollmentOverview;

  const Ongoing = enrollmentOverview.filter(
    course => course.course.percentage !== 100,
  );

  const Completed = enrollmentOverview.filter(
    course => course.course.percentage === 100,
  );

  const mixpanel = useMixpanel();

  return (
    <View className="bg-[#FAFAFA] flex-1">
      <View
        style={{
          paddingTop: top,
          flex: 1,
        }}>
        <Pressable
          className="items-center justify-between mt-5 flex-row px-4"
          onPress={() => {
            mixpanel.track('MyCourses: Back button clicked');
            navigation.goBack();
          }}>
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
                title: `Ongoing (${Ongoing.length})`,
                children: (
                  <ScrollView>
                    {Ongoing.length === 0 ? (
                      <View className="mt-24">
                        <Text className="text-[#8D8F9F] font-bold font-dmsans text-center">
                          Not started yet!
                        </Text>
                        <Text className="text-[#8D8F9F] font-bold font-dmsans text-center">
                          Start now and make progress 📚
                        </Text>
                        <View className="mt-5">
                          <PrimaryButton
                            title="Take a course"
                            onPress={() => navigation.navigate('Courses')}
                          />
                        </View>
                      </View>
                    ) : (
                      <View>
                        <Text className="text-[#5C6068] font-dmsans">
                          Great job 💪 You're making progress!
                        </Text>
                        <View className="mt-5">
                          {Ongoing.map(enrolled => (
                            <CourseTileInfo
                              key={enrolled._id}
                              enrolled={enrolled}
                            />
                          ))}
                        </View>
                      </View>
                    )}
                  </ScrollView>
                ),
              },
              {
                title: `Completed (${Completed.length})`,
                children: (
                  <ScrollView>
                    {Completed.length === 0 ? (
                      <View className="mt-24">
                        <Text className="text-[#8D8F9F] font-bold font-dmsans text-center">
                          Not started yet!
                        </Text>
                        <Text className="text-[#8D8F9F] font-bold font-dmsans text-center">
                          But you are getting closer.
                        </Text>
                        <View className="mt-5">
                          <PrimaryButton
                            title="Take a course"
                            onPress={() => navigation.navigate('Courses')}
                          />
                        </View>
                      </View>
                    ) : (
                      <View>
                        <Text className="text-[#5C6068] font-dmsans">
                          Your dedication paid off! Congratulations! 🎉
                        </Text>
                        <View className="mt-5">
                          {Completed.map(enrolled => (
                            <CourseTileInfo
                              key={enrolled._id}
                              enrolled={enrolled}
                            />
                          ))}
                        </View>
                      </View>
                    )}
                  </ScrollView>
                ),
              },
              {
                title: 'Saved',
                children: null,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}
