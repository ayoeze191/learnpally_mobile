import React, {useState} from 'react';
import {Dimensions, FlatList, Image, Pressable, Text, View} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import {useAxios} from '../../content/AxiosContext';
import useCourseStore from '../../state/courseStore';
import useGlobalLoader from '../../state/globalLoader';
import {useFocusEffect} from '@react-navigation/native';
import {CoursePageHeader} from '../../components/course_page/header';
import PopularCourse from '../../components/course_page/course_view/popular_course';
import AppUpdate from '../../components/AppUpdate';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import OtherCourse from '../../components/course_page/course_view/other_course';
import STORAGE from '../../storage';
import useProfileStore from '../../state/profileStore';
import HotCourse from '../../components/course_page/course_view/hot_course';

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
  const {top, bottom} = useSafeAreaInsets();

  const globalLoader = useGlobalLoader();

  const profileStore = useProfileStore();
  const openCourse = async (course, playVideo: false) => {
    globalLoader.toggle();

    // const courseData = await STORAGE.NON_SECURE.getObject(
    //   `course_${course._id}`,
    // );
    // const courseDataExpiry = await STORAGE.NON_SECURE.getObject(
    //   `course_${course._id}_expiry`,
    // );

    // const currentTime = new Date().getTime();
    // const expiryTime = courseDataExpiry?.expiryTime;

    // const isExpired = expiryTime && currentTime > expiryTime;

    // if (isExpired) {
    //   STORAGE.NON_SECURE.remove(`course_${course._id}`);
    //   STORAGE.NON_SECURE.remove(`course_${course._id}_expiry`);
    // }

    // if (courseData && courseData._id && !isExpired) {
    // navigation.navigate('course_details', {
    //   course: {
    //     ...courseData,
    //     ...course,
    //   },
    //   enrolled: getEnrolledCourse(course._id),
    //   autoplayVideo: playVideo,
    // });
    // return;
    // }

    const req = await authAxios?.get(`/v1/course/${course._id}`);

    if (req) {
      STORAGE.NON_SECURE.storeObject(`course_${course._id}`, req?.data.data);
      STORAGE.NON_SECURE.storeObject(`course_${course._id}_expiry`, {
        expiryTime: new Date().getTime() + 1000 * 60 * 60 * 24,
      });
      navigation.navigate('course_details', {
        course: {
          ...req.data.data,
          ...course,
        },
        enrolled: getEnrolledCourse(course._id),
        autoplayVideo: playVideo,
      });
    }

    globalLoader.toggle();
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
      profileStore.getProfile(authAxios!);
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
              Hot Courses 🔥
            </Text>
            <FlatList
              horizontal
              className=""
              keyExtractor={item => item._id}
              data={courseStore.hotCourses}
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
                <HotCourse
                  course={item}
                  key={item._id}
                  openCourse={openCourse}
                  isHotCourse={true}
                />
              )}
            />
          </View>
          <View className="">
            <Text className="text-[#2F2037] font-normal text-lg font-dmsans px-4">
              Popular Courses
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
              Topics for you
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
