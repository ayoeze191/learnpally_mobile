import 'react-native-gesture-handler';
import React from 'react';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

import NavigationIndex from './navigation';
import {AuthProvider} from './content/AuthContext';
import {AxiosProvider} from './content/AxiosContext';
import PaymentModal from './components/Payment';
import GlobalLoader from './components/GlobalLoader';

function App(): React.JSX.Element {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <AuthProvider>
        <AxiosProvider>
          <NavigationIndex />
          <PaymentModal />
          <GlobalLoader />
        </AxiosProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

export default App;
