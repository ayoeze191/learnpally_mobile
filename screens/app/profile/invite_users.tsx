import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  TouchableOpacity,
} from 'react-native';
import React, {useEffect} from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useAuth} from '../../../content/AuthContext';
import Icon from '../../../assets/svgs';
import {useNavigation} from '@react-navigation/native';
import {useAxios} from '../../../content/AxiosContext';
import {CustomToasterHelper} from '../../../components/CustomToastComponent';
import useMixpanel from '../../../hooks/useMixpanel';
import InviteFriendImage from '../../../assets/images/profile/invite_friends.png';
import {Copy24} from '../../../assets/svgs/design/copy';
import useReferralStore from '../../../state/referral-store';
import Clipboard from '@react-native-clipboard/clipboard';

export function InviteUsers() {
  const {top} = useSafeAreaInsets();
  const {authAxios} = useAxios();
  const navigation = useNavigation();
  const mixpanel = useMixpanel();
  const referralStore = useReferralStore();

  const copyToClipboard = () => {
    mixpanel.track('Invite Friends: Copied Referral Code');
    Clipboard.setString(referralStore.referralCode);
  };

  useEffect(() => {
    mixpanel.track('Invite Friends: Opened');
    referralStore.getReferralData(authAxios!);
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
            borderBottomColor: '#51545C',
            paddingBottom: 16,
            borderBottomWidth: 0.2,
          }}
          className="items-center justify-between mt-5 flex-row px-4"
          onPress={() => {
            mixpanel.track('Invite Friends: Back button clicked');
            navigation.goBack();
          }}>
          <View>
            <Icon.ChevronLeft fill="#2f2037" />
          </View>
          <Text className="font-dmsans text-xl font-bold text-[#2F2037]">
            Invite Friends
          </Text>
          <View />
        </Pressable>

        <ScrollView className="mt-3 px-4">
          <Text className="font-dmsans text-2xl font-bold text-[#3D3D3D]">
            Refer Friends, Enjoy Rewards
          </Text>
          <Text className="font-dmsans text-base text-[#51545C] mt-2">
            Reward a friend with 200 points using your code. You'll get 500
            points when they join.
          </Text>
          <View className="my-20">
            <Image source={InviteFriendImage} />
          </View>
          <View>
            <Text className="font-dmsans text-base text-[#51545C]">
              Your referral code
            </Text>
            <View className="mt-4 flex-row items-center justify-between border border-[#744F87] px-4 py-2 rounded-lg">
              <View className="">
                <Text className="font-dmsans text-base text-[#3D3D3D] font-bold">
                  {referralStore.referralCode}
                </Text>
                <Text className="font-dmsans text-xs text-[#51545C]">
                  Tap to copy
                </Text>
              </View>
              <View className="flex-shrink-0">
                <TouchableOpacity onPress={copyToClipboard}>
                  <Copy24 />
                </TouchableOpacity>
              </View>
            </View>
            {referralStore.referredBy && (
              <Text className="mt-2 text-sm italic text-[#51545C]">
                Referred by {referralStore.referredBy}
              </Text>
            )}
          </View>
          <View className="mt-10">
            <Text className="font-dmsans text-xl font-bold text-[#3D3D3D]">
              Referral Activities
            </Text>
            <Text className="mt-2 text-sm text-[#51545C]">
              You have invited {referralStore.referredUsers} friends and earned{' '}
              {Number(referralStore.referredUsers) * 500} points.
            </Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
