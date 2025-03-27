import {
  useKeepAwake,
  deactivateKeepAwake,
} from '@sayem314/react-native-keep-awake';
import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  Pressable,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
// import {createThumbnail} from 'react-native-create-thumbnail';
import {ChevronLeftIcon} from 'react-native-heroicons/solid';
// import Toast from 'react-native-simple-toast';
// import convertToProxyURL from 'react-native-video-cache';
import {StyleSheet} from 'react-native';
import Orientation from 'react-native-orientation-locker';
import {Colors} from '../../theme/shared';
import {useAxios} from '../../content/AxiosContext';
import Video, {VideoRef} from 'react-native-video';
import {getMinutesSecondsFromMilliseconds} from '../../components/VideoPlayer/utils';
import Slider from '@react-native-community/slider';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useMixpanel from '../../hooks/useMixpanel';

const POINTS = 50;

const height = Dimensions.get('window').width;
const width = Dimensions.get('window').height;

const saveTime = async (time, lessonId, from) => {
  try {
    AsyncStorage.setItem(`lesson-${lessonId}`, time.toString());
  } catch (error) {
    console.log({error});
  }
};

export const getTime = async lessonId => {
  try {
    const value = await AsyncStorage.getItem(`lesson-${lessonId}`);
    if (value !== null) {
      return value;
    }
  } catch (error) {
    console.log({error});
  }
};

const TakeVIdeo = ({route, navigation}) => {
  useKeepAwake();

  const refVideo = React.createRef<VideoRef>();
  const videoSpeeds = [0.75, 1.0, 1.25, 1.5];
  const [videoSpeed, setVideoSpeed] = useState(1.0);
  const [isReady, setIsReady] = useState(false);
  // const [lockControl, setLockControl] = React.useState(false);
  const [isPast75, setIsPast75] = useState(false);
  // const [thumbnail, setThumbnail] = useState(null);
  const {authAxios} = useAxios();
  const [videoStatus, setVideoStatus] = useState({
    presentTime: 0,
    isPlaying: true,
    totalTime: 0,
    currentPercentage: 0,
  });
  const lessonId = route.params.lesson._id;

  const [showControls, setShowControls] = useState(true);
  const [updatingCourse, setUpdatingCourse] = useState(false);
  const position = useRef(0);
  const mixpanel = useMixpanel();

  useEffect(() => {
    setIsReady(false);

    StatusBar.setHidden(true, 'fade');
    Orientation.unlockAllOrientations();
    Orientation.lockToLandscapeLeft();

    const enrolledData = route.params.enrolledData;
    const {takenLessons} = enrolledData;

    if (takenLessons.includes(route.params.lesson?._id)) {
      setIsPast75(true);
    }

    setIsReady(true);

    // createThumbnail({
    //   url: convertToProxyURL(route.params.lesson.link),
    //   timeStamp: 10000,
    // })
    //   .then(response => {
    //     setThumbnail(response.path);
    //     setIsReady(true);
    //   })
    //   .catch(err => console.log({err}));

    return () => {
      deactivateKeepAwake();
      Orientation.lockToPortrait();
      StatusBar.setHidden(true, 'fade');
    };
  }, []);

  useEffect(() => {
    Orientation.addOrientationListener(handleOrientation);
    return () => {
      Orientation.removeOrientationListener(handleOrientation);
      const p = position.current;
      console.log('Saving Time', p, lessonId);
      saveTime(p, lessonId, 'in interval');
    };
  }, []);

  const handleOrientation = (orientation: string) => {
    // console.log({orientation});
    if (orientation !== 'LANDSCAPE-LEFT' && orientation !== 'LANDSCAPE-RIGHT') {
      // Orientation.unlockAllOrientations();
      Orientation.lockToLandscapeLeft();
    }
  };

  const handleVideoSpeed = () => {
    mixpanel.track('video_speed_changed', {
      speed: videoSpeed,
      course_id: route?.params?.lesson?._id,
      course_title: route?.params?.lesson?.title,
      platform: Platform.OS,
    });
    const index = videoSpeeds.indexOf(videoSpeed);
    const speed = videoSpeeds[index + 1] || videoSpeeds[0];
    setVideoSpeed(speed);
    refVideo.current.rate = speed;
  };

  const handlePauseNPlay = async () => {
    if (videoStatus.isPlaying) {
      setVideoStatus(prev => ({
        ...prev,
        isPlaying: false,
      }));
    } else {
      setVideoStatus(prev => ({
        ...prev,
        isPlaying: true,
      }));
    }
  };

  const forward15Seconds = async () => {
    if (refVideo !== null) {
      setVideoStatus(prev => ({
        ...prev,
        isPlaying: false,
      }));
      const position = refVideo.current.seek(
        videoStatus.presentTime / 1000 + 15,
      );
      refVideo.current.seek(position);
      setVideoStatus(prev => ({
        ...prev,
        presentTime: position * 1000,
      }));
      setVideoStatus(prev => ({
        ...prev,
        isPlaying: true,
      }));
    }
  };

  const rewind15Seconds = async () => {
    if (refVideo !== null) {
      setVideoStatus(prev => ({
        ...prev,
        isPlaying: false,
      }));
      const position = refVideo.current.seek(
        videoStatus.presentTime / 1000 - 15,
      );
      refVideo.current.seek(position);
      setVideoStatus(prev => ({
        ...prev,
        presentTime: position * 1000,
        isPlaying: true,
      }));
    }
  };

  const onPlaybackStatusUpdate = async playbackStatus => {
    // console.log({playbackStatus});

    const {currentTime, seekableDuration} = playbackStatus;

    const positionMillis = currentTime * 1000;
    const durationMillis = seekableDuration * 1000;

    const isDurationPast75Percent = positionMillis / durationMillis > 0.85;

    if (isDurationPast75Percent && !isPast75 && !updatingCourse) {
      setUpdatingCourse(true);

      const data = route.params.enrolledData;

      const points = data.points || 0;
      const takenLessons = data.takenLessons || [];

      const presentLessonId = route.params.lesson._id;

      // console.log({presentLessonId, t: data.takenLessons});

      const pointsToAdd = data.takenLessons.includes(presentLessonId)
        ? 0
        : POINTS;
      if (!takenLessons.includes(presentLessonId)) {
        takenLessons.push(presentLessonId);
      }

      // const payload = {
      //   enrollId: route.params.enrolledCourseId,
      //   points: points + pointsToAdd,
      //   takenLessons,
      // };

      // update the points and takenLessons
      await authAxios?.patch('/v1/enrollment/update-enroll', {
        enrollId: route.params.enrolledCourseId,
        points: points + pointsToAdd,
        takenLessons,
      });

      setIsPast75(true);
      setUpdatingCourse(false);
    }

    position.current = positionMillis;
    saveTime(position.current, lessonId, 'in interval');
    setVideoStatus(prev => ({
      ...prev,
      presentTime: positionMillis,
      totalTime: durationMillis,
      currentPercentage: (positionMillis / durationMillis) * 100,
    }));
  };

  if (!isReady) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <View className="bg-black">
      <View className="relative w-full h-full flex items-start justify-start">
        <Video
          ignoreSilentSwitch={'ignore'}
          ref={refVideo}
          controls={false}
          className="w-full h-full"
          resizeMode="contain"
          // poster={thumbnail || ''}
          posterResizeMode="cover"
          reportBandwidth={true}
          onBandwidthUpdate={(e: any) => console.log('bandWidth', e)}
          playInBackground={false}
          muted={false}
          rate={videoSpeed}
          source={{
            uri: encodeURI(route.params.lesson.link),
          }}
          onEnd={() => {
            console.log('Video Ended');
            navigation.goBack();
          }}
          onVideoTracks={e => {
            console.log('Video Tracks', e);
          }}
          onLoad={e => {
            console.log('Video Loaded', e);
            getTime(lessonId).then(time => {
              if (time) {
                if (refVideo.current) {
                  const _30SecBefore = parseInt(time, 10) / 1000 - 60;
                  refVideo.current.seek(_30SecBefore);
                }
              }
            });
          }}
          onError={error => {
            console.log('Error Loading Video');
            mixpanel.track('error_loading_video', {
              ...error,
              course_id: route?.params?.lesson?._id,
              course_title: route?.params?.lesson?.title,
              platform: Platform.OS,
            });
            navigation.goBack();
          }}
          onProgress={onPlaybackStatusUpdate}
          paused={!videoStatus.isPlaying}
        />
        <Pressable
          onPress={() => setShowControls(prev => !prev)}
          className={
            'absolute inset-0 w-full h-full flex flex-col justify-between items-center'
          }>
          <View
            className={`flex flex-row items-center justify-between py-5 px-5 w-full bg-black/80 ${
              showControls ? 'opacity-100' : 'opacity-0'
            }`}>
            <TouchableOpacity
              onPress={() => {
                navigation.goBack();
              }}>
              <ChevronLeftIcon color={'#fff'} width={22} height={22} />
            </TouchableOpacity>
            <Text className="text-white text-sm truncate font-dmsans font-semibold">
              {route.params.lesson.title}
            </Text>
            <TouchableOpacity onPress={handleVideoSpeed}>
              <Text className="text-white font-dmsans text-sm font-normal uppercase">
                {videoSpeed}x
              </Text>
            </TouchableOpacity>
          </View>
          <View
            className={`flex flex-row items-center justify-between w-8/12 ${
              showControls ? 'opacity-100' : 'opacity-0'
            }`}>
            <TouchableOpacity onPress={rewind15Seconds}>
              <View className="bg-black/80 p-5 rounded-full">
                <MaterialCommunityIcons
                  name={'rewind-15'}
                  size={45}
                  color={'#fff'}
                />
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePauseNPlay}>
              <View className="bg-black/80 p-5 rounded-full">
                <MaterialIcons
                  name={videoStatus.isPlaying ? 'pause' : 'play-arrow'}
                  size={45}
                  color={'#fff'}
                />
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={forward15Seconds}>
              <View className="bg-black/80 p-5 rounded-full">
                <MaterialCommunityIcons
                  name={'fast-forward-15'}
                  size={45}
                  color={'#fff'}
                />
              </View>
            </TouchableOpacity>
          </View>
          <View
            className={`w-full py-4 flex items-center justify-start flex-row px-5 bg-black/80 ${
              showControls ? 'opacity-100' : 'opacity-0'
            }`}>
            <Text className="font-dmsans font-semibold text-white">
              {getMinutesSecondsFromMilliseconds(videoStatus.presentTime || 0)}
            </Text>
            <Slider
              value={videoStatus.currentPercentage}
              onSlidingStart={() => {
                setVideoStatus(prev => ({
                  ...prev,
                  isPlaying: false,
                }));
              }}
              onSlidingComplete={async e => {
                console.log({e});
                const position = (e / 100) * videoStatus.totalTime;
                console.log({position});
                refVideo.current.seek(position / 1000);
                setVideoStatus(prev => ({
                  ...prev,
                  presentTime: position,
                  isPlaying: true,
                }));
              }}
              style={{width: '100%', flex: 1}}
              minimumTrackTintColor={Colors.accent}
              maximumTrackTintColor={Colors.background}
              thumbTintColor={Colors.accent}
              minimumValue={0}
              maximumValue={100}
              // disabled={lockControl}
            />
            <Text className="font-dmsans font-semibold text-white">
              {getMinutesSecondsFromMilliseconds(videoStatus.totalTime || 0)}
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreenVideo: {
    height: height,
    width: width,
  },
});

export default TakeVIdeo;
