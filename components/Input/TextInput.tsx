import {Text, TextInput, TextInputProps, View} from 'react-native';
import React from 'react';
import {Colors} from '../../theme/shared';

interface UITextInputProps extends TextInputProps {
  label: string;
  placeholder?: string;
  error?: boolean | string;
  wrapperClassNames?: string;
}

export const UITextInput = ({
  label,
  placeholder,
  error,
  ...props
}: UITextInputProps) => {
  return (
    <View className={`${props.wrapperClassNames}`}>
      <Text className="mb-1 font-dmsans text-[#989898] text-sm">{label}</Text>
      <TextInput
        className="border-[#989898] h-[48] border w-full px-4 py-2 text-base font-dmsans rounded-lg text-[#989898]"
        placeholderTextColor={'#989898'}
        placeholder={placeholder}
        cursorColor={Colors.primary}
        {...props}
      />
      {error && (
        <Text className="text-red-400 font-dmsans mt-1 text-sm">{error}</Text>
      )}
    </View>
  );
};
