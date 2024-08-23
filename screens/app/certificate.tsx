import {View, Text, Pressable} from 'react-native';
import React from 'react';
import {ChevronLeftIcon} from 'react-native-heroicons/outline';
import {PrimaryButton} from '../../components/Button';
import {useAxios} from '../../content/AxiosContext';
import Toast from 'react-native-simple-toast';
import {CustomToasterHelper} from '../../components/CustomToastComponent';

const Certificate = ({navigation, route}) => {
  const {authAxios} = useAxios();
  const [loading, setLoading] = React.useState(false);

  const enrolledCourseId = route.params.enrolledCourseId;

  const requestCertificate = async () => {
    setLoading(true);
    try {
      await authAxios?.post('/v1/course/request-certificate', {
        enrollmentId: enrolledCourseId,
      });
      Toast.show('Certificate will be sent to your email', Toast.LONG);
      CustomToasterHelper.show({
        title: 'Certificate will be sent to your email',
        text: 'Please check your email for the certificate',
      });
      navigation.navigate('Courses');
      setLoading(false);
    } catch (error) {
      console.log('Error requesting certificate', error);
      setLoading(false);
    }
  };

  return (
    <View className="bg-gray-100 p-4 mt-10">
      <View className="flex flex-row items-center">
        <Pressable onPress={() => navigation.goBack()}>
          <ChevronLeftIcon size={30} color="black" />
        </Pressable>
        <Text className="font-dmsans text-2xl font-bold text-black ml-4">
          Request certificate
        </Text>
      </View>
      <Text className="font-dmsans text-gray-600 mt-2 leading-relaxed">
        Awesome! You have completed the course. You can now request for your
        certificate. Your certificate will be sent to your email.
      </Text>
      <View className="mt-4">
        <PrimaryButton
          title="Request Certificate"
          loading={loading}
          onPress={() => {
            requestCertificate();
          }}
        />
      </View>
    </View>
  );
};

export default Certificate;
