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
import {PrimaryButton} from '../../components/Button';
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

    bottomSheetRef.current?.snapToIndex(0);

    const req = await authAxios?.get(`/v1/course/${course._id}`);
    if (req) {
      setSelectedCourse(prev => ({
        ...req.data.data,
        ...prev,
      }));
    }
  };

  function closeCourse() {
    bottomSheetRef.current?.close();
    setSelectedCourse({});
    setAutoplayVideo(false);
    setHideThumbnail(false);
    setIsPlaying(false);
    playerRef.current?.pause();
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

  // const isEnrolledInCourse = useCallback(
  //   courseId => {
  //     console.log('courseId', courseId);

  //     if (courseId) {
  //       const d = enrolledCourses.find(
  //         enrollment => enrollment?.course === courseId,
  //       );
  //       return d;
  //     }
  //     const d = enrolledCourses.find(
  //       enrollment => enrollment?.course === selectedCourse?._id,
  //     );
  //     return d;
  //   },
  //   [enrolledCourses, selectedCourse],
  // );

  const isEnrolledInCourse = useMemo(() => {
    const d = enrolledCourses.find(
      enrollment => enrollment?.course === selectedCourse?._id,
    );
    return d;
  }, [selectedCourse, enrolledCourses]);

  const getEnrolledCourse = useCallback(
    courseId => {
      const d = enrolledCourses.find(
        enrollment => enrollment?.course === courseId,
      );
      return d;
    },
    [enrolledCourses],
  );

  const startLearning = (courseId = '', complete = false) => {
    let enrolledCourse = isEnrolledInCourse;
    if (courseId) {
      enrolledCourse = getEnrolledCourse(courseId);
    }

    if (courseId && complete) {
      navigation.navigate('Certificate', {
        enrolledCourseId: enrolledCourse?._id,
      });
    } else {
      navigation.navigate('Learn', {
        enrolledCourse,
      });
    }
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
          snapPoints={['75%', '95%']}
          enablePanDownToClose={false}
          style={{
            backgroundColor: '#FAFAFA',
          }}
          // onClose={() => closeCourse()}
          backdropComponent={renderBackdrop}>
          {selectedCourse && (
            <View style={{flex: 1, backgroundColor: '#FAFAFA'}}>
              <BottomSheetScrollView>
                {/* <View className="p-5 relative">
                  {isEnrolledInCourse && (
                    <View className="bg-[#604170] py-2 px-4 rounded-full absolute top-8 right-8 z-10">
                      <Text className=" text-white text-xs">
                        {isEnrolledInCourse?.points} points earned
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
                </View> */}
                {/* <View className="flex flex-row items-center justify-between px-4 pt-6">
                  <Pressable>
                    <Icon.ChevronLeft fill={'#1A2022'} />
                  </Pressable>
                  <Text className="text-[#2F2037] font-dmsans font-bold text-xl">
                    Course Details
                  </Text>
                  <Pressable>
                    <Icon.Bookmark fill={'#744F87'} />
                  </Pressable>
                </View> */}
                <View className="mt-4 px-4">
                  <View style={styles.videoContainer}>
                    <View style={[styles.control]}>
                      {!hideThumbnail && selectedCourse?.image && (
                        <Image
                          source={{
                            uri: selectedCourse?.image,
                          }}
                          resizeMode="cover"
                          style={styles.video}
                          className="absolute"
                        />
                      )}

                      <Pressable
                        style={{
                          opacity: isPlaying ? 0 : 1,
                        }}
                        onPress={() => {
                          playerRef.current?.setVolume(1);
                          setHideThumbnail(true);
                          if (isPlaying) {
                            setIsPlaying(false);
                            playerRef.current?.pause();
                          } else {
                            setIsPlaying(true);
                            playerRef.current?.resume();
                          }
                        }}>
                        <Icon.PlayCircle fill="#744F87" />
                      </Pressable>
                    </View>
                    {selectedCourse?.previewClass && (
                      <Video
                        source={{
                          uri: selectedCourse?.previewClass,
                        }}
                        ref={playerRef}
                        paused={true}
                        style={styles.video}
                        controls={false}
                        resizeMode="cover"
                        // muted={true}
                        onReadyForDisplay={() => {
                          setHideThumbnail(true);
                          if (autoplayVideo) {
                            playerRef.current?.setVolume(0);
                            playerRef.current?.seek(0);
                            playerRef.current?.resume();
                            setIsPlaying(true);
                          }
                          console.log('ready');
                        }}
                      />
                    )}
                  </View>
                </View>
                <View className="px-4 mt-6">
                  <Text className="font-dmsans text-sm text-[#4E4E4E] uppercase">
                    {selectedCourse?.organization?.name}
                  </Text>
                  <View className="flex-row items-center justify-between">
                    <Text className="font-dmsans text-[#744F87] text-2xl font-bold flex-1">
                      {selectedCourse?.title}
                    </Text>
                    <Pressable className="ml-6 flex-shrink-0">
                      <Icon.Share06 fill={'#744F87'} />
                    </Pressable>
                  </View>
                </View>
                <View className="mt-4 px-4">
                  <Tabs
                    initialActive={0}
                    items={[
                      {
                        title: 'Course Details',
                        children: (
                          <View>
                            <Text
                              numberOfLines={3}
                              className="text-base text-[#4E4E4E] font-dmsans font-normal">
                              {selectedCourse?.description}
                            </Text>
                            <ScrollView
                              horizontal
                              className="mt-3"
                              showsHorizontalScrollIndicator={false}
                              contentContainerStyle={{
                                justifyContent: 'flex-start',
                                alignItems: 'center',
                                flexDirection: 'row',
                              }}>
                              <CourseItemChip
                                title="Beginner"
                                icon={<Icon.BeginnerX16 fill="#5C6068" />}
                              />
                              <CourseItemChip
                                title={`${calculateWeeksToCompleteCourse(
                                  selectedCourse?.tags?.hours,
                                )} Weeks`}
                                icon={<Icon.BeginnerX16 fill="#5C6068" />}
                              />
                              <CourseItemChip
                                title={`${selectedCourse?.totalLessons} Lessons`}
                                icon={<Icon.Video fill="#5C6068" />}
                              />
                              <CourseItemChip
                                title="Certificate"
                                icon={<Icon.Certificate fill="#5C6068" />}
                              />
                              <CourseItemChip
                                title={`${selectedCourse?.totalModules} Modules`}
                                icon={<Icon.Video fill="#5C6068" />}
                              />
                            </ScrollView>
                            <View className="my-[20] border-b border-[#E7E6E7]" />
                            <View>
                              <CourseInfoChip
                                title={'Career Opportunities'}
                                text={selectedCourse?.careerOpportunities?.join(
                                  ', ',
                                )}
                                icon={<Icon.SuitCase />}
                              />
                              <CourseInfoChip
                                title={'Skills'}
                                text={selectedCourse?.skills?.join(', ')}
                                icon={<Icon.Skill />}
                              />
                              <CourseInfoChip
                                title={'Average Salary'}
                                text={`$${selectedCourse?.averageSalary}/yr`}
                                icon={<Icon.Money />}
                              />
                            </View>
                          </View>
                        ),
                      },
                      {
                        title: 'Lessons',
                        children: (
                          <View className="">
                            {selectedCourse?.module?.map(module => (
                              <Pressable
                                key={module._id}
                                className="bg-white rounded-xl mb-4"
                                onPress={() => {
                                  if (openedLesson === module._id) {
                                    setOpenedLesson('');
                                  } else {
                                    setOpenedLesson(module._id);
                                  }
                                }}>
                                <View className="px-3 py-4 flex-row items-center justify-between">
                                  <Text
                                    numberOfLines={1}
                                    className="text-base font-dmsans text-[#744F87] font-bold flex-1">
                                    {module.title}
                                  </Text>
                                  <View className=" flex-shrink-0">
                                    {module._id === openedLesson ? (
                                      <Icon.Minus />
                                    ) : (
                                      <Icon.Plus />
                                    )}
                                  </View>
                                </View>
                                <Animated.View
                                  className="px-6 pb-4"
                                  style={{
                                    display:
                                      openedLesson === module._id
                                        ? 'flex'
                                        : 'none',
                                  }}>
                                  {module?.classes?.map(lesson => (
                                    <View
                                      key={lesson.title}
                                      className="px-5 py-3 mb-3 border-b border-[#ECE4EF]">
                                      <Text
                                        numberOfLines={1}
                                        className="text-[#989898] font-dmsans">
                                        {lesson.title}
                                      </Text>
                                    </View>
                                  ))}
                                </Animated.View>
                              </Pressable>
                            ))}
                          </View>
                        ),
                      },
                    ]}
                  />
                </View>
              </BottomSheetScrollView>
              {/* <View className="px-5 pb-7">
                {isEnrolledInCourse ? (
                  <View>
                    <View className="bg-green-50 p-4 my-2">
                      <Text className="font-medium text-clip font-dmsans text-green-500 text-sm">
                        You have enrolled in this course
                      </Text>
                    </View>
                    <PrimaryButton
                      title="Go to Course"
                      size="md"
                      onPress={() => startLearning('')}
                    />
                  </View>
                ) : (
                  <PrimaryButton
                    title="Enroll in Course"
                    size="md"
                    onPress={() => enrollCourse()}
                    loading={enrollingInCourse}
                  />
                )}
              </View> */}
              <View className="flex-row w-full bg-white px-4 py-4 pb-8 rounded-tr-2xl rounded-tl-2xl shadow-xl">
                <View className="flex-1">
                  {isEnrolledInCourse ? (
                    <></>
                  ) : (
                    <>
                      <Text className="font-dmsans text-base font-normal text-black">
                        Price
                      </Text>
                      <Text className="font-dmsans text-base text-[#744F87] font-bold">
                        N{selectedCourse?.price}/month
                      </Text>
                    </>
                  )}
                </View>
                <View className="flex-1">
                  {isEnrolledInCourse ? (
                    <>
                      <PrimaryButton
                        title="Continue Learning"
                        onPress={() => {
                          startLearning();
                        }}
                      />
                    </>
                  ) : (
                    <>
                      <PrimaryButton
                        title="Enrol Now"
                        onPress={() => {
                          enrollCourse();
                        }}
                      />
                    </>
                  )}
                </View>
              </View>
            </View>
          )}
        </BottomSheet>
      </View>
    </>
  );
};

export default CoursesScreen;

const styles = StyleSheet.create({
  video: {
    width: '100%',
    height: 224,
  },
  videoContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  control: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

const CourseItemChip = ({title, icon}) => {
  return (
    <View className="bg-[#F5F5F5] flex flex-row items-center py-[6] px-2 rounded-[4px] gap-x-1 mr-2">
      <View>{icon}</View>
      <Text className="text-[#5C6068] font-dmsans text-sm">{title}</Text>
    </View>
  );
};

const CourseInfoChip = ({title, text, icon}) => {
  return (
    <View className="flex-row items-center justify-start mb-3">
      <View className="mr-3">{icon}</View>
      <View>
        <Text className="text-sm font-bold font-dmsans text-[#744F87]">
          {title}
        </Text>
        <Text className="text-sm font-normal font-dmsans text-[#4E4E4E]">
          {text}
        </Text>
      </View>
    </View>
  );
};
