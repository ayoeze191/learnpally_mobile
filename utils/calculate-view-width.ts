import {Dimensions} from 'react-native';

const calculateViewWidth = (boxWidth: number): number => {
  const designWidth = 426;
  const deviceWidth = Dimensions.get('window').width;

  const ratio = boxWidth / designWidth;

  return deviceWidth * ratio;
};

export default calculateViewWidth;
