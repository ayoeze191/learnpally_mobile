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

  const presentEnrollmentCourse = useCallback(() => {
    // const courseIds = enrolledCourses.map(enrollment => enrollment.course);
    const courseIds = courseStore.enrollmentCourses.map(
      enrollment => enrollment.course,
    );
    const lastEnrolledCourse = courseIds[courseIds.length - 1];
    const courseList = [
      ...courseStore.popularCourses,
      ...courseStore.suggestedCourses,
      ...courseStore.otherCourses,
    ];
    const course = courseList.find(course => course._id === lastEnrolledCourse);
    if (!course) {
      return null;
    }
    return {
      ...course,
      points: enrolledCourses.find(
        enrollment => enrollment.course === lastEnrolledCourse,
      )?.points,
    };
  }, [
    courseStore.enrollmentCourses,
    courseStore.popularCourses,
    courseStore.suggestedCourses,
    courseStore.otherCourses,
  ]);

  const isEnrolledInCourse = useCallback(() => {
    const d = enrolledCourses.find(
      enrollment => enrollment?.course === selectedCourse?._id,
    );
    return d;
  }, [enrolledCourses, selectedCourse]);

  const startLearning = () => {
    const enrolledCourse = isEnrolledInCourse();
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
      {/* <SafeAreaView className="flex-1 bg-gray-50"> */}
      <ScrollView>
        <SafeAreaView className="bg-primary/10">
          <View className="px-5 py-4 mt-10">
            <View className="flex flex-row items-center justify-between mb-5">
              <View>
                <Text className="font-now font-medium text-gray-700">
                  Hi, {greetings(authState.user?.firstName || 'User')}
                </Text>
              </View>

              <Pressable
                className="p-2"
                onPress={() => {
                  navigation.navigate('Profile');
                }}>
                {authState.user?.profileImage ? (
                  <View className="border border-primary rounded-full">
                    <Image
                      source={{uri: authState.user?.profileImage}}
                      resizeMode="cover"
                      className="w-8 h-8 rounded-full "
                    />
                  </View>
                ) : (
                  <CogIcon
                    size={24}
                    color="#000"
                    onPress={() => {
                      navigation.navigate('Profile');
                    }}
                  />
                )}
              </Pressable>
            </View>
            <Text className="font-bold font-now text-2xl text-black">
              What are you learning today?
            </Text>
            <Text className="font-now font-normal text-gray-500 text-base">
              What would you like to learn today? Choose from our wide range of
              courses.
            </Text>
          </View>
          {presentEnrollmentCourse() && (
            <View className="px-5 py-4">
              <Pressable
                onPress={() => openCourse(presentEnrollmentCourse())}
                className="rounded-md p-3 bg-primary shadow-md">
                <View className="flex flex-row items-center justify-between">
                  <Text className="font-now font-bold text-white text-md">
                    Continue learning
                  </Text>
                  <Text className="font-now font-bold text-md text-white rounded-full text-xs px-3 py-1">
                    {presentEnrollmentCourse().points} points earned
                  </Text>
                </View>
                <View className="rounded-md shadow-lg bg-white mr-3 w-full p-2 flex-row mb-3 mt-3 relative">
                  <Image
                    source={{uri: presentEnrollmentCourse().image}}
                    resizeMode="cover"
                    className="w-20 h-20 rounded-md"
                  />
                  <View className="mx-2 flex-1">
                    <Text
                      className="font-bold font-now text-lg text-black"
                      numberOfLines={1}>
                      {presentEnrollmentCourse().title}
                    </Text>
                    <Text
                      className="mt-1 font-normal font-now text-xs text-gray-600"
                      ellipsizeMode="clip">
                      {truncate(presentEnrollmentCourse().description, 80)}
                    </Text>
                  </View>
                </View>
              </Pressable>
            </View>
          )}
        </SafeAreaView>

        <View className="py-4 bg-gray-50">
          <Text className="font-now font-bold text-black text-xl mt-5 px-5">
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
                    <Text className="text-lg mt-2 font-now font-bold text-black">
                      {item.title}
                    </Text>
                    <Text className="text-sm font-now font-normal text-gray-500">
                      {truncate(item.description, 80)}
                    </Text>
                  </View>
                  <View className="mt-2 flex-row pb-2">
                    <Text className="bg-gray-100 py-1 px-2 text-xs font-now text-primary rounded">
                      {item?.tags?.lessons || 0} lessons
                    </Text>
                    <Text className="bg-gray-100 py-1 px-2 text-xs font-now text-primary rounded ml-2">
                      {item?.tags?.hours} hours
                    </Text>
                    <Text className="bg-gray-100 py-1 px-2 text-xs font-now text-primary rounded ml-2">
                      Beginner
                    </Text>
                  </View>
                </View>
              </Pressable>
            )}
          />
        </View>
        <View className="py-4 bg-gray-50">
          <Text className="font-now font-bold text-black text-xl mt-5 px-5">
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
                    <Text className="font-bold font-now text-lg text-black">
                      {item.title}
                    </Text>
                    <Text
                      className="mt-1 font-normal font-now text-xs text-gray-600"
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
          <Text className="font-now font-bold text-black text-xl mt-5 px-5">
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
                    <Text className="font-bold font-now text-lg text-black">
                      {item.title}
                    </Text>
                    <Text
                      className="mt-1 font-normal font-now text-xs text-gray-600"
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
                  <Text className="bg-gray-100 py-1 px-2 text-xs font-now text-primary rounded">
                    {selectedCourse?.tags?.lessons || 0} lessons
                  </Text>
                  <Text className="bg-gray-100 py-1 px-2 text-xs font-now text-primary rounded ml-2">
                    {selectedCourse?.tags?.hours} hours
                  </Text>
                  <Text className="bg-gray-100 py-1 px-2 text-xs font-now text-primary rounded ml-2">
                    Beginner
                  </Text>
                </View>
                <Text className="text-2xl font-now font-bold text-black">
                  {selectedCourse?.title}
                </Text>
                <Text className="text-sm mt-1 font-now font-normal text-gray-500">
                  {selectedCourse?.description}
                </Text>
              </View>
            </BottomSheetScrollView>
            <View className="px-5 pb-5">
              {isEnrolledInCourse() ? (
                <View>
                  <View className="bg-green-50 p-4 my-2">
                    <Text className="font-medium text-clip font-now  text-green-500">
                      You have enrolled in this course
                    </Text>
                  </View>
                  <PrimaryButton
                    title="Go to Course"
                    wrapperClassNames="mt-1"
                    size="md"
                    onPress={startLearning}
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
      {/* </SafeAreaView> */}
    </View>
  );
};

export default CoursesScreen;
