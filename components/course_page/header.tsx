import React, {useEffect} from 'react';
import {Image, Linking, Pressable, StyleSheet, Text, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useAuth} from '../../content/AuthContext';
import {useAxios} from '../../content/AxiosContext';
import Swiper from 'react-native-swiper';
import CircularProgress from 'react-native-circular-progress-indicator';
import {PrimaryButton} from '../Button';
import useGlobalLoader from '../../state/globalLoader';
import useMixpanel from '../../hooks/useMixpanel';
import Icon from '../../assets/svgs';
// import {LearnpallyGradientText} from '../../assets/svgs/learnpally_gradient_text';
// import NewGradientText from '../../assets/svgs/learnpally-gradient-text.svg';
import {Megaphone} from '../../assets/svgs/megaphone_img';
import useCourseStore from '../../state/courseStore';
import Markdown from 'react-native-markdown-display';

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
  const mixpanel = useMixpanel();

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
    <View className="bg-[#FAFAFA]">
      <View className="py-2 px-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <View>
              <Image
                source={require('../../assets/images/learnpally.png')}
                resizeMode="contain"
                className="w-8 h-8"
              />
            </View>

            <View className="mt-4">
              <Image
                source={require('../../assets/images/learnpally_gradient.png')}
                resizeMode="contain"
                className="w-40 h-8"
              />
              {/* <LearnpallyGradientText /> */}
            </View>

            <View className="mt-2 flex-1">
              <Text className="font-dmsans font-normal text-[#4E4E4E] text-2xl">
                Welcome, {authState.user?.firstName}
              </Text>
              <Text className="font-dmsans font-normal text-[#989898] text-base mt-2">
                What would you like to learn today? Choose from our wide range
                of courses.
              </Text>
            </View>
          </View>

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
                      className="w-[50] h-[50] p-[5] rounded-full"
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
        <>
          <View className="bg-[#FFF] h-[2] w-full" />
          <Pressable
            className="px-4 py-4"
            onPress={() => {
              if (
                config?.homepage_banner_link &&
                config?.homepage_banner_link !== ''
              ) {
                mixpanel.track('Homepage Banner With Link Clicked', {
                  link: config?.homepage_banner_link,
                });
                Linking.openURL(config?.homepage_banner_link);
              } else {
                return;
              }
            }}>
            <View className="bg-[#ECE4EF] pt-5 pl-5 pb-5 pr-[100] border-4 border-white rounded-lg relative">
              <Text className="text-[#4E4E4E] font-bold text-sm font-dmsans">
                {config?.homepage_banner_title}
              </Text>
              <View>
                <Markdown
                  style={{
                    body: {
                      color: '#4E4E4E',
                      fontSize: 12,
                      fontFamily: 'DM Sans',
                      lineHeight: 21,
                    },
                  }}>
                  {config?.homepage_banner_description}
                </Markdown>
              </View>
              {/* <Text className="text-[#4E4E4E] font-normal leading-[21] text-sm font-dmsans"> */}
              {/* </Text> */}
              <Pressable
                className="absolute right-4 top-4"
                onPress={() => {
                  setIsBannerOpen(false);
                }}>
                <Icon.CloseX24 fill="#e05744" />
              </Pressable>
              <View className="absolute z-[1] right-[8] bottom-[-15]">
                <Megaphone />
              </View>
            </View>
          </Pressable>
        </>
      )}
      <View className="bg-[#FFF] h-[2] w-full" />
      {enrollmentCourse.length > 0 && (
        <View className="mt-4">
          <Text className="text-[#2F2037] font-normal mb-2 text-lg font-dmsans px-4">
            In Progress
          </Text>
          <CourseList
            enrolledCourse={enrollmentCourse}
            goToLearning={startLearning}
            openCoursePreview={openCoursePreview}
          />
        </View>
      )}
      <View className="mb-4" />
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
            className="bg-white rounded-lg p-4 mx-4 shadow-md"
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
