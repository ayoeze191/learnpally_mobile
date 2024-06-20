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
  placeholder,
  error,
  items,
  ...props
}: UIPickerProps) => {
  return (
    <View
      className={`border-b-2 border-gray-500 h-14 bg-gray-100 ${props.wrapperClassNames}`}>
      <RNPickerSelect
        fixAndroidTouchableBug={true}
        placeholder={{label: placeholder, value: null}}
        style={{
          inputAndroid: {
            color: Colors.text,
            fontSize: 16,
            fontFamily: 'Now-Regular',
            fontWeight: 'normal',
            backgroundColor: Colors.white,
            borderBottomColor: Colors.text,
            borderColor: Colors.text,
            textAlign: 'left',
            borderBottomWidth: 1,
          },
          inputIOS: {
            color: Colors.text,
            fontSize: 16,
            fontFamily: 'Now-Regular',
            fontWeight: 'normal',
            // height: 50,
            padding: 10,
            // backgroundColor: Colors.white,
            borderRadius: 5,
            // borderBottomWidth: 1,
            borderColor: Colors.text,
            marginTop: 10,
            marginBottom: 10,
            textAlign: 'left',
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
