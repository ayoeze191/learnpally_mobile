import React, {useCallback, useState} from 'react';
import {Image, Pressable, Text, View, StyleSheet, Linking} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import Icon from '../../assets/svgs';
import Video from 'react-native-video';
import Tabs from '../../components/Tab/Tabs';
import Animated from 'react-native-reanimated';
import useGlobalLoader from '../../state/globalLoader';
import {useAxios} from '../../content/AxiosContext';
import Toast from 'react-native-toast-message';
import {useNavigation} from '@react-navigation/native';
import {PrimaryButton} from '../../components/Button';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Share from 'react-native-share';
import {SpeakerXMarkIcon, SpeakerWaveIcon} from 'react-native-heroicons/solid';
import useMixpanel from '../../hooks/useMixpanel';
import {numberWithCommas} from '../../utils/helpers';
import useProfileStore from '../../state/profileStore';
import useGetHelpModalStore from '../../state/getHelpStore';

const CourseDetails = ({route}) => {
  const selectedCourse = route.params.course;
  const enrolledCourse = route.params.enrolled;
  const autoplayVideo = route.params.autoplayVideo || false;
  const profileStore = useProfileStore();

  const {authAxios} = useAxios();
  const navigation = useNavigation();

  const [enrollingInCourse, setEnrollingInCourse] = useState(false);
  const globalLoader = useGlobalLoader();
  const {top, bottom} = useSafeAreaInsets();
  const [openedLesson, setOpenedLesson] = useState('');
  const playerRef = React.useRef(null);
  const [hideThumbnail, setHideThumbnail] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [numberOfLines, setNumberOfLines] = useState(3);
  const [volume, setVolume] = useState(0);
  const mixpanel = useMixpanel();

  const enrollCourse = async () => {
    mixpanel.track('Init Course Enroll', {
      course: selectedCourse.title,
    });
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
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response.data.data.message || 'An error occurred',
      });
      setEnrollingInCourse(false);
      globalLoader.set(false);
    }
    setEnrollingInCourse(false);
  };

  const startLearning = () => {
    mixpanel.track('Started Learning', {
      course: selectedCourse.title,
    });
    navigation.navigate('Learn', {
      enrolledCourse,
    });
  };

  const shareCourse = () => {
    mixpanel.track('Shared Course', {
      course: selectedCourse.title,
    });

    const shareOptions = {
      title: 'Learning on Learnpally',
      message: `
      I'm starting my tech career journey on Learnpally.
Want to join me? (https://www.learnpally.com).
Use my referral code: ${profileStore.referralCode}
Let's learn together!
      `,
      url: 'https://www.learnpally.com/',
    };
    Share.open(shareOptions)
      .then(res => {
        console.log(res);
      })
      .catch(err => {
        console.log(err);
      });
  };

  const isComingSoon = selectedCourse.status === 'COMING_SOON';

  function closeCourse() {
    setVolume(0);
    setHideThumbnail(false);
    setIsPlaying(false);
    playerRef.current?.pause();
  }

  const helpModelStore = useGetHelpModalStore();

  // useFocusEffect(useCallback(() => closeCourse, []));

  return (
    <View style={{flex: 1, backgroundColor: '#FAFAFA', paddingTop: top}}>
      <ScrollView
        contentContainerStyle={{
          paddingBottom: bottom + 100,
        }}>
        <View className="flex flex-row items-center justify-between px-4 pt-6">
          <Pressable
            onPress={() => {
              navigation.goBack();
            }}>
            <Icon.ChevronLeft fill={'#1A2022'} />
          </Pressable>
          <Text className="text-[#2F2037] font-dmsans font-bold text-xl">
            Course Details
          </Text>
          <Pressable
            hitSlop={20}
            onPress={() => {
              helpModelStore.toggle();
            }}>
            <Icon.GetHelp />
          </Pressable>
        </View>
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

              {isPlaying && (
                <Pressable
                  hitSlop={20}
                  style={styles.muteControl}
                  onPress={() => {
                    mixpanel.track('Toggle Muted Video', {
                      course: selectedCourse.title,
                    });
                    if (volume === 0) {
                      playerRef.current?.setVolume(1);
                      setVolume(1);
                    } else {
                      playerRef.current?.setVolume(0);
                      setVolume(0);
                    }
                  }}>
                  {volume === 0 ? (
                    <SpeakerXMarkIcon fill="#fff" />
                  ) : (
                    <SpeakerWaveIcon fill="#fff" />
                  )}
                </Pressable>
              )}

              {!isComingSoon && (
                <Pressable
                  hitSlop={40}
                  style={{
                    opacity: isPlaying ? 0 : 1,
                  }}
                  onPress={() => {
                    mixpanel.track('Play Video', {
                      course: selectedCourse.title,
                    });
                    setVolume(1);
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
              )}
            </View>
            {selectedCourse?.previewClass && (
              <Video
                source={{
                  uri: selectedCourse?.previewClass,
                }}
                ref={playerRef}
                ignoreSilentSwitch="ignore"
                paused={true}
                style={styles.video}
                controls={false}
                resizeMode="cover"
                onReadyForDisplay={() => {
                  setHideThumbnail(true);
                  if (autoplayVideo && !isComingSoon) {
                    setVolume(0);
                    setIsPlaying(true);
                    playerRef.current?.setVolume(0);
                    playerRef.current?.seek(0);
                    playerRef.current?.resume();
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
            <Pressable className="ml-6 flex-shrink-0" onPress={shareCourse}>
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
                    <View>
                      <Text
                        numberOfLines={numberOfLines}
                        className="text-base text-[#4E4E4E] font-dmsans font-normal">
                        {selectedCourse?.description}
                      </Text>
                      <Pressable
                        hitSlop={20}
                        onPress={() => {
                          mixpanel.track('Toggle Read More', {
                            course: selectedCourse.title,
                          });
                          numberOfLines === 3
                            ? setNumberOfLines(100)
                            : setNumberOfLines(3);
                        }}>
                        <Text>
                          {numberOfLines === 3 ? 'read more' : 'read less'}
                        </Text>
                      </Pressable>
                    </View>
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
                        title={`${selectedCourse?.weeksToComplete || 12} Weeks`}
                        icon={<Icon.BeginnerX16 fill="#5C6068" />}
                      />
                      <CourseItemChip
                        title={`${selectedCourse?.totalLessons || 25} Lessons`}
                        icon={<Icon.Video fill="#5C6068" />}
                      />
                      <CourseItemChip
                        title="Certificate"
                        icon={<Icon.Certificate fill="#5C6068" />}
                      />
                      <CourseItemChip
                        title={`${selectedCourse?.totalModules || 15} Modules`}
                        icon={<Icon.Video fill="#5C6068" />}
                      />
                    </ScrollView>
                    <View className="my-[20] border-b border-[#E7E6E7]" />
                    <View>
                      <CourseInfoChip
                        title={'Career Opportunities'}
                        text={selectedCourse?.careerOpportunities?.join(', ')}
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
                          mixpanel.track('Opened Module', {
                            module: module.title,
                            course: selectedCourse.title,
                          });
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
                              openedLesson === module._id ? 'flex' : 'none',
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
      </ScrollView>
      <View className="absolute bottom-0 flex-row w-full bg-white px-4 py-4 pb-12 rounded-tr-2xl rounded-tl-2xl shadow-2xl">
        {!enrolledCourse && (
          <View className="flex-1">
            {enrolledCourse ? (
              <></>
            ) : (
              <>
                <Text className="font-dmsans text-xs font-normal text-black">
                  Price{' '}
                  {selectedCourse?.paymentMethod === 'ONE_TIME'
                    ? ''
                    : '(Instalment available)'}
                </Text>
                <Text className="font-dmsans text-base text-[#744F87] font-bold">
                  {selectedCourse?.price === 0
                    ? 'FREE'
                    : `₦${numberWithCommas(selectedCourse?.price)}`}
                </Text>
              </>
            )}
          </View>
        )}
        <View className="flex-1">
          {enrolledCourse ? (
            <>
              <PrimaryButton
                title={
                  enrolledCourse.isCourseCompleted
                    ? 'Take Again'
                    : 'Continue Learning'
                }
                onPress={() => {
                  startLearning();
                }}
              />
            </>
          ) : (
            <View
              style={{
                opacity: isComingSoon ? 0.4 : 1,
              }}>
              <PrimaryButton
                title="Enroll Now"
                loading={enrollingInCourse}
                onPress={() => {
                  if (isComingSoon) {
                    return;
                  }
                  enrollCourse();
                }}
              />
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default CourseDetails;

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
  muteControl: {
    position: 'absolute',
    right: 10,
    top: 10,
    zIndex: 2,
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
