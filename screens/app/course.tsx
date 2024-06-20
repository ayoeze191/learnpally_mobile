import React, {useCallback, useEffect, useRef, useState} from 'react';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {
  Dimensions,
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  Text,
  BackHandler,
  View,
  Alert,
} from 'react-native';
import Toast from 'react-native-simple-toast';
import {CogIcon} from 'react-native-heroicons/solid';
import {ScrollView} from 'react-native-gesture-handler';
import {useAuth} from '../../content/AuthContext';
import {greetings} from '../../utils/greeting';
import {useAxios} from '../../content/AxiosContext';
import useCourseStore from '../../state/courseStore';
import truncate from '../../utils/truncate';
import {PrimaryButton} from '../../components/Button';
// import usePaymentStore from '../../state/paymentStore';
import useGlobalLoader from '../../state/globalLoader';
import {useFocusEffect} from '@react-navigation/native';
import {CoursePageHeader} from '../../components/course_page/header';

const {width} = Dimensions.get('window');

const getCourse = async authAxios => {
  try {
    const response = await authAxios.get('/course');
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getEnrollmentInfo = async authAxios => {
  try {
    const response = await authAxios.get('/enrollment');
    return response.data;
  } catch (error) {
    throw error;
  }
};

const CoursesScreen = ({navigation}) => {
  const [loading, setLoading] = useState(true);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const {authState} = useAuth();
  const {authAxios} = useAxios();
  const courseStore = useCourseStore(state => state);
  const bottomSheetRef = React.useRef<BottomSheet>(null);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [enrollingInCourse, setEnrollingInCourse] = useState(false);
  // const togglePaymentModel = usePaymentStore(state => state.toggleModalVisible);
  const globalLoader = useGlobalLoader();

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

  const confirmEnrollment = async (course: string) => {
    Alert.alert(
      'Confirm Enrollment',
      `Are you sure you want to enroll in ${course}, you can only enroll in one course at a time, you'll have to complete it to enroll in another course`,
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Enroll',
          onPress: () => enrollCourse(),
        },
      ],
    );
  };

  const enrollCourse = async () => {
    setEnrollingInCourse(true);
    globalLoader.set(true);
    try {
      const req = await authAxios?.post('/enrollment/enroll', {
        courseId: selectedCourse?._id,
      });
      const res = req?.data;
      const enrollmentInfo = await getEnrollmentInfo(authAxios);
      setEnrolledCourses(enrollmentInfo.data);
      Toast.show('Enrolled in course successfully 🎊', Toast.LONG);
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
    <View className="flex-1">
      <ScrollView>
        <CoursePageHeader
          goToLearning={startLearning}
          openCoursePreview={openCourse}
          setSelectedCourse={setSelectedCourse}
        />

        <View className="py-4 bg-gray-50">
          <Text className="font-dmsans font-bold text-black text-xl mt-5 px-5">
            Popular Courses
          </Text>
          <FlatList
            horizontal
            className="mt-2"
            keyExtractor={item => item._id}
            data={courseStore.popularCourses}
            contentContainerStyle={{
              paddingHorizontal: 10,
              paddingVertical: 15,
              paddingLeft: 15,
            }}
            showsHorizontalScrollIndicator={false}
            renderItem={({item}) => (
              <Pressable
                onPress={() => openCourse(item)}
                className="rounded-md shadow bg-white mr-3 p-3 h-[310px]"
                style={{
                  width: width - (width / 100) * 30,
                }}>
                <Image
                  source={{uri: item.image}}
                  resizeMode="cover"
                  className="w-full h-32 rounded-md"
                />
                <View
                  className="flex flex-col justify-between flex-1"
                  onPress={() => {}}>
                  <View>
                    <Text className="text-lg mt-2 font-dmsans font-bold text-black">
                      {item.title}
                    </Text>
                    <Text className="text-sm font-dmsans font-normal text-gray-500">
                      {truncate(item.description, 80)}
                    </Text>
                  </View>
                  <View className="mt-2 flex-row pb-2">
                    <Text className="bg-gray-100 py-1 px-2 text-xs font-dmsans text-primary rounded">
                      {item?.tags?.lessons || 0} lessons
                    </Text>
                    <Text className="bg-gray-100 py-1 px-2 text-xs font-dmsans text-primary rounded ml-2">
                      {item?.tags?.hours} hours
                    </Text>
                    <Text className="bg-gray-100 py-1 px-2 text-xs font-dmsans text-primary rounded ml-2">
                      Beginner
                    </Text>
                  </View>
                </View>
              </Pressable>
            )}
          />
        </View>
        <View className="py-4 bg-gray-50">
          <Text className="font-dmsans font-bold text-black text-xl mt-5 px-5">
            Suggested Courses
          </Text>
          <View>
            <FlatList
              horizontal
              className="mt-2"
              keyExtractor={item => item._id}
              data={courseStore.suggestedCourses}
              contentContainerStyle={{
                paddingHorizontal: 10,
                paddingVertical: 15,
                paddingLeft: 15,
              }}
              showsHorizontalScrollIndicator={false}
              renderItem={({item}) => (
                <Pressable
                  onPress={() => openCourse(item)}
                  className="rounded-md shadow bg-white mr-3 w-full p-2 flex-row"
                  style={{
                    width: width - (width / 100) * 20,
                  }}>
                  <Image
                    source={{uri: item.image}}
                    resizeMode="cover"
                    className="w-20 h-20 rounded-md"
                  />
                  <View className="mx-2 flex-1">
                    <Text className="font-bold font-dmsans text-lg text-black">
                      {item.title}
                    </Text>
                    <Text
                      className="mt-1 font-normal font-dmsans text-xs text-gray-600"
                      ellipsizeMode="clip">
                      {truncate(item.description, 80)}
                    </Text>
                  </View>
                </Pressable>
              )}
            />
          </View>
        </View>
        <View className=" py-4 bg-gray-50">
          <Text className="font-dmsans font-bold text-black text-xl mt-5 px-5">
            Other Courses
          </Text>
          <View className="mb-10">
            <FlatList
              className="mt-2"
              keyExtractor={item => item._id}
              data={courseStore.otherCourses}
              contentContainerStyle={{
                paddingHorizontal: 10,
                paddingVertical: 15,
                paddingLeft: 15,
              }}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              renderItem={({item}) => (
                <Pressable
                  onPress={() => openCourse(item)}
                  className="rounded-md shadow bg-white mr-3 w-full p-2 flex-row mb-3">
                  <Image
                    source={{uri: item.image}}
                    resizeMode="cover"
                    className="w-20 h-20 rounded-md"
                  />
                  <View className="mx-2 flex-1">
                    <Text className="font-bold font-dmsans text-lg text-black">
                      {item.title}
                    </Text>
                    <Text
                      className="mt-1 font-normal font-dmsans text-xs text-gray-600"
                      ellipsizeMode="clip">
                      {truncate(item.description, 80)}
                    </Text>
                  </View>
                </Pressable>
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
                  <View className="bg-primary py-2 px-4 rounded-full absolute top-8 right-8 z-10">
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
                  <Text className="bg-gray-100 py-1 px-2 text-xs font-dmsans text-primary rounded">
                    {selectedCourse?.tags?.lessons || 0} lessons
                  </Text>
                  <Text className="bg-gray-100 py-1 px-2 text-xs font-dmsans text-primary rounded ml-2">
                    {selectedCourse?.tags?.hours} hours
                  </Text>
                  <Text className="bg-gray-100 py-1 px-2 text-xs font-dmsans text-primary rounded ml-2">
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
            <View className="px-5 pb-5">
              {isEnrolledInCourse() ? (
                <View>
                  <View className="bg-green-50 p-4 my-2">
                    <Text className="font-medium text-clip font-dmsans  text-green-500">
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
                  onPress={() => confirmEnrollment(selectedCourse?.title)}
                  loading={enrollingInCourse}
                />
              )}
            </View>
          </View>
        )}
      </BottomSheet>
    </View>
  );
};

export default CoursesScreen;
