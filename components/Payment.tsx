/* eslint-disable react/no-unstable-nested-components */
import React, {useState} from 'react';
import {Pressable, Image, TouchableOpacity} from 'react-native';
import {Text} from 'react-native';
import {View} from 'react-native';
import usePaymentStore from '../state/paymentStore';
import {BackHandler} from 'react-native';
import {useAuth} from '../content/AuthContext';
import mathBackground from '../assets/images/mathBackground.png';
import {useAxios} from '../content/AxiosContext';
import PaystackView from './PaystackView/Paystack';

const PaymentModal = () => {
  const {authAxios} = useAxios();
  const {authState, setUser} = useAuth();
  const isVisible = usePaymentStore(state => state.isModalVisible);
  const toggleModal = usePaymentStore(state => state.toggleModalVisible);
  const [activeTab, setActiveTab] = useState<'yearly' | 'monthly'>('yearly');
  const [isInit, setIsInit] = useState(false);
  const [paymentURL, setPaymentURL] = useState(null);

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

  const initPayment = async () => {
    setIsInit(true);
    try {
      const req = await authAxios?.post('/payment/init-gopro', {
        plan: {
          type: activeTab,
        },
      });
      const data = req?.data.data;
      setPaymentURL(data.authorization_url);
      setIsInit(false);
    } catch (error) {
      console.log(error);
      setIsInit(false);
    }
  };

  return (
    isVisible && (
      <>
        {paymentURL !== null && (
          <PaystackView
            url={paymentURL}
            closePayment={toggleModal}
            setLink={() => setPaymentURL(null)}
          />
        )}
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
                  className={`font-dmsans font-semibold text-center ${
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
                  className={`font-dmsans font-semibold text-center ${
                    activeTab === 'monthly' ? 'text-primary' : 'text-white'
                  }`}>
                  Monthly
                </Text>
              </Pressable>
            </View>
            <Text className="font-dmsans font-bold text-white text-2xl mt-5">
              Go Pro!{' '}
              {activeTab === 'yearly'
                ? ` ${
                    authState.user?.countryOfResidence === 'Nigeria'
                      ? '(N7,000/Month)'
                      : '($4.99/Month)'
                  }
            `
                : `${
                    authState.user?.countryOfResidence === 'Nigeria'
                      ? '(N13,900/Month)'
                      : '($9.99/Month)'
                  }
              `}
            </Text>
            <Text className="font-dmsans text-white mt-1 opacity-50">
              You can only enroll in one course, Go pro to unlock amazing
              features
            </Text>
            <View className="mt-5 space-y-3">
              {activeTab === 'yearly' && (
                <Text className="text-now text-white text-sm font-semibold">
                  - 50% discount
                </Text>
              )}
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
              <Text className="text-now text-white text-sm font-semibold">
                - Certificate inclusive
              </Text>
            </View>

            <View className="flex mt-10">
              <TouchableOpacity
                disabled={isInit}
                aria-busy={isInit}
                className="bg-white text-center rounded-md p-3 mt-2 disabled:opacity-50"
                onPress={() => {
                  initPayment();
                }}>
                <Text className="text-primary font-dmsans font-bold text-center">
                  {isInit ? 'Processing...' : 'Go Pro'}
                </Text>
              </TouchableOpacity>

              <Pressable className="p-4" onPress={toggleModal}>
                <Text className="text-gray-100 font-dmsans text-center text-xs">
                  Continue using free
                </Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </>
    )
  );
};

export default PaymentModal;
