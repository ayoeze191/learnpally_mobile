import React, {useEffect, useState} from 'react';
import {Pressable, Text, View, Linking, Platform} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import Icon from '../../assets/svgs';
import Tabs from '../../components/Tab/Tabs';
import Animated from 'react-native-reanimated';
import useGlobalLoader from '../../state/globalLoader';
import {useAxios} from '../../content/AxiosContext';
import {useNavigation} from '@react-navigation/native';
import {PrimaryButton} from '../../components/Button';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Share from 'react-native-share';
import {PlayCircleIcon, LockClosedIcon} from 'react-native-heroicons/solid';
import useMixpanel from '../../hooks/useMixpanel';
import {numberWithCommas} from '../../utils/helpers';
import useProfileStore from '../../state/profileStore';
import useGetHelpModalStore from '../../state/getHelpStore';
import {
  VideoSection,
  VideoSectionEnrolled,
} from '../../components/course-details/VideoSection';
import Toast from 'react-native-toast-message';

const CourseDetails = ({route}) => {
  const selectedCourse = route.params.course;
  const defaultEnrolledCourse = route.params.enrolled;
  const autoplayVideo = route.params.autoplayVideo || false;
  const profileStore = useProfileStore();

  const {authAxios} = useAxios();
  const navigation = useNavigation();

  const scrollRef = React.useRef(null);
  const [enrollingInCourse, setEnrollingInCourse] = useState(false);
  const globalLoader = useGlobalLoader();
  const {top, bottom} = useSafeAreaInsets();
  const [openedLesson, setOpenedLesson] = useState('');
  const playerRef = React.useRef(null);
  const [hideThumbnail, setHideThumbnail] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [numberOfLines, setNumberOfLines] = useState(3);
  const [openedModulePosition, setOpenedModulePosition] = useState(0);
  const [volume, setVolume] = useState(0);
  const mixpanel = useMixpanel();

  const [activeClass, setActiveClass] = useState(null);
  const [activeModule, setActiveModule] = useState(null);
  const [enrolledCourse, setEnrolledCourse] = useState(null);
  const enrollCourse = async () => {
    mixpanel.track('init_course_enroll', {
      course_id: selectedCourse._id,
      course_title: selectedCourse.title,
      platform: Platform.OS,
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

  const shareCourse = () => {
    mixpanel.track('share_course', {
      course_id: selectedCourse._id,
      course_title: selectedCourse.title,
      platform: Platform.OS,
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

  useEffect(() => {
    if (defaultEnrolledCourse) {
      setEnrolledCourse(defaultEnrolledCourse);
    } else {
      setEnrolledCourse(null);
    }
  }, [defaultEnrolledCourse]);

  useEffect(() => {
    if (enrolledCourse) {
      if (enrolledCourse.presentModuleNumber !== -1) {
        const activeMod =
          enrolledCourse?.module[enrolledCourse.presentModuleNumber];

        setActiveModule(activeMod);
        setOpenedLesson(activeMod._id);

        if (activeMod) {
          const classes = activeMod.classes;
          const presentClass = classes.find(c => c.status === 'PRESENT');
          setActiveClass(presentClass);
        }
      } else {
        const activeMod = enrolledCourse.module[0];
        setActiveModule(activeMod);

        if (activeMod) {
          setActiveClass(activeMod.classes[0]);
        }
      }
    }
  }, [enrolledCourse]);

  const updateEnrolledCourse = async () => {
    const response = await authAxios?.get(
      `/v1/enrollment/${defaultEnrolledCourse.enrolledCourse._id}`,
    );

    const res = response?.data?.data;

    console.log(res);
    setEnrolledCourse(res);
  };

  const goToNextClass = () => {
    const aM = activeModule;
    const aC = activeClass;

    const classesInModule = aM.classes;
    const classIndex = classesInModule.findIndex(c => c._id === aC._id);

    if (classIndex === classesInModule.length - 1) {
      const moduleIndex = enrolledCourse.module.findIndex(
        m => m._id === aM._id,
      );

      if (moduleIndex === enrolledCourse.module.length - 1) {
        return;
      }

      const nextModule = enrolledCourse.module[moduleIndex + 1];
      setActiveModule(nextModule);
      setActiveClass(nextModule.classes[0]);
      setOpenedLesson(nextModule._id);
      return;
    }

    const nextClass = classesInModule[classIndex + 1];
    setActiveClass(nextClass);
  };

  useEffect(() => {
    if (openedModulePosition && openedModulePosition !== 0) {
      scrollRef.current?.scrollTo({
        y: openedModulePosition,
        animated: true,
      });
    }
  }, [openedModulePosition]);

  const isComingSoon = selectedCourse.status === 'COMING_SOON';
  const helpModelStore = useGetHelpModalStore();

  const changeClass = (classInfo, moduleInfo) => {
    if (classInfo._id === activeClass?._id) {
      return;
    }

    if (classInfo.status === 'NON_WATCHED') {
      Toast.show({
        type: 'info',
        text1: 'You have not unlocked this class',
        text2: 'Please complete the previous class to unlock this',
      });
      return;
    }

    if (activeModule?._id !== moduleInfo._id) {
      setActiveModule(moduleInfo);
      setOpenedLesson(moduleInfo._id);
    }

    setActiveClass(classInfo);
  };

  return (
    <View style={{flex: 1, backgroundColor: '#FAFAFA', paddingTop: top}}>
      <Header navigation={navigation} helpModelStore={helpModelStore} />
      <View className="my-4 px-4">
        {enrolledCourse ? (
          <VideoSectionEnrolled
            key={activeClass?._id}
            enrolledCourse={enrolledCourse}
            activeClass={activeClass}
            activeModule={activeModule}
            mixpanel={mixpanel}
            navigation={navigation}
            goToNextClass={goToNextClass}
            updateEnrolledCourse={updateEnrolledCourse}
          />
        ) : (
          <VideoSection
            selectedCourse={selectedCourse}
            autoplayVideo={autoplayVideo}
            isComingSoon={isComingSoon}
            playerRef={playerRef}
            hideThumbnail={hideThumbnail}
            setHideThumbnail={setHideThumbnail}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            volume={volume}
            setVolume={setVolume}
            mixpanel={mixpanel}
          />
        )}
      </View>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          paddingBottom: enrolledCourse ? bottom + 200 : bottom + 150,
        }}>
        {!enrolledCourse ? (
          <View className="px-4 mt-6">
            <CourseHeader
              selectedCourse={selectedCourse}
              shareCourse={shareCourse}
            />
          </View>
        ) : (
          <View className="px-4 mb-4">
            <View className="flex-row justify-between items-center my-2">
              <Text className="font-dmsans">
                {enrolledCourse?.course?.title}
              </Text>
              <View className="bg-[#ece4ef] px-2 py-1 rounded-[4px] flex-row items-center">
                <Icon.Coin fill="#744f87" />
                <Text className="ml-2 font-dmsans text-sm text-[#2f2037]">
                  {enrolledCourse?.enrolledCourse?.points} points
                </Text>
              </View>
            </View>
            <View className="flex-row justify-between items-center mt-2">
              {activeModule && (
                <Text className="font-dmsans text-[#744F87] text-xl font-bold flex-1">
                  {activeModule?.title}:{activeClass?.title}
                </Text>
              )}
            </View>
          </View>
        )}
        <View className="mt-4 px-4">
          <Tabs
            initialActive={enrolledCourse ? 1 : 0}
            items={[
              {
                title: 'Course Details',
                children: (
                  <CourseDetailsTab
                    selectedCourse={selectedCourse}
                    numberOfLines={numberOfLines}
                    setNumberOfLines={setNumberOfLines}
                    mixpanel={mixpanel}
                  />
                ),
              },
              {
                title: 'Lessons',
                children: enrolledCourse ? (
                  <LessonsTab
                    enrolledCourse={enrolledCourse}
                    selectedCourse={selectedCourse}
                    openedLesson={openedLesson}
                    setOpenedLesson={setOpenedLesson}
                    mixpanel={mixpanel}
                    activeClass={activeClass}
                    activeModule={activeModule}
                    changeClass={changeClass}
                    setOpenedModulePosition={setOpenedModulePosition}
                  />
                ) : (
                  <LessonsTabNotEnrolled
                    selectedCourse={selectedCourse}
                    openedLesson={openedLesson}
                    setOpenedLesson={setOpenedLesson}
                    mixpanel={mixpanel}
                  />
                ),
              },
            ]}
          />
        </View>
      </ScrollView>
      {!enrolledCourse && (
        <EnrollSection
          selectedCourse={selectedCourse}
          enrollingInCourse={enrollingInCourse}
          enrollCourse={enrollCourse}
          isComingSoon={isComingSoon}
        />
      )}
    </View>
  );
};

const Header = ({navigation, helpModelStore}) => (
  <View className="flex flex-row items-center justify-between px-4 pt-6">
    <Pressable onPress={() => navigation.goBack()}>
      <Icon.ChevronLeft fill={'#1A2022'} />
    </Pressable>
    <Text className="text-[#2F2037] font-dmsans font-bold text-xl">
      Course Details
    </Text>
    <Pressable hitSlop={20} onPress={() => helpModelStore.toggle()}>
      <Icon.GetHelp />
    </Pressable>
  </View>
);

const CourseHeader = ({selectedCourse, shareCourse}) => (
  <>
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
  </>
);

const CourseDetailsTab = ({
  selectedCourse,
  numberOfLines,
  setNumberOfLines,
  mixpanel,
}) => (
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
          mixpanel.track('toggle_read_more', {
            course_id: selectedCourse._id,
            course_title: selectedCourse.title,
            platform: Platform.OS,
          });
          numberOfLines === 3 ? setNumberOfLines(100) : setNumberOfLines(3);
        }}>
        <Text>{numberOfLines === 3 ? 'read more' : 'read less'}</Text>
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
);

const LessonsTab = ({
  enrolledCourse,
  selectedCourse,
  openedLesson,
  setOpenedLesson,
  mixpanel,
  activeClass,
  activeModule,
  changeClass,
  setOpenedModulePosition,
}) => {
  return (
    <View className="">
      {enrolledCourse?.module?.map(module => (
        <Pressable
          key={module._id}
          className="bg-white rounded-xl mb-4"
          onPress={() => {
            mixpanel.track('opened_module', {
              enrolled: true,
              module: module.title,
              module_id: module._id,
              course_id: selectedCourse._id,
              course_title: selectedCourse.title,
              platform: Platform.OS,
            });
            if (openedLesson === module._id) {
              setOpenedLesson('');
            } else {
              setOpenedLesson(module._id);
            }
          }}
          onLayout={e => {
            if (module._id === openedLesson) {
              setOpenedModulePosition(e.nativeEvent.layout.y);
              console.log(e.nativeEvent.layout);
            }
          }}>
          <View className="px-3 py-4 flex-row items-center justify-between">
            <Text
              numberOfLines={1}
              className="text-base font-dmsans text-[#744F87] font-bold flex-1">
              {module.title}
            </Text>
            <View className=" flex-shrink-0">
              {module._id === openedLesson ? <Icon.Minus /> : <Icon.Plus />}
            </View>
          </View>
          <Animated.View
            className="px-6 pb-4"
            style={{display: openedLesson === module._id ? 'flex' : 'none'}}>
            {module?.classes?.map(lesson => (
              <Pressable
                onPress={() => {
                  changeClass(lesson, module);
                }}
                key={lesson.title}
                className="py-3 mb-3 border-b border-[#ECE4EF] flex-row items-center justify-start gap-x-2
                ">
                {lesson.status === 'NON_WATCHED' ? (
                  <LockClosedIcon className="w-6 h-6" color={'#989898'} />
                ) : (
                  <PlayCircleIcon
                    className="w-6 h-6"
                    color={
                      activeClass?._id === lesson._id ? '#744F87' : '#989898'
                    }
                  />
                )}

                <Text numberOfLines={1} className="text-[#989898] font-dmsans">
                  {lesson.title}
                </Text>
              </Pressable>
            ))}
          </Animated.View>
        </Pressable>
      ))}
    </View>
  );
};

const LessonsTabNotEnrolled = ({
  selectedCourse,
  openedLesson,
  setOpenedLesson,
  mixpanel,
}) => {
  return (
    <View>
      {selectedCourse?.module?.map(module => (
        <Pressable
          key={module._id}
          className="bg-white rounded-xl mb-4"
          onPress={() => {
            mixpanel.track('opened_module', {
              enrolled: false,
              module: module.title,
              module_id: module._id,
              course_id: selectedCourse._id,
              course_title: selectedCourse.title,
              platform: Platform.OS,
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
              {module._id === openedLesson ? <Icon.Minus /> : <Icon.Plus />}
            </View>
          </View>
          <Animated.View
            className="px-6 pb-4"
            style={{display: openedLesson === module._id ? 'flex' : 'none'}}>
            {module?.classes?.map(lesson => (
              <View
                key={lesson.title}
                className="py-3 mb-3 border-b border-[#ECE4EF] flex-row items-center justify-start gap-x-2
                ">
                {lesson.status === 'NON_WATCHED' ? (
                  <LockClosedIcon className="w-6 h-6" color={'#989898'} />
                ) : (
                  <PlayCircleIcon className="w-6 h-6" color={'#989898'} />
                )}

                <Text numberOfLines={1} className="text-[#989898] font-dmsans">
                  {lesson.title}
                </Text>
              </View>
            ))}
          </Animated.View>
        </Pressable>
      ))}
    </View>
  );
};
const EnrollSection = ({
  selectedCourse,
  enrollingInCourse,
  enrollCourse,
  isComingSoon,
}) => (
  <View className="absolute bottom-0 flex-row w-full bg-white px-4 py-4 pb-12 rounded-tr-2xl rounded-tl-2xl shadow-2xl">
    <View className="flex-1">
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
    </View>
    <View className="flex-1">
      <View style={{opacity: isComingSoon ? 0.4 : 1}}>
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
    </View>
  </View>
);

const CourseItemChip = ({title, icon}) => (
  <View className="bg-[#F5F5F5] flex flex-row items-center py-[6] px-2 rounded-[4px] gap-x-1 mr-2">
    <View>{icon}</View>
    <Text className="text-[#5C6068] font-dmsans text-sm">{title}</Text>
  </View>
);

const CourseInfoChip = ({title, text, icon}) => (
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

export default CourseDetails;
