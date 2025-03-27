import axios, {AxiosInstance} from 'axios';
import React, {useContext} from 'react';
import {logger} from 'react-native-logs';
import {Platform} from 'react-native';
import {AuthContext} from './AuthContext';
import useMixpanel from '../hooks/useMixpanel';

var log = logger.createLogger();

interface AxiosContextProps {
  authAxios: AxiosInstance | undefined;
  nonAuthAxios: AxiosInstance | undefined;
}

const AxiosContext = React.createContext<AxiosContextProps>({
  authAxios: undefined,
  nonAuthAxios: undefined,
});
const {Provider} = AxiosContext;

// const isDEV = process.env.NODE_ENV === 'development';
const isDEV = false;

// let devUrl =
//   Platform.OS === 'android'
//     ? 'http://10.0.2.2:3000/api/'
//     : 'http://localhost:3000/api/';
let devUrl = 'http://localhost:3000/api/';

const URL = isDEV ? devUrl : 'https://mapi.learnpally.com/api/';

const AxiosProvider = ({children}: {children: React.ReactNode}) => {
  const authContext = useContext(AuthContext);
  const mixpanel = useMixpanel();

  const authAxios = axios.create({
    baseURL: URL,
    timeout: 5000,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  const nonAuthAxios = axios.create({
    baseURL: URL,
    timeout: 5000,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  authAxios.interceptors.request.use(
    async config => {
      log.info(`Making request to ${config.url}`);
      const token = authContext.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    error => {
      return Promise.reject(error);
    },
  );

  authAxios.interceptors.response.use(
    config => {
      return config;
    },
    error => {
      console.log('Error from AxiosContext', error);
      if (
        error?.response?.status === 401 &&
        error?.response?.data?.data?.message === 'Access denied'
      ) {
        mixpanel.track('logout', {
          platform: Platform.OS,
        });
        mixpanel.reset();
        authContext.logout();
      } else if (error.message === 'Network Error') {
        console.log('Network Error');

        mixpanel.reset();
        authContext.logout();
        return;
      }
      return Promise.reject(error);
    },
  );

  return (
    <Provider
      value={{
        authAxios,
        nonAuthAxios,
      }}>
      {children}
    </Provider>
  );
};

export const useAxios = () => {
  const context = useContext(AxiosContext);
  if (context === undefined) {
    throw new Error('useAxios must be used within a AxiosProvider');
  }
  return context;
};

export {AxiosContext, AxiosProvider};
