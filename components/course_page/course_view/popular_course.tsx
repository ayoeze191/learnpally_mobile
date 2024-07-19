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

import LinearGradient from 'react-native-linear-gradient';

const width = Dimensions.get('window').width;

const PopularCourse = ({course, openCourse}) => {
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
    <Pressable style={style.container} onPress={() => openCourse(course)}>
      <View style={style.imageSection}>
        <LinearGradient
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 2,
          }}
          colors={['#121212cc', '#12121200']}
        />
        <View style={style.imageSectionTagline}>
          <View
            style={{
              width: 18,
              height: 18,
              backgroundColor: '#fff',
              borderRadius: 4,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <Image
              source={{uri: course.organization?.logo}}
              style={{width: 12, height: 12}}
            />
          </View>
          <Text style={style.imageSectionTaglineText}>
            {course.organization?.name}
          </Text>
        </View>
        <Image
          resizeMode="cover"
          style={style.imageSectionImage}
          source={{uri: course.image}}
        />
      </View>
      <View style={style.infoSection}>
        <View className="mt-3">
          <View className="flex flex-row items-start justify-start gap-x-1">
            <View className="bg-[#F5F5F5] flex flex-row items-center p-2 rounded-[4px] gap-x-1">
              <View>
                <Icon.Beginner fill="#5C6068" />
              </View>
              <Text className="text-[#5C6068]  font-dmsans text-xs">
                Beginner
              </Text>
            </View>
            <View className="bg-[#F5F5F5] flex flex-row items-center p-2 rounded-[4px] gap-x-1">
              <View>
                <Icon.Clock fill="#5C6068" />
              </View>
              <Text className="text-[#5C6068] font-dmsans text-xs">
                {calculateWeeksToCompleteCourse(course?.tags?.hours)} Weeks
              </Text>
            </View>
            <View className="bg-[#F5F5F5] flex flex-row p-2 items-center rounded-[4px]">
              <Text className="text-[#5C6068] font-dmsans text-xs">+2</Text>
            </View>
          </View>
        </View>
        <View className="flex flex-row items-center justify-between w-full mt-3 flex-1">
          <View style={style.infoSectionTitleContainer}>
            <Text numberOfLines={2} style={style.infoSectionTitle}>
              {course.title}
            </Text>
          </View>
          <View className="flex-shrink-0 ml-2">
            <Pressable
              className="w-8 h-8 rounded-full p-2 border border-[#989898] items-center justify-center"
              onPress={addCourseToFavorites}>
              <Icon.HeartRounded
                fill={isCourseFavorite ? '#744F87' : '#fff'}
                outlineFill={isCourseFavorite ? '#744F87' : '#000000'}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

export default PopularCourse;

function calculateWeeksToCompleteCourse(totalCourseHours: number) {
  const dailyPracticeTimeInHours = 18 / 60;
  const totalPracticeDays = Number(totalCourseHours) / dailyPracticeTimeInHours;
  const totalWeeks = totalPracticeDays / 7;

  return Math.ceil(totalWeeks);
}

const style = StyleSheet.create({
  container: {
    // width: width - (width / 100) * 42,
    width: 220,
    position: 'relative',
    overflow: 'hidden',
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 8,
  },
  imageSection: {
    width: '100%',
    height: 120,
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
    backgroundColor: 'white',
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
