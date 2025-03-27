import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import CircularProgress from 'react-native-circular-progress-indicator';
import {PrimaryButton} from '../components/Button';
import Icon from '../assets/svgs';
import {openCourse} from '../utils/openCourse';
import STORAGE from '../storage';
import {useAxios} from '../content/AxiosContext';
import {useNavigation} from '@react-navigation/native';
import useCourseStore from '../state/courseStore';
import useGlobalLoader from '../state/globalLoader';
import useMixpanel from '../hooks/useMixpanel';

const CourseTileInfo = ({
  enrolled,
  // goToLearning
}) => {
  const {authAxios} = useAxios();
  const navigation = useNavigation();
  const enrolledCourses = useCourseStore().enrollmentCourses;
  const mixpanel = useMixpanel();

  const getEnrolledCourse = courseId => {
    const d = enrolledCourses.find(
      enrollment => enrollment?.course === courseId,
    );
    return d;
  };

  const startLearning = courseId => {
    const enrolledCourse = getEnrolledCourse(courseId);

    if (enrolledCourse.isCourseCompleted) {
      navigation.navigate('Certificate', {
        enrolledCourseId: enrolledCourse?._id,
      });
      return;
    }

    navigation.navigate('Learn', {
      enrolledCourse,
    });
  };

  const globalLoader = useGlobalLoader();

  return (
    <Pressable
      key={enrolled._id}
      className="bg-white rounded-lg p-4"
      onPress={() => {
        openCourse({
          mixpanel,
          loader: globalLoader,
          STORAGE: STORAGE,
          authAxios: authAxios,
          navigation: navigation,
          course: {
            _id: enrolled.course._id,
            courseId: enrolled.course._id,
            enrolledId: enrolled._id,
            image: enrolled.course.image,
            title: enrolled.course.title,
            tag: enrolled.course.tags,
            description: enrolled.course.description,
          },
          getEnrolledCourse: getEnrolledCourse,
          playVideo: false,
        });
      }}>
      <View className="flex flex-row items-center justify-between">
        <Text className="text-[#2F2037] text-xs font-dmsans">
          {enrolled.course.feedback}
        </Text>
        <View className="bg-[#E7E6E7] p-2 rounded-lg flex flex-row items-center">
          <Icon.Coin fill="#4E4E4E" />
          <Text className="text-[#4E4E4E] text-xs  pl-1 font-dmsans">
            {enrolled.points} points
          </Text>
        </View>
      </View>
      <View className="flex flex-row mt-2 justify-center">
        <CircularProgress
          key={enrolled._id}
          radius={30}
          value={enrolled.course.percentage}
          inActiveStrokeColor={'#F4F4F4'}
          inActiveStrokeOpacity={1}
          activeStrokeColor={'#EDA80F'}
          progressValueColor={'#2F2037'}
          valueSuffix={'%'}
          circleBackgroundColor={'#FEFEFE'}
          maxValue={100}
          activeStrokeWidth={8}
          inActiveStrokeWidth={8}
          showProgressValue={true}
          progressValueStyle={styles.progressValue}
          valueSuffixStyle={styles.valueSuffix}
        />
        <View className="ml-2 flex-1 flex-col justify-center">
          <Text className="text-[#664577] font-bold text-base font-dmsans">
            {enrolled.course.title}
          </Text>
          <Text
            numberOfLines={1}
            className="text-[#545454] text-sm font-bold flex-row font-dmsans ">
            <Text className="font-dmsans font-bold mb-0">
              {enrolled.course.takenLessons}/{enrolled.course.totalLessons}{' '}
              Lessons |{' '}
            </Text>
            <Text className="font-normal">
              {enrolled.course.currentLesson.title}
            </Text>
          </Text>
        </View>
      </View>
      <View className="w-full mt-2">
        <PrimaryButton
          title={
            enrolled.course.percentage === 0
              ? 'Start Learning'
              : enrolled.course.percentage === 100
              ? 'Request Certificate'
              : 'Continue Learning'
          }
          onPress={() => {
            if (enrolled.course.percentage === 100) {
              navigation.navigate('certificate_preview', {eid: enrolled._id});
            } else {
              startLearning(enrolled.course._id);
            }
          }}
        />
      </View>
    </Pressable>
  );
};

export default CourseTileInfo;

const styles = StyleSheet.create({
  wrapper: {
    height: 232,
  },
  progressValue: {
    fontSize: 14,
    color: '#2F2037',
  },
  valueSuffix: {
    fontSize: 14,
    color: '#2F2037',
  },
});
