import React, {createRef} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {
  ToasterBase,
  ToasterMethods,
  useToast,
  Swipeable,
} from 'react-native-customizable-toast';
import {TouchableOpacity} from 'react-native-gesture-handler';
import {SlideInUp, SlideOutDown} from 'react-native-reanimated';

type MyCustomToaster = {
  text: string;
  title: string;
  dismissible?: boolean;
  backgroundColor?: string;
};

const CustomToasterRef = createRef<ToasterMethods<MyCustomToaster>>();

export const CustomToasterHelper = {
  show: (options: MyCustomToaster) => CustomToasterRef.current?.show(options)!,
  hide: (id: string) => CustomToasterRef.current?.hide(id),
  filter: (fn: (value: MyCustomToaster, index: number) => void) =>
    CustomToasterRef.current?.filter(fn),
  update: (id: string, options: Partial<MyCustomToaster>) =>
    CustomToasterRef.current?.update(id, options),
};

const CustomToastComponent = () => {
  const {
    text,
    hide,
    dismissible = true,
    title,
    backgroundColor,
  } = useToast<MyCustomToaster>();

  return (
    <Swipeable onSwipe={hide} disabled={!dismissible}>
      <View style={styles.container}>
        <TouchableOpacity
          disabled={!dismissible}
          style={[
            styles.touchable,
            {
              // backgroundColor: backgroundColor || '#f4f4f4',
              // borderLeftColor: backgroundColor || '#604170',
            },
          ]}
          onPress={hide}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.text}>{text}</Text>
        </TouchableOpacity>
      </View>
    </Swipeable>
  );
};

interface CustomToasterProps {
  displayFromBottom?: boolean;
  useSafeArea?: boolean;
}

export const CustomToaster = ({
  useSafeArea,
}: // displayFromBottom,
CustomToasterProps) => {
  return (
    <ToasterBase
      entering={SlideInUp}
      exiting={SlideOutDown}
      onSwipeEdge={({filter}) => filter(e => !e.dismissible)}
      ref={CustomToasterRef}
      render={CustomToastComponent}
      displayFromBottom={false}
      useSafeArea={useSafeArea}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  touchable: {
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 40,
    backgroundColor: '#f4f4f4',
    borderLeftWidth: 4,
    borderLeftColor: '#604170',
  },
  title: {
    color: '#222',
    fontFamily: 'DM Sans',
    fontSize: 14,
    fontWeight: '500',
  },
  text: {
    color: '#707070',
    fontFamily: 'DM Sans',
    fontSize: 12,
    fontWeight: '400',
  },
});
