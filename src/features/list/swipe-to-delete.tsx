import { Trash2 } from 'lucide-react-native';
import { useEffect, useRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import { useAnimatedReaction, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { colors, layout, stateColors } from '@/ui/tokens';

/** Width of the revealed delete area. */
const ACTION_WIDTH = 88;
/** Dragging past this fraction of the row width deletes on release, without a tap. */
const FULL_SWIPE_FRACTION = 0.5;

type SwipeToDeleteProps = {
  onDelete: () => void;
  /** Label of the revealed delete area ("Excluir"). */
  deleteLabel: string;
  testID: string;
  children: ReactNode;
};

/**
 * UC03 gesture: the row slides from right to left only, revealing a delete area in the danger
 * color. A full swipe deletes on release; a shorter one leaves the area open to be tapped.
 * Swiping right does nothing (there are no left actions).
 */
export function SwipeToDelete({ onDelete, deleteLabel, testID, children }: SwipeToDeleteProps) {
  const rowWidth = useRef(0);
  /** Farthest the row was dragged to the left in this gesture (dp, positive). */
  const maxDrag = useSharedValue(0);
  const swipeable = useRef<SwipeableMethods>(null);

  // FlashList recycles rows: a row reused for another item must not stay open.
  useEffect(() => {
    swipeable.current?.reset();
  }, [testID]);

  const remove = () => {
    swipeable.current?.reset();
    onDelete();
  };

  const onLayout = (event: LayoutChangeEvent) => {
    rowWidth.current = event.nativeEvent.layout.width;
  };

  return (
    <ReanimatedSwipeable
      ref={swipeable}
      testID={testID}
      friction={1}
      rightThreshold={ACTION_WIDTH / 2}
      overshootRight
      containerStyle={styles.container}
      childrenContainerStyle={styles.row}
      onSwipeableOpenStartDrag={() => {
        maxDrag.set(0);
      }}
      onSwipeableOpen={() => {
        const isFullSwipe =
          rowWidth.current > 0 && maxDrag.get() >= rowWidth.current * FULL_SWIPE_FRACTION;
        if (isFullSwipe) remove();
      }}
      onSwipeableClose={() => {
        maxDrag.set(0);
      }}
      renderRightActions={(_progress, translation) => (
        <DeleteAction
          translation={translation}
          maxDrag={maxDrag}
          label={deleteLabel}
          onPress={remove}
          testID={`${testID}-delete`}
        />
      )}
    >
      <View onLayout={onLayout}>{children}</View>
    </ReanimatedSwipeable>
  );
}

type DeleteActionProps = {
  translation: SharedValue<number>;
  maxDrag: SharedValue<number>;
  label: string;
  onPress: () => void;
  testID: string;
};

function DeleteAction({ translation, maxDrag, label, onPress, testID }: DeleteActionProps) {
  useAnimatedReaction(
    () => -translation.get(),
    (drag) => {
      if (drag > maxDrag.get()) maxDrag.set(drag);
    },
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.action}
      testID={testID}
    >
      <Trash2
        color={colors.onPrimary}
        size={layout.iconSize}
        strokeWidth={layout.iconStrokeWidth}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The danger color sits behind the row, so it also fills the space while overshooting.
  container: { backgroundColor: stateColors.danger.text },
  row: { backgroundColor: colors.background },
  action: { width: ACTION_WIDTH, alignItems: 'center', justifyContent: 'center' },
});
