import React, {useCallback, useState} from 'react';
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
import {PrimaryButton} from '../../components/Button';
import useGlobalLoader from '../../state/globalLoader';
import {useFocusEffect} from '@react-navigation/native';
import {CoursePageHeader} from '../../components/course_page/header';
import PopularCourse from '../../components/course_page/course_view/popular_course';
import AppUpdate from '../../components/AppUpdate';
import {Linking} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import OtherCourse from '../../components/course_page/course_view/other_course';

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
  const [selectedCourse, setSelectedCourse] = useState('');
  const [enrollingInCourse, setEnrollingInCourse] = useState(false);
  const globalLoader = useGlobalLoader();
  const {top, bottom} = useSafeAreaInsets();

  function openCourse(course) {
    setSelectedCourse(course);
    bottomSheetRef.current?.snapToIndex(0);
  }

  function closeCourse() {
    bottomSheetRef.current?.close();
    setSelectedCourse('');
  }

  const renderBackdrop = useCallback(
    props => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        onPress={closeCourse}
      />
    ),
    [],
  );

  const isEnrolledInCourse = useCallback(
    courseId => {
      console.log('courseId', courseId);

      if (courseId) {
        const d = enrolledCourses.find(
          enrollment => enrollment?.course === courseId,
        );
        return d;
      }
      const d = enrolledCourses.find(
        enrollment => enrollment?.course === selectedCourse?._id,
      );
      return d;
    },
    [enrolledCourses, selectedCourse],
  );

  const startLearning = (courseId = '') => {
    console.log('courseId', courseId);
    const enrolledCourse = isEnrolledInCourse(courseId);
    navigation.navigate('Learn', {
      enrolledCourse,
    });
  };

  const enrollCourse = async () => {
    setEnrollingInCourse(true);
    globalLoader.set(true);
    try {
      const req = await authAxios?.post('/v2/enrollment/enroll', {
        courseId: selectedCourse?._id,
      });

      const res = req?.data;
      const url = new URL(res.data.link);

      await Linking.openURL(url.toString());
      setEnrollingInCourse(false);
      globalLoader.set(false);
    } catch (error) {
      if (error?.response?.data?.data?.message) {
        Toast.show(error?.response?.data?.data?.message, Toast.LONG);
      } else {
        Toast.show('An error occurred while enrolling in course', Toast.LONG);
      }
      setEnrollingInCourse(false);
      globalLoader.set(false);
    }
    setEnrollingInCourse(false);
  };

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (selectedCourse) {
          closeCourse();
          return true;
        }
        return false;
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );

      return () => subscription.remove();
    }, [selectedCourse]),
  );

  useFocusEffect(
    React.useCallback(() => {
      const fetchCourses = async () => {
        try {
          const courses = await getCourse(authAxios);
          courseStore.setCourses(courses.data);
          // console.log(courses.data);
        } catch (error) {
          Toast.show('An error occurred while fetching courses', Toast.LONG);
          // fetchCourses();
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
          // getEnrollmentInfos();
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
          marginTop: top,
        }}>
        <ScrollView
          bounces={false}
          contentContainerStyle={{
            paddingBottom: bottom + 20,
          }}>
          <CoursePageHeader
            goToLearning={startLearning}
            openCoursePreview={openCourse}
            setSelectedCourse={setSelectedCourse}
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
        <BottomSheet
          ref={bottomSheetRef}
          index={-1}
          snapPoints={['70%']}
          enablePanDownToClose={true}
          backdropComponent={renderBackdrop}>
          {selectedCourse && (
            <View style={{flex: 1}}>
              <BottomSheetScrollView>
                <View className="p-5 relative">
                  {isEnrolledInCourse() && (
                    <View className="bg-[#604170] py-2 px-4 rounded-full absolute top-8 right-8 z-10">
                      <Text className=" text-white text-xs">
                        {isEnrolledInCourse()?.points} points earned
                      </Text>
                    </View>
                  )}

                  <Image
                    source={{uri: selectedCourse?.image}}
                    resizeMode="cover"
                    className="w-full h-60 rounded-md"
                  />
                  <View className="mt-4 flex-row pb-2">
                    <Text className="bg-gray-100 py-1 px-2 text-xs font-dmsans text-[#604170] rounded">
                      {selectedCourse?.tags?.lessons || 0} lessons
                    </Text>
                    <Text className="bg-gray-100 py-1 px-2 text-xs font-dmsans text-[#604170] rounded ml-2">
                      {selectedCourse?.tags?.hours} hours
                    </Text>
                    <Text className="bg-gray-100 py-1 px-2 text-xs font-dmsans text-[#604170] rounded ml-2">
                      Beginner
                    </Text>
                  </View>
                  <Text className="text-2xl font-dmsans font-bold text-black">
                    {selectedCourse?.title}
                  </Text>
                  <Text className="text-sm mt-1 font-dmsans font-normal text-gray-500">
                    {selectedCourse?.description}
                  </Text>
                </View>
              </BottomSheetScrollView>
              <View className="px-5 pb-7">
                {isEnrolledInCourse() ? (
                  <View>
                    <View className="bg-green-50 p-4 my-2">
                      <Text className="font-medium text-clip font-dmsans text-green-500 text-sm">
                        You have enrolled in this course
                      </Text>
                    </View>
                    <PrimaryButton
                      title="Go to Course"
                      wrapperClassNames="mt-1"
                      size="md"
                      onPress={() => startLearning('')}
                    />
                  </View>
                ) : (
                  <PrimaryButton
                    title="Enroll in Course"
                    wrapperClassNames="mt-5"
                    size="md"
                    onPress={() => enrollCourse()}
                    loading={enrollingInCourse}
                  />
                )}
              </View>
            </View>
          )}
        </BottomSheet>
      </View>
    </>
  );
};

export default CoursesScreen;
