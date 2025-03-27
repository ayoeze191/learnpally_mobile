import {
  View,
  Text,
  Pressable,
  Image,
  ScrollView,
  Linking,
  TextInput,
  useWindowDimensions,
  Platform,
} from 'react-native';
import React, {useCallback, useRef, useState} from 'react';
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
import {UserUp20} from '../../assets/svgs/design/user-up';
import PROFILE_IMAGES from '../../utils/profile_image';
import {Grayscale} from 'react-native-color-matrix-image-filters';
import {ProfileEdit} from '../../assets/svgs/design/profile_edit';
import {TouchableOpacity} from 'react-native-gesture-handler';
import {Copy16, Copy24} from '../../assets/svgs/design/copy';
import * as Clipboard from 'expo-clipboard';
import useGetHelpModalStore from '../../state/getHelpStore';

type Rating = 'angry' | 'sad' | 'neutral' | 'happy' | 'in-love' | null;

// const PERSONALITIES = [
//   {
//     image: 'early',
//     title: 'Early Riser',
//     text: 'Early risers often achieve their goals and enjoy a head start to the day. Keep up the great habit and watch your productivity soar! 🚀',
//   },
//   {
//     image: 'early',
//     title: 'Morning person',
//     text: 'Morning people are proactive and optimistic. Embrace the morning light and set a positive tone for your day! 🌞',
//   },
//   {
//     image: 'nooner',
//     title: 'Nooner',
//     text: 'Mid-day learners catch the best of both world, morning freshness and afternoon energy. Keep your afternoons productive! 🌟',
//   },
//   {
//     image: 'nooner',
//     title: 'Evening Enthusiast ',
//     text: 'You often find their creativity peaks after sunset. Use your evening energy to turn twilight hours into golden opportunities! 🌆',
//   },
//   {
//     image: 'nooner',
//     title: 'Night Owl',
//     text: 'Night owls find their most productive hours after dark. Embrace the quiet of the night to spark creativity and focus! 🌌',
//   },
// ];

const NewProfile = () => {
  const {top, bottom} = useSafeAreaInsets();
  const {authState, setUser, logout} = useAuth();
  const {authAxios} = useAxios();
  const navigation = useNavigation();
  const profileStore = useProfileStore();
  const mixpanel = useMixpanel();
  const {width} = useWindowDimensions();
  const [savingImage, setSavingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');

  const sheetRef = useRef<BottomSheetMethods>(null);
  const profileImageSheetRef = useRef<BottomSheetMethods>(null);

  const helpModelStore = useGetHelpModalStore();

  const [personality, setPersonality] = useState(
    authState.user?.personality || '',
  );
  const [personalityListIsOpen, setPersonalityListIsOpen] = useState(false);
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

  const copyToClipboard = () => {
    mixpanel.track('profile_copied_referral_code', {
      platform: Platform.OS,
      referral_code: profileStore.referralCode,
      user_id: authState.user?._id,
      email: authState.user?.email,
    });
    Clipboard.setStringAsync(profileStore.referralCode);
  };

  const giveFeedback = () => {
    sheetRef.current?.close();
    mixpanel.track('profile_give_feedback_button_clicked', {
      rating: feedbackForm.rating,
      feedback: feedbackForm.feedback,
    });
  };

  const handleLogout = async () => {
    try {
      mixpanel.track('logout', {
        platform: Platform.OS,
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

  const savePersonality = async (p: string) => {
    try {
      mixpanel.track('profile_personality_selected', {
        personality: p,
        platform: Platform.OS,
      });
      const req = await authAxios?.patch('/v1/user/profile', {
        personality: p,
      });
      const user = req?.data?.data?.user;
      setUser(user);
    } catch (error) {
      console.log('error', error);
    }
  };

  // const debounceSavePersonality = lodash.debounce(savePersonality, 3000);

  const saveImage = async () => {
    setSavingImage(true);
    try {
      mixpanel.track('profile_confirm_profile_image_clicked', {
        image: selectedImage,
        platform: Platform.OS,
      });
      const req = await authAxios?.patch('/v1/user/profile', {
        profileImage: selectedImage,
      });
      const user = req?.data?.data?.user;
      setUser(user);
      setSavingImage(false);
      profileImageSheetRef.current?.close();
    } catch (error) {
      setSavingImage(false);
      console.log('error', error);
    }
  };

  return (
    <View className="bg-[#FAFAFA] flex-1">
      <ScrollView
        contentContainerStyle={{
          paddingTop: top,
          paddingBottom: 32 + bottom,
        }}>
        <Pressable
          style={{
            paddingBottom: 16,
          }}
          className="items-center justify-between mt-5 flex-row px-4"
          onPress={() => navigation.goBack()}>
          <View>
            <Icon.ChevronLeft fill="#2f2037" />
          </View>
          <Text className="font-dmsans text-2xl font-bold text-[#2F2037]">
            Profile
          </Text>
          <Pressable
            hitSlop={20}
            onPress={() => {
              helpModelStore.toggle();
            }}>
            <Icon.GetHelp />
          </Pressable>
        </Pressable>

        <View className="items-center flex-col justify-center">
          {/* <View>
            <Pressable
              className="bg-[#8A5FA2] h-[48px] px-3 flex-row items-center justify-center gap-x-2 rounded-lg"
              onPress={() => setPersonalityListIsOpen(!personalityListIsOpen)}>
              <View>
                {personality === '' ? (
                  <Icon.Smile />
                ) : PERSONALITIES.find(p => p.title === personality)?.image ===
                  'early' ? (
                  <Icon.EarlyRiser />
                ) : (
                  <Icon.Nooner />
                )}
              </View>
              <Text className="text-white font-bold font-dmsans text-sm">
                {personality === '' ? 'Select Personality' : personality}
              </Text>
              <View>
                <Icon.ChevronDown />
              </View>
            </Pressable>
          </View>
          {personalityListIsOpen && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                padding: 16,
                marginTop: 16,
              }}>
              {PERSONALITIES.map(p => (
                <Pressable
                  className={`p-2 mr-3 shadow rounded-tl-lg rounded-br-[32px] border  ${
                    personality === p.title
                      ? 'bg-[#DCD3E5] border-white'
                      : 'bg-[#FFF] border-transparent'
                  }`}
                  key={p.title}
                  onTouchEnd={() => {
                    setPersonality(p.title);
                    debounceSavePersonality(p.title);
                  }}
                  style={{
                    width: width * (124 / 428) + 55,
                  }}>
                  <View className="flex-row items-center justify-start">
                    <Text className="font-dmsans text-[#343839] font-medium text-base mr-2">
                      {p.title}
                    </Text>
                    {p.image === 'early' ? (
                      <Icon.EarlyRiser />
                    ) : (
                      <Icon.Nooner />
                    )}
                  </View>
                  <Text className="font-dmsans text-[#51565D] text-xs mt-2 font-normal leading-[18px]">
                    {p.text}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          )} */}

          <View className="mt-4 relative">
            <View className="rounded-full relative">
              <View className="absolute z-10 right-[-5] bottom-[-5]">
                <ProfileEdit />
              </View>
              {authState.user?.profileImage ? (
                <Pressable onPress={() => profileImageSheetRef.current?.open()}>
                  <Image
                    source={{uri: authState.user?.profileImage}}
                    resizeMode="cover"
                    className="w-[60] h-[60] p-[5] rounded-full"
                  />
                </Pressable>
              ) : (
                <Pressable
                  className="w-[60] h-[60] p-[5] rounded-full bg-[#744F87] flex items-center justify-center"
                  onPress={() => {
                    mixpanel.track('profile_edit_profile_image_clicked', {
                      platform: Platform.OS,
                    });
                    profileImageSheetRef.current?.open();
                  }}>
                  {authState.user?.firstName && (
                    <Text className="text-white text-lg font-bold">
                      {authState.user?.firstName.charAt(0)}
                      {authState.user?.lastName.charAt(0)}
                    </Text>
                  )}
                </Pressable>
              )}
            </View>
          </View>
          <Text className="mt-3 text-[#744F87] font-dmsans font-bold text-xl">
            {authState.user?.lastName} {authState.user?.firstName}
          </Text>
          <View className="mt-4">
            <View className="flex-row items-center justify-between border border-[#EDEEF4] rounded-lg overflow-hidden">
              <View className="px-3 pt-2 pb-1 w-[150px] mr-1">
                <Text className="font-dmsans text-[10px] text-[#51545C]">
                  Referral code
                </Text>
                <Text className="font-dmsans text-base text-[#744F87] font-bold">
                  {profileStore.referralCode}
                </Text>
              </View>
              <TouchableOpacity
                onPress={copyToClipboard}
                className="flex-shrink-0 bg-[#744F87] flex-row py-3 px-2 flex-1 justify-center items-center rounded-tr-lg rounded-br-lg">
                <Text className="font-dmsans text-xs font-bold text-[#D0D1DA] mr-2">
                  Copy
                </Text>
                <Copy16 fill="#D0D1DA" />
              </TouchableOpacity>
            </View>
          </View>
          <View className="mt-4 flex-row items-center justify-center gap-x-3">
            {/* <View className="bg-[#ECE4EF] rounded-lg p-2 flex-row gap-x-1 items-center justify-center">
              <Icon.Enroll />
              <Text className="font-dmsans text-sm">
                Enrolled in {profileStore.enrolledCoursesCount} Courses
              </Text>
            </View> */}
            <View className="bg-[#FFF] rounded-lg p-2 border-[#DCD3E5] flex-row gap-x-1 items-center justify-center">
              <Icon.Coin />
              <Text className="font-dmsans text-sm text-black">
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
            <View className="bg-[#ECE4EF] my-3 h-[1px]" />
            <Pressable
              className="flex-row items-center justify-between"
              onPress={() => navigation.navigate('achievement')}>
              <View className="flex-row items-center">
                <Icon.Achievements />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  Achievements
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable>
            <View className="bg-[#ECE4EF] my-3 h-[1px]" />
            {/* <Pressable
              className="flex-row items-center justify-between"
              onPress={() => navigation.navigate('manage_subscription')}>
              <View className="flex-row items-center">
                <Icon.ManageSubscription />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  Manage Subscription
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable> */}
            {/* <View className="bg-[#ECE4EF] my-3 h-[1px]" /> */}
            <Pressable
              className="flex-row items-center justify-between"
              onPress={() => navigation.navigate('invite_users')}>
              <View className="flex-row items-center">
                <UserUp20 />
                <Text className="font-dmsans text-base text-[#0A121A] ml-4">
                  Invite Users
                </Text>
              </View>
              <View>
                <Icon.ChevronRight fill="#744f87" />
              </View>
            </Pressable>
          </View>
        </View>

        <View className="mt-6 px-4">
          <Text className="font-dmsans text-sm font-bold uppercase text-[#8D8F9F] ml-6">
            Support
          </Text>
          <View className="mt-2 bg-white rounded-2xl p-5">
            <Pressable
              className="flex-row items-center justify-between"
              onPress={() =>
                Linking.openURL('https://www.learnpally.com/about')
              }>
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
          <View className="mt-6 flex-row items-center justify-evenly px-1">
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

      <BottomSheet
        ref={profileImageSheetRef}
        height={'95%'}
        style={{
          backgroundColor: '#FAFAFA',
          padding: 20,
          borderRadius: 16,
        }}>
        <ScrollView>
          <Text className="font-dmsans text-xs text-[#3D3D3D]">
            Pick out your preferred look
          </Text>
          <Text className="font-dmsans text-[#744F87] text-xl font-bold">
            Select an Avatar
          </Text>
          <View
            className="flex-row items-center flex-wrap mt-12"
            style={{
              rowGap: 58,
            }}>
            {PROFILE_IMAGES.map((image, index) => (
              <Pressable
                key={index}
                style={{
                  flexBasis: '33.333%',
                }}
                onPress={() => {
                  setSelectedImage(image);
                }}>
                <Grayscale
                  amount={selectedImage === image ? 0 : 1}
                  style={{
                    borderRadius: 10000,
                    borderWidth: 3,
                    width: 110,
                    height: 110,
                    borderColor:
                      selectedImage === image ? '#744F87' : '#fafafa',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <Image
                    source={{uri: image}}
                    resizeMode="cover"
                    style={{
                      width: 95,
                      height: 95,
                      borderRadius: 1000,
                      flexShrink: 0,
                    }}
                  />
                </Grayscale>
              </Pressable>
            ))}
          </View>
          <View className="mt-14 mb-10">
            <PrimaryButton
              title="Confirm"
              onPress={saveImage}
              loading={savingImage}
            />
            <Pressable
              className="mt-4"
              onPress={() => {
                mixpanel.track('profile_profile_image_back_button_clicked', {
                  platform: Platform.OS,
                });
                profileImageSheetRef.current?.close();
              }}>
              <Text className="text-center font-dmsans font-bold py-2 px-4">
                Back
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </BottomSheet>
    </View>
  );
};

export default NewProfile;

const FeedbackOption = ({icon, isActive, onPress}) => {
  return (
    <Pressable
      onPress={onPress}
      className={`items-center justify-center rounded-lg mr-1
          ${isActive ? 'bg-[#ECE4EF] border-[#8A5FA2]' : 'border-[#E1E2E9]'}
        `}
      style={{height: 60, width: 60, borderWidth: 0.6}}>
      {icon}
    </Pressable>
  );
};
