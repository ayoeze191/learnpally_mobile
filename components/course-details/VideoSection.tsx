import React, {useEffect, useState} from 'react';

import Video, {VideoRef} from 'react-native-video';
import {
  Image,
  Pressable,
  View,
  StyleSheet,
  Button,
  Text,
  ActivityIndicator,
} from 'react-native';
import Icon from '../../assets/svgs';
import Toast from 'react-native-toast-message';

const POINTS = 50;

import * as VideoThumbnails from 'expo-video-thumbnails';
import {SpeakerXMarkIcon, SpeakerWaveIcon} from 'react-native-heroicons/solid';
import STORAGE from '../../storage';
import {useAxios} from '../../content/AxiosContext';

export const VideoSection = ({
  selectedCourse,
  autoplayVideo,
  isComingSoon,
  playerRef,
  hideThumbnail,
  setHideThumbnail,
  isPlaying,
  setIsPlaying,
  volume,
  setVolume,
  mixpanel,
}) => (
  <View style={styles.videoContainer}>
    <View style={[styles.control]}>
      {!hideThumbnail && selectedCourse?.image && (
        <Image
          source={{uri: selectedCourse?.image}}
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
          style={{opacity: isPlaying ? 0 : 1}}
          onPress={() => {
            mixpanel.track('Play Video', {course: selectedCourse.title});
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
        source={{uri: selectedCourse?.previewClass}}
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
);

export const VideoSectionEnrolled = ({
  enrolledCourse,
  activeClass,
  activeModule,
  mixpanel,
  navigation,
  goToNextClass,
  updateEnrolledCourse,
}) => {
  const refVideo = React.createRef<VideoRef>();
  const {authAxios} = useAxios();
  const [image, setImage] = useState('');

  const [isPast75, setIsPast75] = useState(false);
  const [hasWatched, setHasWatched] = useState(false);
  const [updatingCourse, setUpdatingCourse] = useState(false);

  const saveTime = async (time, lessonId) => {
    try {
      STORAGE.NON_SECURE.storeString(`lesson-${lessonId}`, time.toString());
    } catch (error) {
      console.log({error});
    }
  };

  const onPlaybackStatusUpdate = async playbackStatus => {
    const {currentTime, seekableDuration} = playbackStatus;

    const positionMillis = currentTime * 1000;
    const durationMillis = seekableDuration * 1000;

    const isDurationPast75Percent = positionMillis / durationMillis > 0.85;

    // console.log({
    //   positionMillis,
    //   durationMillis,
    //   isDurationPast75Percent,
    //   p: positionMillis / durationMillis,
    //   hasWatched,
    //   isPast75,
    //   updatingCourse,
    // });

    if (
      isDurationPast75Percent &&
      !isPast75 &&
      !updatingCourse &&
      !hasWatched
    ) {
      console.log('Updating course');
      setUpdatingCourse(true);

      const data = enrolledCourse.enrolledCourse;

      const points = data.points || 0;
      const takenLessons = data.takenLessons || [];

      const presentLessonId = activeClass._id;

      const pointsToAdd = data.takenLessons.includes(presentLessonId)
        ? 0
        : POINTS;

      if (!takenLessons.includes(presentLessonId)) {
        takenLessons.push(presentLessonId);
      }

      const payload = {
        enrollId: enrolledCourse.enrolledCourse._id,
        points: points + pointsToAdd,
        takenLessons,
      };

      console.log('Payload', payload);

      // update the points and takenLessons
      await authAxios?.patch('/v1/enrollment/update-enroll', payload);
      updateEnrolledCourse();
      setIsPast75(true);
      setUpdatingCourse(false);
    }

    saveTime(currentTime, activeClass._id);
  };

  useEffect(() => {
    if (
      enrolledCourse?.enrolledCourse?.takenLessons?.includes(activeClass?._id)
    ) {
      setHasWatched(true);
    }
  }, [enrolledCourse, activeClass]);

  return (
    <View>
      <View style={styles.videoContainer}>
        {activeClass && activeClass.link ? (
          <Video
            ref={refVideo}
            ignoreSilentSwitch={'ignore'}
            poster={enrolledCourse.enrolledCourse.image}
            controls={true}
            style={styles.video}
            resizeMode="contain"
            playInBackground={false}
            fullscreenAutorotate={true}
            onProgress={onPlaybackStatusUpdate}
            onEnd={() => {
              console.log('Video Ended');
              Toast.show({
                type: 'success',
                text1: 'Moving to next class',
              });
              goToNextClass && goToNextClass();
            }}
            source={{
              uri: encodeURI(activeClass.link),
            }}
            onError={error => {
              mixpanel.track('error_loading_video', {
                ...error,
                course: enrolledCourse.course.title,
              });
              navigation.goBack();
            }}
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#744f87" />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  video: {
    width: '100%',
    height: 224,
  },
  videoContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    borderColor: '#E5E5E5',
    borderWidth: 1,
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
  // video: {
  //   width: 350,
  //   height: 275,
  // },
  controlsContainer: {
    padding: 10,
  },
});
