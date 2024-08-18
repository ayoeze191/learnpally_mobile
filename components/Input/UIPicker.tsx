import {Text, View} from 'react-native';
import React from 'react';
import {Colors} from '../../theme/shared';
import RNPickerSelect from 'react-native-picker-select';

export interface UIPickerProps {
  label: string;
  placeholder: string;
  items: Array<any>;
  error?: string;
  wrapperClassNames?: string;
  key?: string;
  onChange?: (value: any) => void;
  value?: any;
}

export const UIPicker = ({
  label,
  placeholder,
  error,
  items,
  ...props
}: UIPickerProps) => {
  return (
    <View className={` ${props.wrapperClassNames}`}>
      <Text className="mb-1 font-dmsans text-[#989898] text-sm">{label}</Text>
      <RNPickerSelect
        fixAndroidTouchableBug={true}
        placeholder={{label: placeholder, value: null}}
        style={{
          inputAndroid: {
            color: '#989898',
            fontSize: 16,
            fontFamily: 'DM Sans',
            fontWeight: 'normal',
            borderColor: '#989898',
            borderWidth: 1,
            borderRadius: 8,
            height: 48,
            paddingHorizontal: 16,
            paddingVertical: 8,
          },
          inputIOS: {
            color: '#989898',
            fontSize: 16,
            fontFamily: 'DM Sans',
            fontWeight: 'normal',
            borderColor: '#989898',
            borderWidth: 1,
            borderRadius: 8,
            height: 48,
            paddingHorizontal: 16,
            paddingVertical: 8,
          },
        }}
        items={items}
        key={props.key}
        value={props.value}
        onValueChange={value => {
          props.onChange && props.onChange(value);
        }}
        {...props}
      />
      {error && (
        <Text className="text-red-400 font-dmsans mt-1 text-sm">{error}</Text>
      )}
    </View>
  );
};
