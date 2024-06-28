import {ActivityIndicator, Pressable, StyleSheet, Text} from 'react-native';
import React from 'react';
import {cva} from 'class-variance-authority';

const button = cva(
  [
    'w-full flex flex-row items-center justify-center bg-[#604170] rounded-sm rounded-lg',
  ],
  {
    variants: {
      size: {
        sm: ['px-4 py-1'],
        md: ['px-6 py-2'],
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

interface PrimaryButtonProps {
  title: string;
  loading?: boolean;
  disabled?: boolean;
  wrapperClassNames?: string;
  size?: 'sm' | 'md';
  onPress: () => void;
}

export const PrimaryButton = ({
  title,
  loading = false,
  disabled = false,
  wrapperClassNames,
  size = 'md',
  ...props
}: PrimaryButtonProps) => {
  return (
    <Pressable
      className={button({size}) + ' ' + wrapperClassNames}
      disabled={disabled || loading}
      {...props}>
      {loading && <ActivityIndicator color="white" className="mr-2" />}
      <Text className="font-dmsans font-bold text-white text-base leading-[24]">
        {title}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({});
