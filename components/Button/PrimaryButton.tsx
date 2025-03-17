import {ActivityIndicator, Pressable, StyleSheet, Text} from 'react-native';
import React from 'react';

interface PrimaryButtonProps {
  title: string;
  variant?: 'outline' | 'solid';
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export const PrimaryButton = ({
  title,
  loading = false,
  disabled = false,
  variant = 'solid',
  ...props
}: PrimaryButtonProps) => {
  return (
    <Pressable
      style={[
        styles.container,
        variant === 'outline' && styles.container_outline,
        disabled && styles.disabled,
      ]}
      disabled={disabled || loading}
      {...props}>
      {loading ? (
        <ActivityIndicator color="white" className="mr-2" />
      ) : (
        <Text
          style={[{color: variant === 'outline' ? '#4C3190' : 'white'}]}
          className="font-dmsans font-medium text-base leading-[24px]">
          {title}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#4C3190',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    flexDirection: 'row',
  },
  container_outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#4C3190',
  },
  outline_text: {
    color: '#4C3190',
  },
  disabled: {
    opacity: 0.7,
  },
});
