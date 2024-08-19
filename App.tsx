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
import {CustomToaster} from './components/CustomToastComponent';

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
            <CustomToaster useSafeArea={true} displayFromBottom={true} />
          </AxiosProvider>
        </AuthProvider>
      </ToastProvider>
    </GestureHandlerRootView>
  );
}

export default App;
