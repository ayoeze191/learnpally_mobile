import {View, Text, Pressable, Platform} from 'react-native';
import React from 'react';
import {UITextInput} from '../../components/Input';
import {PrimaryButton} from '../../components/Button';
import {ChevronLeftIcon} from 'react-native-heroicons/solid';
import {useAxios} from '../../content/AxiosContext';

import {useToast} from 'react-native-toast-notifications';
import {useAuth} from '../../content/AuthContext';
import useMixpanel from '../../hooks/useMixpanel';

const VerifyEmail = ({navigation, route}) => {
  const email = route.params.email;
  const mixpanel = useMixpanel();

  const {authAxios} = useAxios();
  const auth = useAuth();
  const toast = useToast();

  const [token, setToken] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const verifyEmail = async () => {
    if (token === '' || token.length < 6) {
      return;
    }

    setLoading(true);
    try {
      const req = await authAxios?.post('/v1/auth/verify-email', {
        token,
      });

      toast.show('Email verified successfully', {
        type: 'custom',
      });

      const loginData = req?.data.data;
      const {user} = loginData;

      // setCustomUserId(user._id);
      mixpanel.identify(user._id);
      mixpanel.getPeople().set('$name', `${user.firstName} ${user.lastName}`);
      mixpanel.getPeople().set('$email', user.email);
      mixpanel.getPeople().set('Country', user.countryOfResidence);

      mixpanel.track('Create Account', {
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
      });

      auth.login(loginData.token, user);
      setLoading(false);

      setLoading(false);
    } catch (error) {
      console.log('Error requesting certificate', {error});
      setLoading(false);
    }
  };

  return (
    <View className="bg-gray-100 p-4 mt-10">
      <View className="flex flex-row items-center">
        {Platform.OS === 'android' && (
          <Pressable className="ml-4" onPress={() => navigation.goBack()}>
            <ChevronLeftIcon size={30} color="black" />
          </Pressable>
        )}
        <Text className="font-dmsans text-3xl font-bold text-black">
          Verify Email
        </Text>
      </View>
      <Text className="font-dmsans text-gray-600 mt-2 leading-relaxed">
        We've sent a verification email to your email address. Please check your
        <Text className="font-medium"> {email}</Text> inbox or spam/junk and
        enter the OTP below.
      </Text>
      <View className="w-full mt-8">
        <UITextInput
          wrapperClassNames="flex-shrink-0"
          placeholder="Enter OTP"
          enterKeyHint="done"
          inputMode="numeric"
          value={token}
          onChangeText={text => setToken(text)}
        />
      </View>
      <View>
        <PrimaryButton
          onPress={verifyEmail}
          title="Verify Email"
          wrapperClassNames="mt-4"
          loading={loading}
        />
      </View>
    </View>
  );
};

export default VerifyEmail;
