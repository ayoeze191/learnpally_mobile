import {View, Text, ScrollView, Pressable, Image} from 'react-native';
import React, {useEffect} from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from '../../../assets/svgs';
import {useNavigation} from '@react-navigation/native';
import useMixpanel from '../../../hooks/useMixpanel';
import useCourseStore from '../../../state/courseStore';
import {FlatList} from 'react-native-gesture-handler';
import Svg, {ClipPath, Defs, G, Path} from 'react-native-svg';
import {PrimaryButton} from '../../../components/Button';

export function Achievement() {
  const {top} = useSafeAreaInsets();
  const navigation = useNavigation();
  const mixpanel = useMixpanel();

  const enrollmentOverview = useCourseStore().enrollmentOverview;

  const completed = enrollmentOverview.filter(
    course => course.course.percentage === 100,
  );

  useEffect(() => {
    mixpanel.track('Achievement: Opened');
  }, []);

  return (
    <View className="bg-[#FAFAFA] flex-1">
      <View
        style={{
          paddingTop: top,
          flex: 1,
        }}>
        <Pressable
          style={{
            paddingBottom: 16,
          }}
          className="items-center justify-between mt-5 flex-row px-4"
          onPress={() => {
            mixpanel.track('Achievements: Back button clicked');
            navigation.goBack();
          }}>
          <View>
            <Icon.ChevronLeft fill="#2f2037" />
          </View>
          <Text className="font-dmsans text-xl font-bold text-[#2F2037]">
            Achievements
          </Text>
          <View />
        </Pressable>

        {completed.length === 0 ? (
          <View className="mt-24 px-4">
            <Text className="text-[#8D8F9F] font-bold font-dmsans text-center">
              No certificates yet!
            </Text>
            <Text className="text-[#8D8F9F] font-bold font-dmsans text-center">
              Browse our courses to get started.
            </Text>
            <View className="mt-5">
              <PrimaryButton
                title="Take a course"
                onPress={() => navigation.navigate('Courses')}
              />
            </View>
          </View>
        ) : (
          <ScrollView className="mt-6 px-4">
            <View>
              <Text className="font-dmsans text-2xl text-[#3D3D3D]">
                Your Certificate is Ready!
              </Text>
              <Text className="font-dmsans text-base text-[#51545C] mt-2">
                Please ensure that the name is exactly how you'd like it to
                appear on your certificate.
              </Text>
            </View>

            <FlatList
              data={completed}
              keyExtractor={item => item._id}
              renderItem={({item}) => (
                <View className="mt-6">
                  <CourseTileInfo eid={item._id} course={item.course} />
                </View>
              )}
            />
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const CourseTileInfo = ({eid, course}) => {
  const navigate = useNavigation();

  return (
    <Pressable
      onPress={() => {
        navigate.navigate('certificate_preview', {eid});
      }}
      className="bg-white rounded-[8px] p-4">
      <View className="flex-row items-start">
        <Image
          source={{uri: course.image}}
          style={{
            width: 80,
            height: 70,
            marginRight: 12,
            borderRadius: 8,
            overflow: 'hidden',
          }}
          resizeMode="cover"
        />
        <View>
          <Text className="font-dmsans font-medium text-[#0A121A]">
            {course.title}
          </Text>
          <Text className="font-dmsans text-xs text-[#5C6068] mt-2">
            {course.organization}
          </Text>
          <View className="flex-row items-center mt-2">
            {/* <View>
              <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
                <G clipPath="url(#clip0_6684_45923)">
                  <Path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M10.442 2.519A6 6 0 1014 8.003V7.39a.667.667 0 011.333 0v.613a7.335 7.335 0 01-13.485 3.988A7.333 7.333 0 0110.985 1.3a.667.667 0 01-.543 1.218zm4.696-.325c.26.26.26.683 0 .943L8.472 9.811a.666.666 0 01-.943 0l-2-2a.667.667 0 11.942-.943L8 8.396l6.195-6.201c.26-.26.682-.26.943 0z"
                    fill="#744F87"
                  />
                </G>
                <Defs>
                  <ClipPath id="clip0_6684_45923">
                    <Path fill="#fff" d="M0 0H16V16H0z" />
                  </ClipPath>
                </Defs>
              </Svg>
            </View> */}
            <View className="ml-2">
              {/* <Text className="font-dmsans text-xs text-[#5C6068]">
                Completed on 26th June, 2024
              </Text> */}
            </View>
          </View>
        </View>
      </View>
      <View className="mt-4">
        <PrimaryButton
          title="View Certificate"
          onPress={() => {
            navigate.navigate('certificate_preview', {eid});
          }}
        />
      </View>
    </Pressable>
  );
};
