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
      <Text className="mb-1 font-dmsans text-[#8D8F9F] text-sm">{label}</Text>
      <TextInput
        className="border-[#8D8F9F] h-[48] border w-full px-4 text-base font-dmsans rounded-lg text-[#8D8F9F]"
        placeholderTextColor={'#8D8F9F'}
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
