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
  placeholder?: string;
  label: string;
  error?: string | boolean;
  wrapperClassNames?: string;
}

export const UIPasswordInput = ({
  label,
  placeholder,
  error,
  ...props
}: UIPasswordInputProps) => {
  const [showPassword, setShowPassword] = useState(true);
  return (
    <View>
      <Text className="mb-1 font-dmsans text-[#989898] text-sm">{label}</Text>
      <View
        className={
          'border-[#989898] h-[48] border w-full px-4 text-base font-dmsans rounded-lg text-[#989898] flex justify-between flex-row items-center'
        }>
        <TextInput
          className="w-[90%] font-dmsans h-full text-[#989898]"
          placeholderTextColor={'#989898'}
          placeholder={placeholder}
          cursorColor={Colors.primary}
          secureTextEntry={showPassword}
          style={{
            color: '#989898',
          }}
          {...props}
        />
        <Pressable
          className="flex-shrink-0 flex items-center justify-center w-[10%] h-full"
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
    width: 24,
    height: 24,
    color: '#989898',
  },
});
