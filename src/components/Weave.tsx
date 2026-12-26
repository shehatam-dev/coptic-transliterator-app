// A strip of woven border, the studio site's (nayrouz-studio-site
// assets/img/weave.svg, one repeat of the cloth): decorative only.
import { useId } from 'react';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';

import { colors } from '@/lib/theme';

// One repeat is 70 by 72; it is drawn at a quarter, so the strip stands 18 high.
const REPEAT =
  'M0.4 0h6.2v5.4h-6.2zM0.4 6h6.2v5.4h-6.2zM0.4 12h6.2v5.4h-6.2zM0.4 54h6.2v5.4h-6.2zM0.4 60h6.2v5.4h-6.2zM0.4 66h6.2v5.4h-6.2zM7.4 0h6.2v5.4h-6.2zM7.4 30h6.2v5.4h-6.2zM7.4 36h6.2v5.4h-6.2zM7.4 66h6.2v5.4h-6.2zM14.4 24h6.2v5.4h-6.2zM14.4 30h6.2v5.4h-6.2zM14.4 36h6.2v5.4h-6.2zM14.4 42h6.2v5.4h-6.2zM21.4 18h6.2v5.4h-6.2zM21.4 24h6.2v5.4h-6.2zM21.4 42h6.2v5.4h-6.2zM21.4 48h6.2v5.4h-6.2zM28.4 6h6.2v5.4h-6.2zM28.4 12h6.2v5.4h-6.2zM28.4 18h6.2v5.4h-6.2zM28.4 30h6.2v5.4h-6.2zM28.4 36h6.2v5.4h-6.2zM28.4 48h6.2v5.4h-6.2zM28.4 54h6.2v5.4h-6.2zM28.4 60h6.2v5.4h-6.2zM35.4 0h6.2v5.4h-6.2zM35.4 6h6.2v5.4h-6.2zM35.4 24h6.2v5.4h-6.2zM35.4 30h6.2v5.4h-6.2zM35.4 36h6.2v5.4h-6.2zM35.4 42h6.2v5.4h-6.2zM35.4 60h6.2v5.4h-6.2zM35.4 66h6.2v5.4h-6.2zM42.4 6h6.2v5.4h-6.2zM42.4 12h6.2v5.4h-6.2zM42.4 18h6.2v5.4h-6.2zM42.4 30h6.2v5.4h-6.2zM42.4 36h6.2v5.4h-6.2zM42.4 48h6.2v5.4h-6.2zM42.4 54h6.2v5.4h-6.2zM42.4 60h6.2v5.4h-6.2zM49.4 18h6.2v5.4h-6.2zM49.4 24h6.2v5.4h-6.2zM49.4 42h6.2v5.4h-6.2zM49.4 48h6.2v5.4h-6.2zM56.4 24h6.2v5.4h-6.2zM56.4 30h6.2v5.4h-6.2zM56.4 36h6.2v5.4h-6.2zM56.4 42h6.2v5.4h-6.2zM63.4 0h6.2v5.4h-6.2zM63.4 30h6.2v5.4h-6.2zM63.4 36h6.2v5.4h-6.2zM63.4 66h6.2v5.4h-6.2z';

export function Weave() {
  // Every tab mounts its own, so the pattern's id must be unique on the page.
  const id = `weave-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <Svg width="100%" height={18} pointerEvents="none" aria-hidden>
      <Defs>
        <Pattern id={id} width={70} height={72} patternUnits="userSpaceOnUse" patternTransform="scale(0.25)">
          <Path d={REPEAT} fill={colors.weave} />
        </Pattern>
      </Defs>
      <Rect width="100%" height={18} fill={`url(#${id})`} />
    </Svg>
  );
}
