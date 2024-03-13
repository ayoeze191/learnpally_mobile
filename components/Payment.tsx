/* eslint-disable react/no-unstable-nested-components */
import React, {useState} from 'react';
import {Pressable, Image, TouchableOpacity} from 'react-native';
import {Text} from 'react-native';
import {View} from 'react-native';
import usePaymentStore from '../state/paymentStore';
import {BackHandler} from 'react-native';
import {useAuth} from '../content/AuthContext';
import {PayWithFlutterwave} from 'flutterwave-react-native';
import generateTransactionRef from '../utils/generateRef';
import mathBackground from '../assets/images/mathBackground.png';
import Toast from 'react-native-simple-toast';
import {useAxios} from '../content/AxiosContext';

const getAmount = (type: 'yearly' | 'monthly', country: string | undefined) => {
  if (country === 'Nigeria') {
    return type === 'yearly' ? 11400 : 2850;
  } else {
    return type === 'yearly' ? 11.99 : 2.99;
  }
};

const PaymentModal = () => {
  const {authState, setUser} = useAuth();
  const isVisible = usePaymentStore(state => state.isModalVisible);
  const toggleModal = usePaymentStore(state => state.toggleModalVisible);
  const [activeTab, setActiveTab] = useState<'yearly' | 'monthly'>('yearly');
  const [isBusy, setIsBusy] = useState(false);
  const {authAxios} = useAxios();

  React.useEffect(() => {
    const onBackPress = () => {
      if (isVisible) {
        toggleModal();
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );

    return () => subscription.remove();
  }, [isVisible, toggleModal]);

  const handleOnRedirect = async (data: RedirectParams) => {
    console.log('data', data);
    if (data.status === 'successful') {
      const values = {
        userId: authState.user?._id,
        trxData: data,
        plan: {
          type: activeTab,
          paidOn: new Date(),
          expiresAt:
            activeTab === 'yearly'
              ? new Date().setFullYear(new Date().getFullYear() + 1)
              : new Date().setMonth(new Date().getMonth() + 1),
          trxRef: data.tx_ref,
          amountPaid: activeTab === 'yearly' ? 11400 : 2850,
        },
      };

      const res = await authAxios?.post('/payment/flutterwave_payment', values);
      const {user} = res?.data?.data;
      setUser(user);
      toggleModal();
    } else {
      setIsBusy(false);
      Toast.show('Payment failed, please try again', Toast.LONG);
    }
  };

  return (
    isVisible && (
      <Pressable
        onPress={toggleModal}
        className="absolute h-full w-full flex items-center justify-end bg-black/80 z-50">
        <View className="bg-primary w-full p-5 rounded-md h-[90%]">
          <Image
            source={mathBackground}
            className="absolute w-full h-full opacity-5"
          />
          <View className="bg-white/30 rounded-full p-1 flex-row items-center justify-center">
            <Pressable
              className={`px-5 py-2 w-1/2 rounded-full shadow-md ${
                activeTab === 'yearly' ? 'bg-white' : 'bg-transparent'
              }`}
              onPress={() => setActiveTab('yearly')}>
              <Text
                className={`font-now font-semibold text-center ${
                  activeTab === 'yearly' ? 'text-primary' : 'text-white'
                }`}>
                Yearly
              </Text>
            </Pressable>
            <Pressable
              className={`px-5 py-2 w-1/2 rounded-full shadow-md ${
                activeTab === 'monthly' ? 'bg-white' : 'bg-transparent'
              }`}
              onPress={() => setActiveTab('monthly')}>
              <Text
                className={`font-now font-semibold text-center ${
                  activeTab === 'monthly' ? 'text-primary' : 'text-white'
                }`}>
                Monthly
              </Text>
            </Pressable>
          </View>
          <Text className="font-now font-bold text-white text-2xl mt-5">
            Go Pro!{' '}
            {activeTab === 'yearly'
              ? ` ${
                  authState.user?.countryOfResidence === 'Nigeria'
                    ? '(N1,400/Month)'
                    : '($0.99/Month)'
                }
            `
              : `${
                  authState.user?.countryOfResidence === 'Nigeria'
                    ? '(N2,850/Month)'
                    : '($2.99/Month)'
                }
              `}
          </Text>
          <Text className="font-now text-white mt-1 opacity-50">
            You can only enroll in one course, Go pro to unlock amazing features
          </Text>
          <View className="mt-5 space-y-3">
            <Text className="text-now text-white text-sm font-semibold">
              - Unlock all courses
            </Text>
            <Text className="text-now text-white text-sm font-semibold">
              - Retake quizzes multiple times
            </Text>
            <Text className="text-now text-white text-sm font-semibold">
              - Access professional certificate on completion
            </Text>
            <Text className="text-now text-white text-sm font-semibold">
              - Participate in challenges
            </Text>
            <Text className="text-now text-white text-sm font-semibold">
              - Win amazing prices
            </Text>
            <Text className="text-now text-white text-sm font-semibold">
              - Family plan (up to 6 members)
            </Text>
          </View>

          <View className="flex mt-10">
            <PayWithFlutterwave
              onRedirect={handleOnRedirect}
              options={{
                amount: getAmount(
                  activeTab,
                  authState.user?.countryOfResidence,
                ),
                currency:
                  authState.user?.countryOfResidence === 'Nigeria'
                    ? 'NGN'
                    : 'USD',
                payment_options: 'card',
                tx_ref: generateTransactionRef(12),
                authorization:
                  'FLWPUBK_TEST-5e2bdff49601123329fe2c825dda2b1a-X',
                payment_plan: activeTab === 'yearly' ? 62549 : 62549,
                customer: {
                  email: authState.user?.email,
                },
              }}
              customButton={props => {
                return (
                  <TouchableOpacity
                    className="bg-white text-center rounded-md p-3 mt-2 disabled:opacity-50"
                    onPress={() => {
                      setIsBusy(true);
                      props.onPress();
                    }}
                    isBusy={isBusy}
                    disabled={props.disabled}>
                    <Text className="text-primary font-now font-bold text-center">
                      {isBusy ? 'Processing...' : 'Go Pro'}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />

            <Pressable className="p-4" onPress={toggleModal}>
              <Text className="text-gray-100 font-now text-center text-xs">
                Continue using free
              </Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    )
  );
};

export default PaymentModal;
