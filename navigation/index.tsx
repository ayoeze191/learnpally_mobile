import React, {useEffect, useRef} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import AuthNavigation from './authNavigation';
import AppNavigation from './appNavigation';
import {useAuth} from '../content/AuthContext';
import AuthLoading from './loading';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {Colors} from '../theme/shared';
import BottomSheet, {BottomSheetMethods} from '@devvie/bottom-sheet';
import {PrimaryButton} from '../components/Button';
import useMixpanel from '../hooks/useMixpanel';
import useGetHelpModalStore from '../state/getHelpStore';
import GetHelpSvg from '../assets/svgs/get-help-svg';

export default function NavigationIndex() {
  const {isAuthenticated, isAuthenticating} = useAuth();

  console.log({isAuthenticated, isAuthenticating, NavigationIndex: true});

  const mixpanel = useMixpanel();
  const getHelpModal = useGetHelpModalStore();

  const helpSheetRef = useRef<BottomSheetMethods>(null);

  useEffect(() => {
    if (getHelpModal.show) {
      mixpanel.track('get_help_modal_opened', {
        platform: Platform.OS,
      });
      helpSheetRef.current?.open();
    } else {
      mixpanel.track('get_help_modal_closed', {
        platform: Platform.OS,
      });
      helpSheetRef.current?.close();
    }
  }, [getHelpModal.show]);

  return (
    <NavigationContainer
      fallback={
        <>
          <View
            style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
            <ActivityIndicator color={Colors.primary} />
          </View>
        </>
      }
      linking={{
        prefixes: [
          'https://learnpally.com',
          'learnpally://',
          'https://learn.learnpally.com',
        ],
      }}>
      {/* {isAuthenticating && ( */}
      <AuthLoading
        isAuthenticated={isAuthenticated}
        isAuthenticating={isAuthenticating}
      />
      {/* )} */}
      {isAuthenticated ? <AppNavigation /> : <AuthNavigation />}

      <BottomSheet
        ref={helpSheetRef}
        height={'65%'}
        onClose={() => getHelpModal.set(false)}
        style={{
          backgroundColor: '#FAFAFA',
          padding: 20,
          borderRadius: 16,
        }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="flex items-center justify-center">
            <GetHelpSvg />
          </View>
          <View className="mt-12">
            <Text className="font-dmsans text-center text-xl text-[#0A121A] ">
              Need help?
            </Text>
            <Text className="font-dmsans text-center text-[#3D3D3D] text-sm px-14">
              Join our WhatsApp support community to get tailored help for you
            </Text>
          </View>
          <View className="mt-6 mb-10">
            <PrimaryButton
              onPress={() => {
                mixpanel.track('get_help_modal_join_whatsapp_clicked', {
                  platform: Platform.OS,
                });
                getHelpModal.toggle();
                Linking.openURL(
                  'https://chat.whatsapp.com/HIAEyZe9pDtDITAe4QUx3a',
                );
              }}
              title="Join WhatsApp Community"
            />
            <Pressable
              className="mt-4 border-[#DCD3E5] border-solid border-2 rounded-md h-12 items-center justify-center"
              onPress={() => {
                mixpanel.track('get_help_modal_get_help_clicked', {
                  platform: Platform.OS,
                });
                Linking.openURL('mailto:support@learnpally.com');
                getHelpModal.toggle();
              }}>
              <Text className="text-center font-dmsans text-[#604170] font-medium py-2 px-4 ">
                Get help
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </BottomSheet>
    </NavigationContainer>
  );
}
