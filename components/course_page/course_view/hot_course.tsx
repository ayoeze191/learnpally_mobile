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

const width = Dimensions.get('window').width;

const HotCourse = ({course, openCourse}) => {
  const isComingSoon = course.status === 'COMING_SOON';

  return (
    <Pressable
      style={{
        ...style.container,
      }}
      onPress={() => openCourse(course)}>
      <View style={style.imageSection}>
        {isComingSoon && (
          <View style={style.comingSoonTag}>
            <Text className="font-dmsans text-[10px] text-[#744F87] font-bold">
              Coming soon
            </Text>
          </View>
        )}
        <Image
          resizeMode="cover"
          style={style.imageSectionImage}
          source={{uri: course.image}}
        />
        {!isComingSoon && (
          <Pressable
            onPress={() => {
              openCourse(course, true);
            }}
            className="absolute top-0 left-0 flex items-center justify-center bottom-0 right-0 z-[1]">
            <Icon.PlayCircle fill="#744F87" />
          </Pressable>
        )}
      </View>
      <View style={style.infoSection}>
        <View className="flex-row items-center">
          <Image
            source={{uri: course.organization?.logo}}
            style={{
              width: 16,
              height: 16,
            }}
            resizeMode="contain"
          />
        </View>
        <Text
          numberOfLines={2}
          className="text-[#51545C] font-dmsans text-sm font-medium mt-1">
          {course.title}
        </Text>
        <Text
          numberOfLines={2}
          className="text-[#8D8F9F] font-dmsans text-xs font-normal leading-[18px] mt-1">
          {course.description}
        </Text>
      </View>
    </Pressable>
  );
};

export default HotCourse;

const style = StyleSheet.create({
  container: {
    width: width * (166 / 428),
    position: 'relative',
    overflow: 'hidden',
    marginRight: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    shadowColor: 'rgba(8, 15, 52, 0.06)',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 32,
    elevation: 2,
  },
  comingSoonTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFFFF',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    zIndex: 1,
  },
  imageSection: {
    width: '100%',
    height: 100,
    overflow: 'hidden',
  },
  imageSectionImage: {
    width: '100%',
    height: '100%',
  },

  infoSection: {
    flex: 1,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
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
