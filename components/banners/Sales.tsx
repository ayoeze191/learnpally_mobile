import {
  View,
  Text,
  Pressable,
  Linking,
  StyleSheet,
  Image as RNImage,
  Platform,
} from 'react-native';
import React, {useEffect} from 'react';
import Icon from '../../assets/svgs';
import {MegaphoneSmall} from '../../assets/svgs/megaphone_img';
import useMixpanel from '../../hooks/useMixpanel';
import Markdown from 'react-native-markdown-display';
import LinearGradient from 'react-native-linear-gradient';
import Svg, {Path} from 'react-native-svg';
import calculateViewWidth from '../../utils/calculate-view-width';
import {
  useSharedValue,
  withRepeat,
  withTiming,
  useAnimatedStyle,
} from 'react-native-reanimated';

import StarImage from '../../assets/images/star.png';
import StartImageGroup from '../../assets/images/star-group.png';
import CrazyLineImage from '../../assets/images/crazy-lines.png';
import Animated from 'react-native-reanimated';

export default function SalesBanner({
  config,
  setIsBannerOpen,
}: {
  config: any;
  setIsBannerOpen: any;
}) {
  const mixpanel = useMixpanel();

  const starOpacity = useSharedValue(1);

  useEffect(() => {
    starOpacity.value = withRepeat(withTiming(0, {duration: 1500}), -1, true);
  }, []);

  const animatedStarStyle = useAnimatedStyle(() => {
    return {
      opacity: starOpacity.value,
    };
  });

  return (
    <Pressable
      className="mt-4 bg-[#ECE4EF] p-4 relative"
      onPress={() => {
        if (
          config?.homepage_banner_link &&
          config?.homepage_banner_link !== ''
        ) {
          mixpanel.track('homepage_banner_clicked', {
            link: config?.homepage_banner_link,
            platform: Platform.OS,
            type: 'sales',
          });
          Linking.openURL(config?.homepage_banner_link);
        } else {
          return;
        }
      }}>
      <View className="flex-1">
        <View
          className="relative"
          style={{
            width: calculateViewWidth(355),
            height: 80,
          }}>
          <View
            style={{
              position: 'absolute',
              right: -20,
              bottom: 2,
              zIndex: 5,
            }}>
            <RNImage source={CrazyLineImage} />
          </View>
          <LinearGradient
            colors={['#8979EC', '#FD4B8B']}
            start={{x: -0.6072, y: 0.5}} // Start point (based on -60.72% angle)
            end={{x: 2.0652, y: 0.5}} // End point (based on 206.52% angle)
            useAngle={true}
            angle={106}
            locations={[0, 1]} // Specify gradient stops if needed
            angleCenter={{x: 0.5, y: 0.5}}
            style={{
              borderRadius: 8,
              padding: 8,
              width: calculateViewWidth(355),
              height: 80,
              position: 'relative',
            }}>
            <Animated.View
              style={[
                {position: 'absolute', right: 32, top: 8},
                animatedStarStyle,
              ]}>
              <RNImage source={StarImage} />
            </Animated.View>
            <View style={[{position: 'absolute', right: 20, bottom: 8}]}>
              <RNImage source={StartImageGroup} />
            </View>
            <View className="flex-row flex-1">
              <View className="mr-1">
                <MegaphoneSmall />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-dmsans text-white">
                  End of the year sales.
                </Text>
                <Text className="text-xl font-dmsans font-bold text-white">
                  {config?.homepage_banner_title}
                </Text>
                <Text className="text-sm font-dmsans font-medium text-white">
                  - Click here 🔥
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        <View className="flex-row items-end justify-between mt-2">
          <View
            style={{
              width: calculateViewWidth(270),
            }}>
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
          <View className="ml-5 flex-shrink-0 flex-row">
            <Text className="text-[#4C3190] font-bold leading-[18px] text-sm font-dmsans">
              Learn More{' '}
              <Svg width={12} height={10} viewBox="0 0 12 10" fill="none">
                <Path
                  d="M1 4.4a.6.6 0 000 1.2V4.4zm10.424 1.024a.6.6 0 000-.848L7.606.757a.6.6 0 00-.849.849L10.152 5 6.757 8.394a.6.6 0 10.849.849l3.818-3.819zM1 5.6h10V4.4H1v1.2z"
                  fill="#4C3190"
                />
              </Svg>
            </Text>
          </View>
        </View>
      </View>
      <Pressable
        className="absolute right-4 top-4"
        onPress={() => {
          setIsBannerOpen(false);
        }}>
        <Icon.CloseX24 fill="#4C3190" />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({});
