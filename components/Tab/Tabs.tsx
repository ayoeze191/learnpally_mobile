import {Pressable, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import Animated from 'react-native-reanimated';

interface TabItem {
  title: string;
  children: React.ReactNode;
}

interface TabsProps {
  initialActive: number;
  items: TabItem[];
}

const Tabs = ({initialActive = 0, items = []}: TabsProps) => {
  const [active, setActive] = React.useState(initialActive);

  const handlePress = (index: number) => {
    setActive(index);
  };

  return (
    <View>
      <View>
        <Animated.View style={styles.header}>
          {items.map((item, index) => (
            <Animated.View
              style={[
                styles.headerItem,
                active === index && styles.headerItemActive,
              ]}
              key={index}
              onTouchEnd={() => handlePress(index)}>
              <Text
                style={[
                  styles.headerItemText,
                  active === index && styles.headerItemTextActive,
                ]}>
                {item.title}
              </Text>
            </Animated.View>
          ))}
        </Animated.View>
      </View>
      <View>
        {items.map((item, index) => (
          <View
            key={index}
            style={{
              display: index === active ? 'flex' : 'none',
              ...styles.content,
            }}>
            {item.children}
          </View>
        ))}
      </View>
    </View>
  );
};

export default Tabs;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  headerItem: {
    paddingHorizontal: 28,
    paddingVertical: 8,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    flex: 1,
    alignItems: 'center',
    borderColor: '#744F87',
    borderBottomWidth: 0.5,
  },
  headerItemText: {
    fontFamily: 'DM Sans',
    fontSize: 14,
    color: '#5C6068',
  },
  headerItemActive: {
    backgroundColor: '#ECE4EF',
    borderBottomWidth: 2,
  },
  headerItemTextActive: {
    color: '#744F87',
    fontWeight: 'bold',
  },
  content: {
    marginTop: 20,
  },
});
