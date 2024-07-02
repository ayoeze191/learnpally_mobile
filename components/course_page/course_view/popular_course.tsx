import React, {useMemo} from 'react';
import {
  // Dimensions,
  Image,
  // Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Icon from '../../../assets/svgs';
// import Share from 'react-native-share';
import {BlurView} from '@react-native-community/blur';
import {useAxios} from '../../../content/AxiosContext';
import {Toast} from 'react-native-toast-notifications';
import {useAuth} from '../../../content/AuthContext';

// const width = Dimensions.get('window').width;

const PopularCourse = ({course, openCourse}) => {
  // const shareCourse = () => {
  //   Share.open({
  //     title: 'Discover a great course on Learnpally!',
  //     message: `Hey friends! 🚀\n\nI found an awesome course on Learnpally: ${course.title}. It's all about [brief description of the course topic], and it's super cool! Jump in and let's learn some new tech tricks together!\n\n`,
  //     url:
  //       Platform.OS === 'android'
  //         ? 'https://play.google.com/store/apps/details?id=com.learnpally.app&hl=en'
  //         : 'https://apps.apple.com/ng/app/learnpally/id6479989039',
  //   })
  //     .then(res => console.log(res))
  //     .catch(err => console.log(err));
  // };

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

      const req = await authAxios?.post('/user/favorite', {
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
        <View style={style.imageSectionTagline}>
          <BlurView
            style={style.blurView}
            blurType="light"
            blurAmount={3}
            reducedTransparencyFallbackColor="white"
          />
          <View>
            <Icon.Organization fill="#fff" />
          </View>
          <Text style={style.imageSectionTaglineText}>
            Future Academy Africa
          </Text>
        </View>
        <Image
          resizeMode="cover"
          style={style.imageSectionImage}
          source={{uri: course.image}}
        />
      </View>
      <View style={style.infoSection}>
        <View className="flex flex-row items-start justify-between w-ful">
          <View style={style.infoSectionTitleContainer}>
            <Text numberOfLines={4} style={style.infoSectionTitle}>
              {course.title}
            </Text>
          </View>
          <View className="flex-shrink-0">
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
        <View className="mt-2 ">
          <View className="flex flex-row items-start justify-between">
            <View className="bg-[#E7E6E7] flex flex-row p-2 rounded-lg gap-x-1">
              <View>
                <Icon.Beginner fill="#4E4E4E" />
              </View>
              <Text className="text-[#4E4E4E]  font-dmsans text-xs">
                Beginner
              </Text>
            </View>
            <View className="bg-[#E7E6E7] flex flex-row py-2 px-4 rounded-lg gap-x-1">
              <View>
                <Icon.Clock fill="#4E4E4E" />
              </View>
              <Text className="text-[#4E4E4E] font-dmsans text-xs">
                {calculateWeeksToCompleteCourse(course?.tags?.hours)} Weeks
              </Text>
            </View>
            <View className="bg-[#DCD3E5] flex flex-row py-2 px-4 rounded-lg">
              <Text className="text-[#4E4E4E] font-dmsans text-xs">+2</Text>
            </View>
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
    width: 297,
    height: 300,
    position: 'relative',
    borderRadius: 8,
    shadowColor: 'rgba(0, 0, 0, 0.15)',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowRadius: 60,
    shadowOpacity: 1,
    elevation: 5,
    overflow: 'hidden',
    marginRight: 8,
  },
  imageSection: {
    height: 150,
    width: '100%',
  },
  imageSectionImage: {
    height: 150,
  },
  imageSectionTagline: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 1,
    maxWidth: 270,
    borderBottomRightRadius: 8,
    padding: 8,
    backgroundColor: 'rgba(101, 96, 101, 0.60)',
    flexDirection: 'row',
    alignItems: 'center',
    rowGap: 4,
    overflow: 'hidden',
  },
  blurView: {
    position: 'absolute',
    borderBottomRightRadius: 8,
    zIndex: 0,
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  imageSectionTaglineText: {
    padding: 4,
    fontSize: 10,
    fontFamily: 'DM Sans',
    color: '#ECE4EF',
    fontWeight: '700',
  },
  infoSection: {
    minHeight: 150,
    backgroundColor: 'white',
    padding: 16,
    width: 297,
  },
  infoSectionTitleContainer: {
    width: 210,
    minHeight: 76,
  },
  infoSectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'DM Sans',
    color: '#4E4E4E',
    lineHeight: 19.2,
    letterSpacing: -0.069,
    width: '100%',
    // flex: 1,
  },
});
