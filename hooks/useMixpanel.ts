import {Mixpanel} from 'mixpanel-react-native';
import {useMemo} from 'react';

const useMixpanel = () => {
  const trackAutomaticEvents = false;
  const mixpanel = useMemo(
    () =>
      new Mixpanel('9269cfd4ea2d873b1ff38b0796f359a9', trackAutomaticEvents),
    [trackAutomaticEvents],
  );

  if (process.env.NODE_ENV !== 'development') {
    mixpanel.init();
  }

  return mixpanel;
};

export default useMixpanel;
