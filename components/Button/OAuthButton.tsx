import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React from 'react';
import Icon from '../../assets/svgs';
import {Colors} from '../../theme/shared';

interface PrimaryButtonProps {
  title: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  style?: any;
  type?: 'google' | 'apple';
}

export const OAuthButton = ({
  title,
  loading = false,
  disabled = false,
  type = 'google',
  ...props
}: PrimaryButtonProps) => {
  return (
    <Pressable
      style={[styles.container, disabled && styles.disabled]}
      disabled={disabled || loading}
      {...props}>
      {loading ? (
        <ActivityIndicator color={Colors.primary} className="mr-2" />
      ) : (
        <View className="flex flex-row items-center justify-between h-full w-full">
          {type === 'google' ? <Icon.GoogleIcon /> : <Icon.AppleIcon />}
          <Text className="font-dmsans font-normal text-[#4E4E4E] text-base leading-[24px]">
            {title}
          </Text>
          <View />
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#D0D1DA',
  },
  disabled: {
    opacity: 0.5,
    backgroundColor: '#D0D1DA',
  },
});
