import React from 'react';

import {createStackNavigator} from '@react-navigation/stack';

import CourseScreen from '../screens/app/course';
import Learn from '../screens/app/learn';
import Video from '../screens/app/take_video';
import Certificate from '../screens/app/certificate';
import CourseDetails from '../screens/app/course_details';
import NewProfile from '../screens/app/new_profile';
import {EditProfile} from '../screens/app/profile/edit_profile';
import {MyCourses} from '../screens/app/profile/my_courses';
import {InviteUsers} from '../screens/app/profile/invite_users';
import {ManageSubscription} from '../screens/app/profile/manage_subscrition';
import {Achievement} from '../screens/app/profile/achievement';
import {CertificatePreview} from '../screens/app/profile/certificate-preview';

const Stack = createStackNavigator();

const AppNavigation = () => {
  return (
    <Stack.Navigator
      initialRouteName="Courses"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="Courses" component={CourseScreen} />
      <Stack.Screen name="Learn" component={Learn} />
      <Stack.Screen name="Video" component={Video} />
      <Stack.Screen name="course_details" component={CourseDetails} />
      <Stack.Screen name="Profile_2" component={NewProfile} />
      <Stack.Screen name="edit_profile" component={EditProfile} />
      <Stack.Screen name="my_courses" component={MyCourses} />
      <Stack.Screen name="achievement" component={Achievement} />
      <Stack.Screen name="certificate_preview" component={CertificatePreview} />
      <Stack.Screen name="manage_subscription" component={ManageSubscription} />
      <Stack.Screen name="invite_users" component={InviteUsers} />

      <Stack.Screen
        name="Certificate"
        component={Certificate}
        options={{
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigation;
