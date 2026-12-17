// Jest stand-in for react-native-gesture-handler/ReanimatedSwipeable, which needs the native
// gesture module. It renders the row and its right actions, keeps every prop on the View (so
// `fireEvent(swipeable, 'swipeableOpen')` works) and adds a `testSwipeLeft(dx)` event that drags
// the row `dx` dp to the left and releases it: it opens when `dx` passes `rightThreshold`.
import { useEffect, useImperativeHandle, useState, type ReactNode, type Ref } from 'react';
import { View } from 'react-native';

type Methods = {
  close: () => void;
  openLeft: () => void;
  openRight: () => void;
  reset: () => void;
};
type Progress = { value: number; get: () => number };

type Props = {
  ref?: Ref<Methods>;
  children?: ReactNode;
  rightThreshold?: number;
  onSwipeableOpen?: (direction: 'left' | 'right') => void;
  onSwipeableOpenStartDrag?: (direction: 'left' | 'right') => void;
  renderRightActions?: (progress: Progress, translation: Progress, methods: Methods) => ReactNode;
  [key: string]: unknown;
};

const noop = () => undefined;
const methods: Methods = { close: noop, openLeft: noop, openRight: noop, reset: noop };

function ReanimatedSwipeable({ ref, children, renderRightActions, ...props }: Props) {
  const [drag, setDrag] = useState<number | null>(null);
  useImperativeHandle(ref, () => ({ ...methods, reset: () => setDrag(null) }));
  const { rightThreshold = 0, onSwipeableOpen, onSwipeableOpenStartDrag } = props;
  const offset = -(drag ?? 0);
  const translation = { value: offset, get: () => offset };
  const progress = drag === null ? 0 : 1;

  // Opens after the render that ran the reactions on the new translation, once per drag.
  useEffect(() => {
    if (drag !== null && drag > rightThreshold) onSwipeableOpen?.('left');
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per drag, not per render
  }, [drag]);

  return (
    <View
      {...props}
      // @ts-expect-error test-only event
      onTestSwipeLeft={(dx: number) => {
        onSwipeableOpenStartDrag?.('left');
        setDrag(dx);
      }}
    >
      {children}
      {renderRightActions?.({ value: progress, get: () => progress }, translation, methods)}
    </View>
  );
}

module.exports = { __esModule: true, default: ReanimatedSwipeable };
