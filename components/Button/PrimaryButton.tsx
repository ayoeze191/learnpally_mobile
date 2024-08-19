import {ActivityIndicator, Pressable, StyleSheet, Text} from 'react-native';
import React from 'react';

interface PrimaryButtonProps {
  title: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export const PrimaryButton = ({
  title,
  loading = false,
  disabled = false,
  ...props
}: PrimaryButtonProps) => {
  return (
    <Pressable
      style={[styles.container, disabled && styles.disabled]}
      disabled={disabled || loading}
      {...props}>
      {loading ? (
        <ActivityIndicator color="white" className="mr-2" />
      ) : (
        <Text className="font-dmsans font-bold text-white text-base leading-[24]">
          {title}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#604170',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    flexDirection: 'row',
  },
  disabled: {
    opacity: 0.7,
  },
});
