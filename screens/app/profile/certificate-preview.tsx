import {
  View,
  Text,
  ScrollView,
  Pressable,
  Image,
  Platform,
  ActivityIndicator,
} from 'react-native';
import React, {useCallback, useEffect, useRef} from 'react';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from '../../../assets/svgs';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import useMixpanel from '../../../hooks/useMixpanel';
import {useAxios} from '../../../content/AxiosContext';
import Svg, {Path} from 'react-native-svg';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {encode} from 'base64-arraybuffer';
import mine from 'mime';
import Toast from 'react-native-toast-message';
import trophyImage from '../../../assets/images/trophy.png';
import {useAuth} from '../../../content/AuthContext';
import BottomSheet, {BottomSheetMethods} from '@devvie/bottom-sheet';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {UITextInput} from '../../../components/Input';
import {PrimaryButton} from '../../../components/Button';

export function CertificatePreview({route}) {
  const {top} = useSafeAreaInsets();
  const {authAxios} = useAxios();
  const {authState} = useAuth();
  const navigation = useNavigation();
  const mixpanel = useMixpanel();

  const sheetRef = useRef<BottomSheetMethods>(null);

  const eid = route.params.eid;
  const [certificateImage, setCertificateImage] = React.useState('');
  const [certificatePDFString, setCertificatePDFString] = React.useState('');

  const requestCertificate = async () => {
    try {
      const response = await authAxios!.post(
        '/v1/certificate',
        {
          enrollmentId: eid,
        },
        {
          responseType: 'arraybuffer',
        },
      );

      const base64String = encode(response.data);
      setCertificatePDFString(base64String);
    } catch (error) {
      console.log(error);
    }
  };

  const downloadCertificate = async () => {
    const fileUri = FileSystem.cacheDirectory + 'learnpally-certificate.pdf';

    await FileSystem.writeAsStringAsync(fileUri, certificatePDFString, {
      encoding: FileSystem.EncodingType.Base64,
    });

    if (Platform.OS === 'android') {
      const permission =
        await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
      if (permission.granted) {
        const permissionURL = permission.directoryUri;
        await FileSystem.StorageAccessFramework.createFileAsync(
          permissionURL,
          'learnpally-certificate.pdf',
          mine.getType('.pdf') || 'application/pdf',
        ).then(async uri => {
          await FileSystem.StorageAccessFramework.writeAsStringAsync(
            uri,
            certificatePDFString,
            {
              encoding: FileSystem.EncodingType.Base64,
            },
          );
          Toast.show({
            type: 'success',
            text1: 'Certificate downloaded',
            text2: 'Your certificate has been downloaded successfully',
          });
        });
      }
    }

    if (Platform.OS === 'ios') {
      mixpanel.track('Certificate Preview: Downloaded');
      await Sharing.shareAsync(fileUri, {
        dialogTitle: 'Share your achievement',
        mimeType: mine.getType('.pdf') || 'application/pdf',
      });
    }
  };
  const shareCertificate = async () => {
    const fileUri = FileSystem.cacheDirectory + 'learnpally-certificate.png';

    await FileSystem.writeAsStringAsync(fileUri, certificateImage, {
      encoding: FileSystem.EncodingType.Base64,
    });

    mixpanel.track('Certificate Preview: Share');

    if (Platform.OS === 'android') {
      await Sharing.shareAsync(fileUri, {
        dialogTitle: 'Share your achievement',
        mimeType: mine.getType('.png') || 'image/png',
      });
    }

    if (Platform.OS === 'ios') {
      await Sharing.shareAsync(fileUri, {
        dialogTitle: 'Share your achievement',
        mimeType: mine.getType('.png') || 'image/png',
      });
    }
  };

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
      requestCertificate();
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
            {!certificateImage ? (
              <View className="py-20">
                <ActivityIndicator size="large" color="#744F87" />
                <Text className="font-medium text-center text-[#2F2037]">
                  Loading preview ...
                </Text>
              </View>
            ) : (
              <Image
                className="w-full rounded-lg"
                source={{uri: `data:image/png;base64,${certificateImage}`}}
                style={{width: '100%', height: 275}}
                resizeMode="contain"
              />
            )}
          </View>
          <View className="mt-4 flex flex-row items-center justify-between">
            <Pressable
              onPress={downloadCertificate}
              disabled={!certificatePDFString}
              className={`w-full flex-1 flex-row items-center justify-between text-center bg-[#604170] py-2 px-4 rounded-lg ${
                !certificatePDFString ? 'opacity-50' : ''
              }`}>
              <Text className="text-white font-medium text-left font-dmsans">
                Download
              </Text>
              <View>
                <DowloadIcon />
              </View>
            </Pressable>
            <Pressable
              onPress={shareCertificate}
              disabled={!certificateImage}
              className={`ml-2 flex-1 flex-row items-center justify-between bg-[#fff] border-[#744F87] border py-2 px-4 rounded-lg ${
                !certificateImage ? 'opacity-50' : ''
              }`}>
              <Text className="text-[#744F87] font-medium text-center font-dmsans">
                Share
              </Text>
              <View>
                <Icon.Share06 />
              </View>
            </Pressable>
          </View>
          <View className="mt-4">
            <View className="flex-row ">
              <Image
                source={trophyImage}
                style={{width: 16, height: 16}}
                resizeMode="contain"
              />
              <Text className="text-[#3D3D3D] font-dmsans ml-2">
                Congratulations on getting your certificate.
              </Text>
            </View>
            <Text className="text-[#3D3D3D] font-dmsans ml-2 mt-2">
              This course was completed on {authState.user?.firstName}'s
              account, and the name on the certificate would be{' '}
              {authState.user?.nameOnCertificate ? (
                <Text className="font-bold">
                  {authState.user?.nameOnCertificate}
                </Text>
              ) : (
                <Text className="font-bold">
                  {authState.user?.firstName} {authState.user?.lastName}
                </Text>
              )}
            </Text>

            {/* <View className="mt-20">
              <View className="flex-row items-center">
                <View className="mr-2">
                  <Svg width={16} height={17} viewBox="0 0 16 17" fill="none">
                    <Path
                      d="M0 8.792a8 8 0 1116 0 8 8 0 01-16 0z"
                      fill="#5D3F6C"
                    />
                    <Path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M8 5.156A.727.727 0 008 6.61h.007a.727.727 0 100-1.454H8zm.727 3.636a.727.727 0 00-1.454 0v2.91a.727.727 0 001.454 0v-2.91z"
                      fill="#fff"
                    />
                  </Svg>
                </View>
                <Text className="text-[#3D3D3D] font-dmsans">
                  Need to change the name on the certificate?
                </Text>
              </View>
              <Pressable
                className="border-[#744F87] border px-6 py-2 rounded-lg mt-4"
                onPress={() => {
                  mixpanel.track('Certificate Preview: Name change clicked');
                  sheetRef.current?.open();
                }}>
                <Text className="text-[#744F87] font-dmsans text-center text-sm font-medium">
                  Proceed to name change
                </Text>
              </Pressable>
            </View> */}
          </View>
        </ScrollView>
      </View>

      <BottomSheet
        ref={sheetRef}
        height={'65%'}
        style={{
          backgroundColor: '#fff',
          padding: 20,
          borderRadius: 16,
        }}>
        <KeyboardAwareScrollView
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}>
          <View>
            <UITextInput
              label="Name on Certificate"
              placeholder="Enter your name"
            />
            <Text className="text-[#3D3D3D] font-dmsans mt-2 text-xs">
              Enter the name you want to appear on the certificate.
            </Text>
          </View>

          <View className="mt-4">
            <View
              className="px-16 py-10"
              style={{
                borderColor: '#51545C',
                borderWidth: 0.2,
                borderRadius: 16,
                shadowColor: '#000',
                shadowOffset: {
                  width: 0,
                  height: 3,
                },
                shadowOpacity: 0.07,
                shadowRadius: 40,
                elevation: 5,
              }}>
              <View className="border-dashed border-[#51545C] border-[2px] rounded-lg items-center py-2 px-8">
                <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M11 16V7.85l-2.6 2.6L7 9l5-5 5 5-1.4 1.45-2.6-2.6V16h-2zm-5 4c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 014 18v-3h2v3h12v-3h2v3c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0118 20H6z"
                    fill="#51545C"
                  />
                </Svg>
                <Text className="text-[#51545C] font-dmsans text-center py-4 text-xs">
                  Upload a supporting document showing the name as yours
                </Text>
              </View>
            </View>
          </View>

          <View className="mt-4">
            <PrimaryButton
              title="Send Request"
              onPress={() => {
                mixpanel.track('Certificate Preview: Name change submitted');
              }}
            />
          </View>
        </KeyboardAwareScrollView>
      </BottomSheet>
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
