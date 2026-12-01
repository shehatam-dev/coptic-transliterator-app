// The Coptic cross of Nayrouz Studio, outlined, drawn from the same geometry as
// public/share/cross.svg (and church-live-captions' cross.svg), so it tints
// with `color` and needs no file on any platform. Decorative: always hidden
// from screen readers.
import { View } from 'react-native';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';

const CIRCLES: [number, number][] = [
  [100, 177.5], [76.5, 167.2], [123.5, 167.2], [22.5, 100], [32.8, 76.5], [32.8, 123.5],
  [100, 22.5], [123.5, 32.8], [76.5, 32.8], [177.5, 100], [167.2, 123.5], [167.2, 76.5],
];

const POLYGONS = [
  '85.3,100.0 72.4,164.4 127.6,164.4 114.7,100.0',
  '93.4,129.4 84.8,158.0 115.2,158.0 106.6,129.4',
  '100.0,85.3 35.6,72.4 35.6,127.6 100.0,114.7',
  '70.6,93.4 42.0,84.8 42.0,115.2 70.6,106.6',
  '114.7,100.0 127.6,35.6 72.4,35.6 85.3,100.0',
  '106.6,70.6 115.2,42.0 84.8,42.0 93.4,70.6',
  '100.0,114.7 164.4,127.6 164.4,72.4 100.0,85.3',
  '129.4,106.6 158.0,115.2 158.0,84.8 129.4,93.4',
];

export function Cross({ size, color, strokeWidth = 6 }: { size: number; color: string; strokeWidth?: number }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      <Svg width={size} height={size} viewBox="0 0 200 200" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round">
        {CIRCLES.map(([cx, cy]) => (
          <Circle key={`${cx},${cy}`} cx={cx} cy={cy} r={13.8} />
        ))}
        {POLYGONS.map((p) => (
          <Polygon key={p} points={p} />
        ))}
        <Circle cx={100} cy={100} r={24.8} />
        <Circle cx={100} cy={100} r={17.5} />
        <Path d="M96.78 89.88h6.44v6.89h6.89v6.44h-6.89v6.89h-6.44v-6.89h-6.89v-6.44h6.89z" />
      </Svg>
    </View>
  );
}
