import {
  Pressable,
  Animated,
  SafeAreaView,
  Text,
  View,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import React, {useCallback, useEffect} from 'react';
import {
  ChevronDownIcon,
  PlayIcon,
  LockClosedIcon,
  VideoCameraIcon,
  CheckBadgeIcon,
  BookmarkIcon,
  ArrowPathIcon,
} from 'react-native-heroicons/solid';
import {Colors} from '../../theme/shared';
import Accordion from 'react-native-collapsible/Accordion';
import {FlatList} from 'react-native-gesture-handler';
import {PrimaryButton} from '../../components/Button';
import {useFocusEffect} from '@react-navigation/native';
import truncate from '../../utils/truncate';
import Toast from 'react-native-simple-toast';
import {useAxios} from '../../content/AxiosContext';
import {ArrowLeftIcon} from 'react-native-heroicons/solid';
import {getTime} from './take_video';
import useGlobalLoader from '../../state/globalLoader';

const Learn = ({route, navigation}) => {
  const {authAxios} = useAxios();
  const enrolledCourse = route.params.enrolledCourse;
  const [enrollmentData, setEnrollmentData] = React.useState({});
  const [activeSections, setActiveSections] = React.useState([]);
  const [course, setCourse] = React.useState({});
  const [SECTIONS, setSECTIONS] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [doneLoading, setDoneLoading] = React.useState(false);
  const [videoProgressData, setVideoProgressData] = React.useState({
    totalClasses: 0,
    totalWatchedClasses: 0,
    progress: 0,
  });
  const [isError, setIsError] = React.useState(false);
  const globalLoader = useGlobalLoader();

  const startWatching = async item => {
    const enrolledCourseId = route.params.enrolledCourse._id;

    if (item.status === 'NON_WATCHED') {
      Toast.show('You have to watch the previous classes first', Toast.LONG);
      return;
    }

    navigation.navigate('Video', {
      enrolledCourseId,
      lesson: item,
      enrolledData: enrollmentData,
    });
  };

  const _renderSectionTitle = section => {
    return null;
  };

  const _renderHeader = (content, index, isActive, sections) => {
    return (
      <View className="flex-row items-start justify-start py-3">
        <View className="bg-[#604170] mr-2 rounded p-1">
          {content?.type === 'QUIZ' ? (
            <BookmarkIcon color={Colors.white} width={20} height={20} />
          ) : (
            <PlayIcon color={Colors.white} width={20} height={20} />
          )}
        </View>
        <View className="flex-row -mt-1 flex-1">
          <Text
            className={`font-dmsans ${
              content?.title?.length > 30 ? 'text-lg' : 'text-xl'
            } text-xl font-bold text-black flex-1`}>
            {content?.title}
          </Text>
        </View>
        <Animated.View
          className="flex-row items-center ml-auto"
          style={{
            transform: [{rotate: isActive ? '180deg' : '0deg'}],
          }}>
          <ChevronDownIcon
            style={{width: 20, height: 20}}
            color={Colors.text}
          />
        </Animated.View>
      </View>
    );
  };

  const _renderContent = (content, index, isActive, sections) => {
    return (
      <View className="py-3">
        <FlatList
          keyExtractor={item => item._id}
          data={content.classes}
          renderItem={({item}) => {
            return (
              <Pressable
                className={`${
                  item.status === 'WATCHED' || item.status === 'PRESENT'
                    ? 'bg-white'
                    : 'bg-gray-200 opacity-80'
                } mb-2 py-5 px-5 shadow-md`}
                onPress={() => startWatching(item)}>
                <View className="flex w-full flex-row items-start justify-between">
                  <View className="flex flex-row items-center justify-start max-w-[80%]">
                    <VideoCameraIcon
                      color={Colors.text}
                      width={20}
                      height={20}
                      style={{marginRight: 5}}
                    />
                    <Text className="text-md font-bold text-black font-dmsans flex-1">
                      {item.title}
                    </Text>
                  </View>
                  {item.status === 'NON_WATCHED' ? (
                    <LockClosedIcon
                      color={Colors.text}
                      width={20}
                      height={20}
                    />
                  ) : item.status === 'WATCHED' ? (
                    <CheckBadgeIcon color={'#22c55e'} width={20} height={20} />
                  ) : null}
                </View>
                {item?.status === 'PRESENT' && (
                  <View className="mt-4">
                    <ActionBtn
                      item={item}
                      onPress={() => startWatching(item)}
                    />
                  </View>
                )}
              </Pressable>
            );
          }}
        />
      </View>
    );
  };

  const _updateSections = activeSections => {
    setActiveSections(activeSections);
  };

  const getCourse = async () => {
    setLoading(true);
    setIsError(false);
    setDoneLoading(false);
    try {
      const response = await authAxios?.get(
        `/v1/enrollment/${enrolledCourse._id}`,
      );
      const r = response?.data.data;
      const {module, stats} = r;
      setCourse(r.course);
      setSECTIONS(module);
      setVideoProgressData(stats);
      setEnrollmentData(r.enrolledCourse);
      if (r?.presentModuleNumber !== -1) {
        setActiveSections([r?.presentModuleNumber]);
      }
      setLoading(false);
      setDoneLoading(true);
    } catch (error) {
      setLoading(false);
      setIsError(true);
      setDoneLoading(true);
      console.log('error', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getCourse();
      // setDoneLoading(true);
    }, []),
  );

  const handleCancelEnrollment = async () => {
    console.log('enrolledCourse', enrolledCourse);

    Alert.alert(
      'Cancel Enrollment',
      'Are you sure you want to cancel enrollment?',
      [
        {
          text: 'No',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: async () => {
            globalLoader.toggle();
            try {
              await authAxios?.post(
                `/v1/enrollment/subscription/cancel/${enrolledCourse._id}`,
              );
              globalLoader.toggle();
              navigation.goBack();
            } catch (error) {
              globalLoader.toggle();
              console.log('error', error?.response?.data);
            }
          },
        },
      ],
      {cancelable: false},
    );
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={'#604170'} size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1">
      {doneLoading && isError ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-lg font-bold font-dmsans text-gray-800 text-center">
            Unable to fetch course information, kindly check your internet
            connection
          </Text>
          <Pressable
            className="mt-5 bg-[#604170] p-3 rounded px-5 flex-row items-center justify-center"
            onPress={() => {
              setDoneLoading(false);
              getCourse();
            }}>
            <ArrowPathIcon size={20} color="#fff" />
            <Text className="text-white ml-1 font-bold font-dmsans">Retry</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View className="px-5 pt-10">
            <Pressable
              className="flex-row items-center justify-start"
              hitSlop={10}
              onPress={() => {
                navigation.goBack();
              }}>
              <ArrowLeftIcon color={'#000'} size={24} />
              <Text className="font-dmsans text-xl text-black font-bold ml-2">
                {course?.title}
              </Text>
            </Pressable>
            <View className="w-full bg-gray-300 rounded-md mt-3 h-3 overflow-hidden">
              <View
                className="bg-[#604170] rounded-md h-full"
                style={{
                  width: `${Number(videoProgressData.progress)}%`,
                }}
              />
            </View>
            <Text className="text-sm text-gray-500 font-dmsans font-normal mt-2">
              {course && truncate(course?.description, 150)}
            </Text>
            <View className="rounded-md bg-[#604170] px-2 py-2 mt-2 ">
              <Text className="text-sm font-semibold  text-white ">
                {enrollmentData?.points || 0} points earned
              </Text>
            </View>
          </View>
          <ScrollView className="flex-1 bg-gray-100 px-5 mt-10">
            <View>
              <Accordion
                activeSections={activeSections}
                sections={SECTIONS}
                renderSectionTitle={_renderSectionTitle}
                renderHeader={_renderHeader}
                renderContent={_renderContent}
                onChange={_updateSections}
                touchableComponent={Pressable}
              />
            </View>

            {SECTIONS.length > 0 && (
              <>
                <Text className="text-center font-dmsans font-bold text-gray-900 mb-2">
                  {videoProgressData.totalWatchedClasses} out of{' '}
                  {videoProgressData.totalClasses} classes watched
                </Text>
                <PrimaryButton
                  title="Request Certificate"
                  wrapperClassNames={`mb-1 p-4 ${
                    videoProgressData.totalClasses !==
                    videoProgressData.totalWatchedClasses
                      ? 'bg-gray-300'
                      : 'bg-primary'
                  } `}
                  size="lg"
                  disabled={
                    videoProgressData.totalClasses !==
                    videoProgressData.totalWatchedClasses
                  }
                  onPress={() => {
                    navigation.navigate('Certificate', {
                      enrolledCourseId: enrolledCourse._id,
                    });
                  }}
                />
              </>
            )}

            <Text className="text-sm font-dmsans text-gray-600 mb-10 ">
              You can download your certificate after completing the course
            </Text>

            {enrolledCourse.status === 'ACTIVE' && (
              <View className="mt-10 mb-6">
                <Pressable onPress={handleCancelEnrollment}>
                  <Text className="text-sm text-gray-500 text-center">
                    Cancel Enrollment
                  </Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
};

export default Learn;

const ActionBtn = ({onPress, item}) => {
  const [title, setTitle] = React.useState('Start');

  useEffect(() => {
    async function getT() {
      if (item.type === 'QUIZ') {
        setTitle('Take Quiz');
        return;
      }

      const req = await getTime(item._id);
      if (req && req !== '') {
        setTitle('Continue');
      }
    }
    getT();
  }, [item._id, item.type]);

  return (
    <PrimaryButton
      wrapperClassNames={''}
      size="sm"
      title={title}
      onPress={onPress}
    />
  );
};
