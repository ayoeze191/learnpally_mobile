import {View, Text, ScrollView, Pressable, Image} from 'react-native';
import React, {useCallback, useEffect} from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from '../../../assets/svgs';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import useMixpanel from '../../../hooks/useMixpanel';
import {useAxios} from '../../../content/AxiosContext';
import Svg, {Path} from 'react-native-svg';

export function CertificatePreview({route}) {
  const {top} = useSafeAreaInsets();
  const {authAxios} = useAxios();
  const navigation = useNavigation();
  const mixpanel = useMixpanel();

  const eid = route.params.eid;
  const [certificateImage, setCertificateImage] = React.useState('');

  useFocusEffect(
    useCallback(() => {
      const getCertificate = async () => {
        try {
          const response = await authAxios!.post('/v1/certificate/toimage', {
            enrollmentId: eid,
          });
          setCertificateImage(response.data.data.image);
        } catch (error) {
          console.log(error);
        }
      };
      getCertificate();
    }, []),
  );

  useEffect(() => {
    mixpanel.track('Certificate Preview: Opened');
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
            Course Certificate
          </Text>
          <View />
        </Pressable>

        <ScrollView className="mt-6 px-4">
          <View className="border-[#744F87] border rounded-lg shadow overflow-hidden">
            <Image
              className="w-full rounded-lg"
              source={{uri: `data:image/png;base64,${certificateImage}`}}
              style={{width: '100%', height: 275}}
              resizeMode="cover"
            />
          </View>
          <View className="mt-4 flex flex-row items-center justify-between">
            <Pressable className="w-full flex-1 flex-row items-center justify-between text-center bg-[#604170] py-2 px-4 rounded-lg">
              <Text className="text-white font-medium text-left font-dmsans">
                Download
              </Text>
              <View>
                <DowloadIcon />
              </View>
            </Pressable>
            <Pressable className="ml-2 flex-1 flex-row items-center justify-between text-center bg-[#fff] border-[#744F87] border py-2 px-4 rounded-lg">
              <Text className="text-[#744F87] font-medium text-center font-dmsans">
                Share
              </Text>
              <View>
                <Icon.Share06 />
              </View>
            </Pressable>
          </View>
          <View className="mt-4">
            <Text>Congratulations on getting your certificate.</Text>
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const DowloadIcon = () => (
  <Svg width={24} height={25} viewBox="0 0 24 25" fill="none">
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2.792a1 1 0 011 1v11.586l4.293-4.293a1 1 0 011.414 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L11 15.378V3.792a1 1 0 011-1zm-10 19a1 1 0 011-1h18a1 1 0 110 2H3a1 1 0 01-1-1z"
      fill="#fff"
    />
  </Svg>
);
