import {View, Text, Pressable} from 'react-native';
import React from 'react';
import {ChevronLeftIcon} from 'react-native-heroicons/outline';
import {UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {useAxios} from '../../content/AxiosContext';
import Toast from 'react-native-simple-toast';

const Certificate = ({navigation, route}) => {
  const {authAxios} = useAxios();
  const [loading, setLoading] = React.useState(false);
  const [form, setForm] = React.useState({
    nameOnCertificate: '',
  });

  const enrolledCourseId = route.params.enrolledCourseId;

  const requestCertificate = async () => {
    if (form.nameOnCertificate === '') {
      return;
    }

    setLoading(true);
    try {
      await authAxios?.post('/course/generate-certificate', {
        enrollmentId: enrolledCourseId,
        nameOnCertificate: form.nameOnCertificate,
      });
      Toast.show('Certificate will be sent to your email', Toast.LONG);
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
        <Text className="font-now text-3xl font-bold text-black ml-4">
          Request certificate
        </Text>
      </View>
      <Text className="font-now text-gray-600 mt-2 leading-relaxed">
        Awesome! You have completed the course. You can now request for your
        certificate. Please fill in the form below. Your certificate will be
        sent to your email.
      </Text>
      <View className="w-full mt-8">
        <UITextInput
          wrapperClassNames="flex-shrink-0"
          placeholder="Enter your name"
          enterKeyHint="done"
          inputMode="text"
          value={form.nameOnCertificate}
          onChangeText={text => setForm({...form, nameOnCertificate: text})}
        />
        <Text className="text-xs mt-1 font-now">
          Enter the name you want to appear on the certificate. This can be your
          full name or any other name you want to appear on the certificate.
        </Text>
      </View>
      <View>
        <PrimaryButton
          title="Request Certificate"
          wrapperClassNames="mt-4"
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
