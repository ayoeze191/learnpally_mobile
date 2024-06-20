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
        sm: ['h-10'],
        md: ['h-14'],
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

export const PrimaryButton = ({
  title,
  loading = false,
  disabled = false,
  wrapperClassNames,
  size = 'md',
  ...props
}) => {
  return (
    <Pressable
      className={button({size}) + ' ' + wrapperClassNames}
      disabled={disabled || loading}
      {...props}>
      {loading && <ActivityIndicator color="white" className="mr-2" />}
      <Text className="font-dmsans font-bold text-white">{title}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({});
