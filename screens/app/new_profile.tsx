import {
  View,
  Text,
  Pressable,
  Image,
  ScrollView,
  Linking,
  TextInput,
} from 'react-native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from '../../assets/svgs';
import {useAuth} from '../../content/AuthContext';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import BottomSheet, {BottomSheetMethods} from '@devvie/bottom-sheet';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {PrimaryButton} from '../../components/Button';
import {useAxios} from '../../content/AxiosContext';
import useProfileStore from '../../state/profileStore';
import useMixpanel from '../../hooks/useMixpanel';
import auth from '@react-native-firebase/auth';

type Rating = 'angry' | 'sad' | 'neutral' | 'happy' | 'in-love' | null;

const NewProfile = () => {
  const {top} = useSafeAreaInsets();
  const {authState, logout} = useAuth();
  const {authAxios} = useAxios();
  const navigation = useNavigation();
  const profileStore = useProfileStore();
  const mixpanel = useMixpanel();

  const sheetRef = useRef<BottomSheetMethods>(null);

  const [feedbackForm, setFeedbackForm] = useState<{
    rating: Rating;
    feedback: string;
  }>({
    rating: null,
    feedback: '',
  });

  useFocusEffect(
    useCallback(() => {
      if (authAxios) {
        profileStore.getProfile(authAxios);
      }
    }, []),
  );

  const giveFeedback = () => {
    sheetRef.current?.close();
    mixpanel.track('Profile: Give feedback button clicked', {
      rating: feedbackForm.rating,
      feedback: feedbackForm.feedback,
    });
  };

  const handleLogout = async () => {
    try {
      mixpanel.track('Logout', {
        userId: authState.user?._id,
        email: authState.user?.email,
      });
      mixpanel.reset();
      if (
        (authState.user?.authMethod === 'google' ||
          authState.user?.authMethod === 'apple') &&
        auth().currentUser
      ) {
        await auth().signOut();
      }
      logout();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View className="bg-[#FAFAFA] flex-1">
      <ScrollView
        contentContainerStyle={{
          paddingTop: top,
          flex: 1,
        }}>
        <Pressable
          className="items-center justify-between mt-5 flex-row px-4"
          onPress={() => navigation.goBack()}>
          <View>
            <Icon.ChevronLeft fill="#2f2037" />
          </View>
          <Text className="font-dmsans text-2xl font-bold text-[#2F2037]">
            Profile
          </Text>
          <View />
        </Pressable>

        <View className="mt-8 items-center flex-col justify-center">
          <View>
            <View className="border-2 border-[#744F87] rounded-full">
              {authState.user?.profileImage ? (
                <Image
                  source={{uri: authState.user?.profileImage}}
                  resizeMode="cover"
                  className="w-[60] h-[60] p-[5] rounded-full "
                />
              ) : (
                // TODO: Change the text to the user's initials and style it
                <View>
                  {authState.user?.firstName && (
                    <Text className="text-white text-xs font-bold">
                      {authState.user?.firstName.charAt(0)}
                    </Text>
                  )}
                </View>
              )}
            </View>
          </View>
          <Text className="mt-3 text-[#744F87] font-dmsans font-bold text-xl">
            {authState.user?.lastName} {authState.user?.firstName}
          </Text>
          <View className="mt-3 flex-row items-center justify-center gap-x-3">
            <View className="bg-[#ECE4EF] rounded-lg p-2 flex-row gap-x-1 items-center justify-center">
              <Icon.Enroll />
              <Text className="font-dmsans text-sm">
                Enrolled in {profileStore.enrolledCoursesCount} Courses
              </Text>
            </View>
            <View className="bg-[#FFF] rounded-lg p-2 border-[#DCD3E5] flex-row gap-x-1 items-center justify-center">
              <Icon.Coin />
              <Text className="font-dmsans text-sm">
                {profileStore.totalPoints} points
              </Text>
            </View>
          </View>
        </View>

        <View className="mt-8 px-4">
          <Text className="font-dmsans text-sm font-bold uppercase text-[#8D8F9F] ml-6">
            Account
          </Text>
          <View className="mt-2 bg-white rounded-2xl p-5">
            <Pressable
              className="flex-row items-center justify-between"
              onPress={() => navigation.navigate('edit_profile')}>
              <View className="flex-row items-center">
                <Icon.Profile />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  Edit Profile
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable>
            <View className="bg-[#ECE4EF] my-3 h-[1px]" />
            <Pressable
              className="flex-row items-center justify-between"
              onPress={() => navigation.navigate('my_courses')}>
              <View className="flex-row items-center">
                <Icon.Course />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  My Courses
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable>
            {/* <View className="bg-[#ECE4EF] my-3 h-[1px]" />
            <Pressable className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Icon.Achievements />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  Achievements
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable> */}
          </View>
        </View>

        <View className="mt-6 px-4">
          <Text className="font-dmsans text-sm font-bold uppercase text-[#8D8F9F] ml-6">
            Support
          </Text>
          <View className="mt-2 bg-white rounded-2xl p-5">
            <Pressable className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Icon.InfoCircle />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  About Learnpally
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable>
            <View className="bg-[#ECE4EF] my-3 h-[1px]" />
            <Pressable
              className="flex-row items-center justify-between"
              onPress={() => Linking.openURL('mailto:support@learnpally.com')}>
              <View className="flex-row items-center">
                <Icon.Contact />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  Contact us
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable>
            <View className="bg-[#ECE4EF] my-3 h-[1px]" />
            <Pressable
              className="flex-row items-center justify-between"
              onPress={() => sheetRef.current?.open()}>
              <View className="flex-row items-center">
                <Icon.Feedback />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  Give Feedback
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable>
            <View className="bg-[#ECE4EF] my-3 h-[1px]" />
            <Pressable
              className="flex-row items-center justify-between"
              onPress={() => sheetRef.current?.open()}>
              <View className="flex-row items-center">
                <Icon.Feedback />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  Help Center
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable>
          </View>
        </View>
        <View className="mt-1 px-4">
          <View className="mt-2 bg-white rounded-2xl p-5">
            <Pressable
              className="flex-row items-center justify-between"
              onPress={handleLogout}>
              <View className="flex-row items-center">
                <Icon.Logout />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  Log out
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <BottomSheet
        ref={sheetRef}
        height={'53%'}
        style={{
          backgroundColor: '#fff',
          padding: 20,
          borderRadius: 16,
        }}>
        <KeyboardAwareScrollView
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}>
          <Text className="font-dmsans text-center text-xl">
            How was your experience?
          </Text>
          <View className="mt-6 flex-row items-center justify-center gap-x-4">
            {['angry', 'sad', 'neutral', 'happy', 'in-love'].map(rating => (
              <FeedbackOption
                key={rating}
                icon={
                  rating === 'angry' ? (
                    <Icon.Angry />
                  ) : rating === 'sad' ? (
                    <Icon.Sad />
                  ) : rating === 'neutral' ? (
                    <Icon.Neutral />
                  ) : rating === 'happy' ? (
                    <Icon.Happy />
                  ) : (
                    <Icon.InLove />
                  )
                }
                isActive={feedbackForm.rating === rating}
                onPress={() => {
                  setFeedbackForm({
                    ...feedbackForm,
                    rating,
                  });
                }}
              />
            ))}
          </View>
          <View className="mt-6">
            <TextInput
              placeholder="Tell us more..."
              numberOfLines={8}
              multiline
              style={{
                backgroundColor: '#FAFAFA',
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 16,
                height: 120,
                textAlignVertical: 'top',
              }}
              value={feedbackForm.feedback}
              onChangeText={text =>
                setFeedbackForm({
                  ...feedbackForm,
                  feedback: text,
                })
              }
            />
          </View>
          <View className="mt-6 mb-10">
            <PrimaryButton
              disabled={!feedbackForm.rating || !feedbackForm.feedback}
              title="Submit"
              onPress={() => {
                giveFeedback();
              }}
            />
          </View>
        </KeyboardAwareScrollView>
      </BottomSheet>
    </View>
  );
};

export default NewProfile;

const FeedbackOption = ({icon, isActive, onPress}) => {
  return (
    <Pressable
      onPress={onPress}
      className={`items-center justify-center rounded-lg mr-2
          ${isActive ? 'bg-[#ECE4EF] border-[#8A5FA2]' : 'border-[#E1E2E9]'}
        `}
      style={{height: 64, width: 64, borderWidth: 0.6}}>
      {icon}
    </Pressable>
  );
};
