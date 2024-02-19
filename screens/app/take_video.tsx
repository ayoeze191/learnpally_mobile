import {
  useKeepAwake,
  deactivateKeepAwake,
} from '@sayem314/react-native-keep-awake';
import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {createThumbnail} from 'react-native-create-thumbnail';
import {ChevronDownIcon} from 'react-native-heroicons/solid';
import Toast from 'react-native-simple-toast';
import convertToProxyURL from 'react-native-video-cache';
import VideoPlayer from '../../components/VideoPlayer';
import {StyleSheet} from 'react-native';
import Orientation from 'react-native-orientation-locker';
import {Colors} from '../../theme/shared';
import {useAxios} from '../../content/AxiosContext';

const POINTS = 50;

const height = Dimensions.get('window').width;
const width = Dimensions.get('window').height;

console.log({height, width});

const TakeVIdeo = ({route, navigation}) => {
  useKeepAwake();

  const refVideo = useRef(null);
  const videoSpeeds = [0.75, 1.0, 1.25, 1.5];
  const [videoSpeed, setVideoSpeed] = useState(1);
  const [isReady, setIsReady] = useState(false);
  const [lockControl, setLockControl] = React.useState(true);
  const [isPast75, setIsPast75] = useState(false);
  const [thumbnail, setThumbnail] = useState(null);
  const {authAxios} = useAxios();

  useEffect(() => {
    setIsReady(false);

    StatusBar.setHidden(true, 'fade');
    Orientation.unlockAllOrientations();
    Orientation.lockToLandscapeLeft();

    const enrolledData = route.params.enrolledData;
    const {takenLessons} = enrolledData;

    if (takenLessons.includes(route.params.lesson.id)) {
      setIsPast75(true);
      setLockControl(false);
    }

    createThumbnail({
      url: convertToProxyURL(route.params.lesson.link),
      timeStamp: 10000,
    })
      .then(response => {
        setThumbnail(response.path);
        setIsReady(true);
      })
      .catch(err => console.log({err}));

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
    };
  }, []);

  const handleOrientation = (orientation: string) => {
    console.log({orientation});
    if (orientation !== 'LANDSCAPE-LEFT' && orientation !== 'LANDSCAPE-RIGHT') {
      Orientation.lockToLandscapeLeft();
    }
  };

  const handleVideoSpeed = () => {
    const index = videoSpeeds.indexOf(videoSpeed);
    const speed = videoSpeeds[index + 1] || videoSpeeds[0];
    const currentVideoTime = refVideo.current.positionMillis;
    setVideoSpeed(speed);
    refVideo.current.rate = speed;
    refVideo.current.setPositionAsync(currentVideoTime);
  };

  const onPlaybackStatusUpdate = async playbackStatus => {
    const {durationMillis, positionMillis} = playbackStatus;

    const isDurationPast75Percent = positionMillis / durationMillis > 0.85;

    if (isDurationPast75Percent && !isPast75) {
      Toast.show(
        'Awesome! You have completed this video. Playback is now enabled',
        Toast.LONG,
      );

      const data = route.params.enrolledData;
      const points = data.points || 0;
      const takenLessons = data.takenLessons || [];

      const presentLessonId = route.params.lesson.id;

      const pointsToAdd = takenLessons.includes(presentLessonId) ? 0 : POINTS;
      if (!takenLessons.includes(presentLessonId)) {
        takenLessons.push(presentLessonId);
      }

      // update the points and takenLessons
      await authAxios?.post('/enrollments/update', {
        enrollId: route.params.enrolledCourseId,
        points: points + pointsToAdd,
        takenLessons,
      });

      setIsPast75(true);
      setLockControl(false);
    }

    if (playbackStatus.didJustFinish) {
      setTimeout(() => {
        navigation.goBack();
      }, 2000);
    }
  };

  if (!isReady) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView>
      <View className="relative">
        <VideoPlayer
          style={styles.fullScreenVideo}
          videoProps={{
            ref: refVideo,
            source: {
              uri: convertToProxyURL(route.params.lesson.link),
            },
            resizeMode: 'cover',
            isLooping: false,
            rate: videoSpeed,
            shouldPlay: true,
            muted: false,
            shouldCorrectPitch: true,
            posterSource: {
              uri: thumbnail,
            },
            style: {
              height: height,
              width: width,
            },
            canSkip: isPast75,
            onPlaybackStatusUpdate: onPlaybackStatusUpdate,
          }}
          playbackCallback={onPlaybackStatusUpdate}
          slider={{
            visible: true,
            thumbTintColor: Colors.accent,
            minimumTrackTintColor: Colors.accent,
            maximumTrackTintColor: Colors.text,
            disabled: lockControl,
          }}
          fullscreen={{
            visible: false,
          }}
          timeVisible={true}
          header={
            <View className="flex flex-row items-center justify-between py-5 px-5 w-full">
              <TouchableOpacity
                onPress={() => {
                  navigation.goBack();
                }}>
                <ChevronDownIcon color={'#fff'} width={20} height={20} />
              </TouchableOpacity>
              <Text className="text-white text-sm truncate font-now">
                {route.params.lesson.title}
              </Text>
              <TouchableOpacity onPress={handleVideoSpeed}>
                <Text className="text-white font-now text-xs font-normal uppercase">
                  {videoSpeed}x
                </Text>
              </TouchableOpacity>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  fullScreenVideo: {
    height: height,
    width: width,
  },
});

export default TakeVIdeo;
