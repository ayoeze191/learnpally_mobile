import React from 'react';

import {createStackNavigator} from '@react-navigation/stack';

import CourseScreen from '../screens/app/course';
import ProfileScreen from '../screens/app/profile';
import Learn from '../screens/app/learn';
import Video from '../screens/app/take_video';

const Stack = createStackNavigator();

const AppNavigation = () => {
  return (
    <Stack.Navigator
      initialRouteName="Courses"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Courses" component={CourseScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Learn" component={Learn} />
      <Stack.Screen name="Video" component={Video} />
    </Stack.Navigator>
  );
};

export default AppNavigation;
