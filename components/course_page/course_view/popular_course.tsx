import React, {useMemo} from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Icon from '../../../assets/svgs';
import {useAxios} from '../../../content/AxiosContext';
import {Toast} from 'react-native-toast-notifications';
import {useAuth} from '../../../content/AuthContext';

import calculateWeeksToCompleteCourse from '../../../utils/calculateWeeksToCompleteCourse';

const width = Dimensions.get('window').width;

const PopularCourse = ({course, openCourse, isHotCourse = false}) => {
  const {authAxios} = useAxios();
  const {authState, setUser} = useAuth();

  const addCourseToFavorites = async () => {
    try {
      const isCourseFavorite = authState?.user?.favoriteCourses?.includes(
        course._id,
      );

      if (isCourseFavorite) {
        setUser({
          ...authState.user,
          favoriteCourses: authState?.user.favoriteCourses.filter(
            courseId => courseId !== course._id,
          ),
        });
      } else {
        setUser({
          ...authState.user,
          favoriteCourses: [...authState?.user.favoriteCourses, course._id],
        });
      }

      const req = await authAxios?.post('/v1/user/favorite', {
        courseId: course._id,
      });
      setUser(req?.data.data.user);
    } catch (error) {
      console.log('Error adding course to favorites', error);
      Toast.show('Error adding course to favorites', {
        type: 'error',
      });
    }
  };

  const isCourseFavorite = useMemo(() => {
    return authState?.user?.favoriteCourses?.includes(course._id);
  }, [authState?.user?.favoriteCourses, course._id]);

  return (
    <Pressable
      style={{
        ...style.container,
        width: isHotCourse ? width - 32 : style.container.width,
      }}
      onPress={() => openCourse(course)}>
      <View style={style.imageSection}>
        <Image
          resizeMode="cover"
          style={style.imageSectionImage}
          source={{uri: course.image}}
        />
        <Pressable
          onPress={() => {
            openCourse(course, true);
          }}
          className="absolute top-0 left-0 flex items-center justify-center bottom-0 right-0 z-[1]">
          <Icon.PlayCircle fill="#744F87" />
        </Pressable>
        {/* <View className="flex-shrink-0 ml-2 absolute bottom-0 right-0">
          <Pressable
            className="py-[19] px-[17] bg-white items-center justify-center rounded-tl-lg"
            onPress={addCourseToFavorites}>
            <Icon.HeartRounded
              fill={isCourseFavorite ? '#744F87' : '#fff'}
              outlineFill={isCourseFavorite ? '#744F87' : '#000000'}
            />
          </Pressable>
        </View> */}
        {!isHotCourse && (
          <View className="flex flex-row items-start justify-start gap-x-2 absolute bottom-[16] left-[16]">
            <View className="bg-[#F5F5F5] flex flex-row items-center py-[6] px-2 rounded-[4px] gap-x-1">
              <View>
                <Icon.Beginner fill="#5C6068" />
              </View>
              <Text className="text-[#5C6068] font-dmsans text-sm">
                Beginner
              </Text>
            </View>
            <View className="bg-[#F5F5F5] flex flex-row items-center py-[6] px-2 rounded-[4px] gap-x-1">
              <View>
                <Icon.Clock fill="#5C6068" />
              </View>
              <Text className="text-[#5C6068] font-dmsans text-sm">
                {course?.weeksToComplete} Weeks
              </Text>
            </View>
            <View className="bg-[#F5F5F5] flex flex-row py-[6] px-2 items-center rounded-[4px]">
              <Text className="text-[#5C6068] font-dmsans text-sm">+2</Text>
            </View>
          </View>
        )}
      </View>
      <View style={style.infoSection}>
        <View className="flex-row mt-2 py-[6] pr-[16] items-center">
          <Image
            source={{uri: course.organization?.logo}}
            style={{
              width: isHotCourse ? 30 : 20,
              height: isHotCourse ? 30 : 20,
              marginRight: 8,
            }}
            resizeMode="contain"
          />
          {!isHotCourse && (
            <Text
              className="font-dmsans text-[#744F87] text-sm font-medium"
              style={{
                fontVariant: ['small-caps'],
              }}>
              {course.organization?.name}
            </Text>
          )}
        </View>
        <Text
          numberOfLines={1}
          className="text-[#4E4E4E] font-dmsans text-lg font-medium mt-2">
          {course.title}
        </Text>
        <Text
          numberOfLines={2}
          className="text-[#989898] font-dmsans text-sm font-normal leading-[21] mt-2">
          {course.description}
        </Text>
      </View>
    </Pressable>
  );
};

export default PopularCourse;

const style = StyleSheet.create({
  container: {
    width: width * (350 / 428),
    position: 'relative',
    overflow: 'hidden',
    marginRight: 32,
  },
  imageSection: {
    width: '100%',
    height: 243,
    borderRadius: 8,
    overflow: 'hidden',
  },
  imageSectionImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  imageSectionTagline: {
    position: 'absolute',
    top: 8,
    left: 8,
    display: 'flex',
    flexDirection: 'row',
    gap: 4,
    zIndex: 2,
  },
  gradientContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 2,
  },
  imageSectionTaglineText: {
    padding: 4,
    fontSize: 10,
    fontFamily: 'DM Sans',
    color: '#FAFAFA',
    fontWeight: '700',
  },
  infoSection: {
    flex: 1,
  },
  infoSectionTitleContainer: {
    width: '100%',
    flex: 1,
  },
  infoSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'DM Sans',
    color: '#4E4E4E',
    lineHeight: 19.2,
    letterSpacing: -0.069,
  },
});
