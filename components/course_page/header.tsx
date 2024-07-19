import React, {useEffect} from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {greetings} from '../../utils/greeting';
import {useNavigation} from '@react-navigation/native';
import {useAuth} from '../../content/AuthContext';
import {CircleStackIcon, CogIcon} from 'react-native-heroicons/outline';
import {useAxios} from '../../content/AxiosContext';
import Swiper from 'react-native-swiper';
import CircularProgress from 'react-native-circular-progress-indicator';
import {PrimaryButton} from '../Button';
import useGlobalLoader from '../../state/globalLoader';
import useMixpanel from '../../hooks/useMixpanel';
import Icon from '../../assets/svgs';

const getEnrollmentCourse = async ({authAxios}) => {
  try {
    const req = await authAxios.get('/v1/enrollment/overview');
    return req.data.data;
  } catch (error) {
    throw new Error(error);
  }
};

export const CoursePageHeader = ({
  goToLearning,
  setSelectedCourse,
  openCoursePreview,
}) => {
  const navigation = useNavigation();
  const {authState} = useAuth();
  const {authAxios} = useAxios();
  const [enrollmentCourse, setEnrollmentCourse] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const globalLoader = useGlobalLoader();

  useEffect(() => {
    (async () => {
      setLoading(true);
      globalLoader.set(true);
      try {
        const enrollmentC = await getEnrollmentCourse({
          authAxios: authAxios,
        });
        setEnrollmentCourse(enrollmentC);
        setLoading(false);
        globalLoader.set(false);
      } catch (error) {
        console.log(error);
        setLoading(false);
      }
    })();
  }, []);

  return (
    <SafeAreaView className="bg-primary/10">
      <View className="px-5 py-4 mt-10">
        <View className="flex flex-row items-center justify-between mb-5">
          <View>
            <Text className="font-dmsans font-medium text-gray-700">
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
        <Text className="font-bold font-dmsans text-2xl text-black">
          What are you learning today?
        </Text>
        <Text className="font-dmsans font-normal text-gray-500 text-sm">
          What would you like to learn today? Choose from our wide range of
          courses.
        </Text>
      </View>
      {enrollmentCourse.length > 0 && (
        <View className="px-5">
          <Text className="text-[#2F2037] font-bold mb-2 text-base font-dmsans">
            Ongoing Lessons
          </Text>
          <CourseList
            enrolledCourse={enrollmentCourse}
            goToLearning={goToLearning}
            openCoursePreview={openCoursePreview}
            setSelectedCourse={setSelectedCourse}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const CourseList = ({
  enrolledCourse,
  // setSelectedCourse,
  goToLearning,
  openCoursePreview,
}: {
  enrolledCourse: any;
  setSelectedCourse: any;
  goToLearning: any;
  openCoursePreview: any;
}) => {
  const mixpanel = useMixpanel();

  return (
    <Swiper
      key={enrolledCourse.length}
      bounces={false}
      style={styles.wrapper}
      autoplay={false}
      dot={<View className="bg-[#FEFEFE] w-1 h-1 rounded-full mx-[2px]" />}
      activeDot={<View className="bg-[#664577] w-4 h-1 rounded-full" />}>
      {enrolledCourse.map(enrolled => {
        return (
          <Pressable
            key={enrolled._id}
            className="bg-white rounded-lg p-4 mr-1"
            onPress={() => {
              mixpanel.track('Course Preview', {
                course: enrolled.course.title,
              });
              openCoursePreview({
                _id: enrolled.course._id,
                courseId: enrolled.course._id,
                enrolledId: enrolled._id,
                image: enrolled.course.image,
                title: enrolled.course.title,
                tag: enrolled.course.tags,
                description: enrolled.course.description,
              });
            }}>
            <View className="flex flex-row items-center justify-between">
              <Text className="text-[#2F2037] text-xs font-dmsans">
                {enrolled.course.feedback}
              </Text>
              <View className="bg-[#E7E6E7] p-2 rounded-lg flex flex-row items-center">
                <Icon.Coin fill="#000" />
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
                    {enrolled.course.takenLessons}/
                    {enrolled.course.totalLessons} Lessons |{' '}
                  </Text>
                  <Text className="font-normal">
                    {enrolled.course.currentLesson.title}
                  </Text>
                </Text>
              </View>
            </View>
            <View className="w-full">
              <PrimaryButton
                wrapperClassNames={'mt-2'}
                title="Continue Learning"
                onPress={() => {
                  mixpanel.track('Continue Learning', {
                    course: enrolled.course.title,
                  });
                  goToLearning(enrolled.course._id);
                }}
              />
            </View>
          </Pressable>
        );
      })}
    </Swiper>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    height: 250,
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
