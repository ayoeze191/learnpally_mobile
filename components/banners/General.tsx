import {View, Text, Pressable, Linking, Platform} from 'react-native';
import React from 'react';
import Icon from '../../assets/svgs';
import Megaphone from '../../assets/svgs/megaphone_img';
import useMixpanel from '../../hooks/useMixpanel';
import Markdown from 'react-native-markdown-display';

export default function GeneralBanner({
  config,
  setIsBannerOpen,
}: {
  config: any;
  setIsBannerOpen: any;
}) {
  const mixpanel = useMixpanel();

  return (
    <Pressable
      className="px-4"
      onPress={() => {
        if (
          config?.homepage_banner_link &&
          config?.homepage_banner_link !== ''
        ) {
          mixpanel.track('homepage_banner_clicked', {
            link: config?.homepage_banner_link,
            platform: Platform.OS,
            type: 'general',
          });
          Linking.openURL(config?.homepage_banner_link);
        } else {
          return;
        }
      }}>
      <View className="bg-[#ECE4EF] pt-5 pl-5 pb-5 pr-[100] border-4 border-white rounded-lg relative">
        <Text className="text-[#4E4E4E] font-bold text-sm font-dmsans">
          {config?.homepage_banner_title}
        </Text>
        <View>
          <Markdown
            style={{
              body: {
                color: '#4E4E4E',
                fontSize: 12,
                fontFamily: 'DM Sans',
                lineHeight: 21,
              },
            }}>
            {config?.homepage_banner_description}
          </Markdown>
        </View>
        {/* <Text className="text-[#4E4E4E] font-normal leading-[21] text-sm font-dmsans"> */}
        {/* </Text> */}
        <Pressable
          className="absolute right-4 top-4"
          onPress={() => {
            setIsBannerOpen(false);
          }}>
          <Icon.CloseX24 fill="#e05744" />
        </Pressable>
        <View className="absolute z-[1] right-[8] bottom-[-15]">
          <Megaphone />
        </View>
      </View>
    </Pressable>
  );
}
