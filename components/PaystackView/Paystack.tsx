import React from 'react';
import {ActivityIndicator, Modal, View} from 'react-native';
import {WebView, WebViewNavigation} from 'react-native-webview';
import {Colors} from '../../theme/shared';
import {useAxios} from '../../content/AxiosContext';
import {useAuth} from '../../content/AuthContext';

import Toast from 'react-native-simple-toast';

const SUCCESS_URL = 'https://www.learnpally.com/payment/callback';
const CANCEL_URL = 'https://www.learnpally.com/payment/cancel';

const PaystackView = ({url, closePayment, setLink}) => {
  const {authAxios} = useAxios();
  const {setUser} = useAuth();
  const [isLoading, setisLoading] = React.useState(true);

  // https://www.learnpally.com/payment/callback?trxref=8v8gx6a9cb&reference=8v8gx6a9cb

  const onNavigationStateChange = async (state: WebViewNavigation) => {
    const {url} = state;

    const urlParts = url.split('?');
    console.log(url);
    const urlParams = new URLSearchParams(urlParts[1]);
    console.log(urlParams);

    if (urlParts[0] === SUCCESS_URL) {
      // handle success
      console.log('HANDLE SUCCESS');
      const ref = urlParts[1].split('=')[1].split('&')[0];
      const req = await authAxios?.post(`payment/verify-gopro/${ref}`);
      const newUser = req?.data?.data.user;
      setUser(newUser);
      Toast.show('Welcome to the GoPro family', Toast.LONG);

      setLink(null);
      closePayment();
    }

    if (url === CANCEL_URL) {
      // handle cancel
      console.log('HANDLE CANCEL');
      Toast.show('Unable to complete upgrade', Toast.LONG);
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={true}
      onRequestClose={() => setshowModal(false)}>
      <WebView
        source={{uri: url}}
        onLoadStart={() => setisLoading(true)}
        onLoadEnd={() => setisLoading(false)}
        onNavigationStateChange={onNavigationStateChange}
      />
      {isLoading && (
        <View className="absolute top-6 left-[50%] -translate-x-[-50%]">
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      )}
    </Modal>
  );
};

export default PaystackView;
