import React, {useEffect} from 'react';
import {Image, Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useAuth} from '../../content/AuthContext';
import {useAxios} from '../../content/AxiosContext';
import Swiper from 'react-native-swiper';
import CircularProgress from 'react-native-circular-progress-indicator';
import {PrimaryButton} from '../Button';
import useGlobalLoader from '../../state/globalLoader';
import useMixpanel from '../../hooks/useMixpanel';
import Icon from '../../assets/svgs';
import useCourseStore from '../../state/courseStore';
import GeneralBanner from '../banners/General';

const getEnrollmentCourse = async ({authAxios}) => {
  try {
    const req = await authAxios.get('/v1/enrollment/overview');
    return req.data.data;
  } catch (error) {
    throw new Error(error);
  }
};

const getMessage = async ({authAxios}) => {
  try {
    const req = await authAxios.post(
      '/v1/config?key=homepage_banner_title&key=homepage_banner_description&key=homepage_banner_link',
    );
    return req.data.data;
  } catch (error) {
    throw new Error(error);
  }
};

export const CoursePageHeader = ({getEnrolledCourse, openCoursePreview}) => {
  const navigation = useNavigation();
  const {authState} = useAuth();
  const {authAxios} = useAxios();
  const [enrollmentCourse, setEnrollmentCourse] = React.useState([]);
  const [config, setConfig] = React.useState({});
  const globalLoader = useGlobalLoader();
  const [isBannerOpen, setIsBannerOpen] = React.useState(false);
  const courseStore = useCourseStore();

  useEffect(() => {
    (async () => {
      globalLoader.set(true);
      try {
        const enrollmentC = await getEnrollmentCourse({
          authAxios: authAxios,
        });
        const configReq = await getMessage({
          authAxios: authAxios,
        });
        setConfig(configReq);
        setIsBannerOpen(true);
        setEnrollmentCourse(
          enrollmentC.filter(c => c?.course.percentage !== 100),
        );
        courseStore.setCourseOverview(enrollmentC);
        globalLoader.set(false);
      } catch (error) {
        console.log(error);
      }
    })();
  }, []);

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

  return (
    <View className="bg-[#FAFAFA] flex-1">
      <View className="flex py-2 px-4 flex-row items-end justify-between flex-1 border-b-[#51545C] border-b-[0.2px]">
        <View className="flex-1">
          <View>
            <Image
              source={require('../../assets/images/learnpally.png')}
              resizeMode="contain"
              className="w-8 h-8"
            />
          </View>

          <View className="mt-[14px]">
            <Image
              source={require('../../assets/images/learnpally_gradient.png')}
              resizeMode="contain"
              className="w-[100px] h-[26px]"
            />
            {/* <LearnpallyGradientText /> */}
          </View>

          <View className="mt-2 flex-1">
            <Text className="font-dmsans font-normal text-[#4E4E4E] text-2xl leading-[28.8px]">
              Welcome, {authState.user?.firstName}
            </Text>
            <Text className="font-dmsans font-normal text-[#989898] text-base mt-1 leading-[24px]">
              What would you like to learn today? Choose from our wide range of
              courses.
            </Text>
          </View>
        </View>
        <View>
          <View className="flex-shrink-0">
            <Pressable
              className="p-2"
              onPress={() => {
                navigation.navigate('Profile_2');
              }}>
              <View className="relative flex items-center justify-center">
                <Icon.ProfilePictureCircle />
                {authState.user?.profileImage ? (
                  <View className="absolute">
                    <Image
                      source={{uri: authState.user?.profileImage}}
                      resizeMode="cover"
                      className="w-[50] h-[50] rounded-full"
                    />
                  </View>
                ) : (
                  <View className="absolute w-[50] h-[50] p-[5] rounded-full bg-[#744F87] flex items-center justify-center">
                    {authState.user?.firstName && (
                      <Text className="text-white text-lg font-bold">
                        {authState.user?.firstName.charAt(0)}
                        {authState.user?.lastName.charAt(0)}
                      </Text>
                    )}
                  </View>
                )}
              </View>
            </Pressable>
          </View>
        </View>
      </View>
      {config?.homepage_banner_title && isBannerOpen && (
        <View className="mt-8">
          {/* <SalesBanner config={config} setIsBannerOpen={setIsBannerOpen} /> */}
          <GeneralBanner config={config} setIsBannerOpen={setIsBannerOpen} />
          <View className="bg-[#FFF] h-[2px] mt-4 w-full" />
        </View>
      )}
      {enrollmentCourse.length > 0 && (
        <View className="mt-8">
          <Text className="text-[#2F2037] font-normal mb-4 text-lg font-dmsans px-4">
            In Progress
          </Text>
          <CourseList
            enrolledCourse={enrollmentCourse}
            goToLearning={openCoursePreview}
            openCoursePreview={openCoursePreview}
          />
        </View>
      )}
    </View>
  );
};

const CourseList = ({
  enrolledCourse,
  goToLearning,
  openCoursePreview,
}: {
  enrolledCourse: any;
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
      dot={<View className="bg-[#D0D1DA] w-1 h-1 rounded-full mx-[2px]" />}
      activeDot={<View className="bg-[#664577] w-4 h-1 rounded-full" />}>
      {enrolledCourse.map(enrolled => {
        return (
          <Pressable
            key={enrolled._id}
            className="bg-white rounded-lg p-4 mx-4 shadow-sm"
            onPress={() => {
              mixpanel.track('continue_learning', {
                course_id: enrolled.course._id,
                course_title: enrolled.course.title,
                course_organization: enrolled.course.organization?.name,
                platform: Platform.OS,
                percentage: enrolled.course.percentage,
              });
              openCoursePreview({
                _id: enrolled.course._id,
                courseId: enrolled.course._id,
                enrolledId: enrolled._id,
                image: enrolled.course.image,
                title: enrolled.course.title,
                tag: enrolled.course.tags,
                description: enrolled.course.description,
                ...enrolled.course,
              });
            }}>
            <View className="flex flex-row items-center justify-between">
              <Text className="text-[#2F2037] text-xs font-dmsans">
                {enrolled.course.feedback}
              </Text>
              <View className="bg-[#E7E6E7] p-2 rounded-lg flex flex-row items-center">
                <Icon.Coin fill="#4E4E4E" />
                <Text className="text-[#8D8F9F] text-xs  pl-1 font-dmsans">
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
                  mixpanel.track('continue_learning', {
                    course_id: enrolled.course._id,
                    course_title: enrolled.course.title,
                    course_organization: enrolled.course.organization?.name,
                    platform: Platform.OS,
                    percentage: enrolled.course.percentage,
                  });
                  goToLearning({
                    _id: enrolled.course._id,
                    courseId: enrolled.course._id,
                    enrolledId: enrolled._id,
                    image: enrolled.course.image,
                    title: enrolled.course.title,
                    tag: enrolled.course.tags,
                    description: enrolled.course.description,
                    ...enrolled.course,
                  });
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
    height: 232,
    // paddingLeft: 16,
    // marginRight: 16,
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
