import 'react-native-gesture-handler';
import React from 'react';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {ToastProvider} from 'react-native-toast-notifications';
import {initialize, LogLevel} from 'react-native-clarity';
import NavigationIndex from './navigation';
import {AuthProvider} from './content/AuthContext';
import {AxiosProvider} from './content/AxiosContext';
// import PaymentModal from './components/Payment';
import GlobalLoader from './components/GlobalLoader';
import {Platform} from 'react-native';

import './global.css';

import Toast from 'react-native-toast-message';
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'https://a75959fc4650f7eba9ae9f2be14fdd9a@o4504244739899392.ingest.us.sentry.io/4508303248457728',

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // enableSpotlight: __DEV__,
});

const clarityConfig = {
  logLevel: LogLevel.Verbose,
  allowMeteredNetworkUsage: true,
};

const isDEV = process.env.NODE_ENV === 'development';
if (!isDEV && Platform.OS === 'android') {
  initialize('m8pqn0nmm9', clarityConfig);
}

function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <ToastProvider placement="top" animationType="slide-in">
        <AuthProvider>
          <AxiosProvider>
            <NavigationIndex />
            <GlobalLoader />
            <Toast />
          </AxiosProvider>
        </AuthProvider>
      </ToastProvider>
    </GestureHandlerRootView>
  );
}

export default App;
