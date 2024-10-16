import * as React from 'react';
import Svg, {Path} from 'react-native-svg';

interface IconProps {
  fill?: string;
  outlineFill?: string;
}

export const UserUp20 = ({fill = '#744F87'}: IconProps) => (
  <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
    <Path
      d="M13.334 15l2.5-2.5m0 0l2.5 2.5m-2.5-2.5v5M12.917 2.742a3.334 3.334 0 010 6.182M10 12.5H6.667c-1.553 0-2.33 0-2.942.254a3.333 3.333 0 00-1.804 1.804c-.254.612-.254 1.389-.254 2.942M11.25 5.833a3.333 3.333 0 11-6.666 0 3.333 3.333 0 016.666 0z"
      stroke={fill}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
