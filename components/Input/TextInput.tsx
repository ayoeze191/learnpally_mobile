import {Text, TextInput, TextInputProps, View} from 'react-native';
import React from 'react';
import {Colors} from '../../theme/shared';

interface UITextInputProps extends TextInputProps {
  placeholder: string;
  error?: string;
  wrapperClassNames?: string;
}

export const UITextInput = ({
  placeholder,
  error,
  ...props
}: UITextInputProps) => {
  return (
    <View
      className={`border-b-2 border-gray-500 h-14 bg-gray-100 ${props.wrapperClassNames}`}>
      <TextInput
        className="w-full px-3 text-gray-500 font-dmsans h-full placeholder:text-gray-500"
        placeholderTextColor={Colors.text}
        placeholder={placeholder}
        cursorColor={Colors.text}
        {...props}
      />
      {error && (
        <Text className="text-red-400 font-dmsans mt-1 text-sm">{error}</Text>
      )}
    </View>
  );
};
