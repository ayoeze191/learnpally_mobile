import React, {useCallback, useMemo, useState} from 'react';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  Text,
  BackHandler,
  View,
  StyleSheet,
} from 'react-native';
import Toast from 'react-native-simple-toast';
import {ScrollView} from 'react-native-gesture-handler';
import {useAxios} from '../../content/AxiosContext';
import useCourseStore from '../../state/courseStore';
import useGlobalLoader from '../../state/globalLoader';
import {useFocusEffect} from '@react-navigation/native';
import {CoursePageHeader} from '../../components/course_page/header';
import PopularCourse from '../../components/course_page/course_view/popular_course';
import AppUpdate from '../../components/AppUpdate';
import {Linking} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import OtherCourse from '../../components/course_page/course_view/other_course';
import Icon from '../../assets/svgs';
import Video from 'react-native-video';
import Tabs from '../../components/Tab/Tabs';
import calculateWeeksToCompleteCourse from '../../utils/calculateWeeksToCompleteCourse';
import Animated from 'react-native-reanimated';
import STORAGE from '../../storage';

const {width} = Dimensions.get('window');

const getCourse = async authAxios => {
  try {
    const response = await authAxios.get('/v1/course');
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getEnrollmentInfo = async authAxios => {
  try {
    const response = await authAxios.get('/v1/enrollment');
    return response.data;
  } catch (error) {
    throw error;
  }
};

const CoursesScreen = ({navigation}) => {
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const {authAxios} = useAxios();
  const courseStore = useCourseStore(state => state);
  const bottomSheetRef = React.useRef<BottomSheet>(null);
  const [selectedCourse, setSelectedCourse] = useState({});
  const [enrollingInCourse, setEnrollingInCourse] = useState(false);
  const globalLoader = useGlobalLoader();
  const {top, bottom} = useSafeAreaInsets();
  const [openedLesson, setOpenedLesson] = useState('');
  const [autoplayVideo, setAutoplayVideo] = useState(false);
  const playerRef = React.useRef(null);
  const [hideThumbnail, setHideThumbnail] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const openCourse = async (course, playVideo) => {
    const inputCourseId = course._id;
    const courses = courseStore.courses;
    const inputCourseInCourses = courses.find(
      course => course._id === inputCourseId,
    );

    if (playVideo) {
      setAutoplayVideo(true);
    }

    if (inputCourseInCourses) {
      setSelectedCourse(inputCourseInCourses);
    } else {
      setSelectedCourse(course);
    }

    const courseData = await STORAGE.NON_SECURE.getObject(
      `course_${course._id}`,
    );

    if (courseData && courseData._id) {
      navigation.navigate('course_details', {
        course: {
          ...courseData,
          ...course,
        },
        enrolled: getEnrolledCourse(course._id),
        autoplayVideo: playVideo,
      });
      return;
    }

    const req = await authAxios?.get(`/v1/course/${course._id}`);

    if (req) {
      STORAGE.NON_SECURE.storeObject(`course_${course._id}`, req?.data.data);
      navigation.navigate('course_details', {
        course: {
          ...req.data.data,
          ...course,
        },
        enrolled: getEnrolledCourse(course._id),
        autoplayVideo: playVideo,
      });
    }
  };

  const getEnrolledCourse = courseId => {
    const d = enrolledCourses.find(
      enrollment => enrollment?.course === courseId,
    );
    return d;
  };

  useFocusEffect(
    React.useCallback(() => {
      const fetchCourses = async () => {
        try {
          const courses = await getCourse(authAxios);
          courseStore.setCourses(courses.data);
        } catch (error) {
          console.log(error.response);
        }
      };
      const getEnrollmentInfos = async () => {
        try {
          const enrollmentInfo = await getEnrollmentInfo(authAxios);

          setEnrolledCourses(enrollmentInfo.data);
          courseStore.setEnrolledCourses(enrollmentInfo.data);
        } catch (error) {
          console.log(error.response);
        }
      };
      fetchCourses();
      getEnrollmentInfos();
    }, []),
  );

  return (
    <>
      <AppUpdate />
      <View
        className="flex-1 bg-[#FAFAFA]"
        style={{
          paddingTop: top,
        }}>
        <ScrollView
          bounces={false}
          contentContainerStyle={{
            paddingBottom: bottom + 20,
          }}>
          <CoursePageHeader
            openCoursePreview={openCourse}
            getEnrolledCourse={getEnrolledCourse}
          />
          <View className="">
            <Text className="text-[#2F2037] font-normal text-lg font-dmsans px-4">
              Popular Classes
            </Text>
            <FlatList
              horizontal
              className=""
              keyExtractor={item => item._id}
              data={courseStore.popularCourses}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingVertical: 10,
                marginTop: 2,
              }}
              snapToAlignment="start"
              decelerationRate={'fast'}
              snapToInterval={width - 38}
              showsHorizontalScrollIndicator={false}
              renderItem={({item}) => (
                <PopularCourse
                  course={item}
                  key={item._id}
                  openCourse={openCourse}
                />
              )}
            />
          </View>
          <View className="mt-8">
            <Text className="text-[#4E4E4E] font-medium text-[20px] font-dmsans px-4">
              Suggested courses
            </Text>
            <View>
              <FlatList
                className="mt-2"
                keyExtractor={item => item._id}
                data={courseStore.suggestedCourses}
                contentContainerStyle={{
                  paddingHorizontal: 16,
                  marginTop: 12,
                }}
                showsHorizontalScrollIndicator={false}
                renderItem={({item}) => (
                  <Pressable
                    onPress={() => openCourse(item)}
                    className="rounded-lg border border-[#E1E2E9] p-2 bg-white flex-row flex-1 mb-4">
                    <Image
                      source={{uri: item.image}}
                      resizeMode="cover"
                      className="w-[96] h-[100] rounded-md mr-4"
                    />
                    <View className="flex-1">
                      <Text className="font-medium font-dmsans text-lg text-[#343839]">
                        {item.title}
                      </Text>
                      <View className="flex-row mt-2">
                        <Image
                          source={{uri: item.organization?.logo}}
                          style={{width: 16, height: 16, marginRight: 4}}
                          resizeMode="contain"
                        />
                        <Text className="font-dmsans text-[#989898] text-xs font-normal">
                          {item.organization?.name}
                        </Text>
                      </View>
                      <View className="mt-[14]">
                        <Text className="font-dmsans text-[#4E4E4E] text-xs font-normal p-[4] text-right">
                          +{item.lifetimeSubscribers}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                )}
              />
            </View>
          </View>
          <View className="mt-8">
            <Text className="text-[#4E4E4E] font-medium text-[20px] font-dmsans px-4">
              Others courses
            </Text>
            <View className="">
              <FlatList
                horizontal
                keyExtractor={item => item._id}
                data={courseStore.otherCourses}
                contentContainerStyle={{
                  paddingHorizontal: 16,
                  marginTop: 12,
                }}
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
                renderItem={({item}) => (
                  <OtherCourse
                    course={item}
                    key={item._id}
                    openCourse={openCourse}
                  />
                )}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </>
  );
};

export default CoursesScreen;
