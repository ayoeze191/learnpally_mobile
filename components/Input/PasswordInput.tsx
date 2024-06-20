import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  TextInputProps,
} from 'react-native';
import React, {useState} from 'react';
import {EyeIcon, EyeSlashIcon} from 'react-native-heroicons/solid';
import {Colors} from '../../theme/shared';

interface UIPasswordInputProps extends TextInputProps {
  placeholder: string;
  error?: string;
  wrapperClassNames?: string;
}

export const UIPasswordInput = ({
  placeholder,
  error,
  ...props
}: UIPasswordInputProps) => {
  const [showPassword, setShowPassword] = useState(true);
  return (
    <View>
      <View
        className={`flex justify-between flex-row items-center border-b-2 border-gray-500 h-14 bg-gray-100 ${props.wrapperClassNames}`}>
        <TextInput
          className="w-[90%] text-gray-500 font-dmsans bg-gray-50 px-3 h-full"
          placeholderTextColor={Colors.text}
          placeholder={placeholder}
          cursorColor={Colors.text}
          secureTextEntry={showPassword}
          {...props}
        />
        <Pressable
          className="flex-shrink-0 flex items-center justify-center w-[10%] h-full bg-gray-50"
          onPress={() => setShowPassword(!showPassword)}>
          {showPassword ? (
            <EyeSlashIcon style={styles.icon} />
          ) : (
            <EyeIcon style={styles.icon} />
          )}
        </Pressable>
      </View>
      {error && (
        <Text className="text-red-400 font-dmsans mt-1 text-sm">{error}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 20,
    height: 20,
    color: Colors.text,
  },
});
