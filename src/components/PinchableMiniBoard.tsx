import { MiniBoard } from "@/components/MiniBoard";
import { ThemeColors, useTheme } from "@/context/ThemeContext";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePinchGesture } from "react-native-gesture-handler";
import Animated, {
  clamp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

interface PinchableMiniBoardProps {
  board: (string | null)[];
  winningCombination?: number[];
}

export function PinchableMiniBoard({
  board,
  winningCombination,
}: PinchableMiniBoardProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  // КРОК 1: Налаштовуємо жест Pinch (від 1.0x до 3.0x) через v3-хук
  const pinchGesture = usePinchGesture({
    onUpdate: (event) => {
      scale.value = clamp(savedScale.value * event.scale, 1, 3);
    },
    onDeactivate: () => {
      savedScale.value = scale.value;

      // Якщо зменшили майже до початкового розміру — повертаємо в 1.0x
      if (scale.value < 1.15) {
        scale.value = withSpring(1);
        savedScale.value = 1;
      }
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={pinchGesture}>
      <View style={styles.gestureArea}>
        <Text style={styles.hint}>
          Розведіть два пальці будь-де на екрані для збільшення
        </Text>

        <Animated.View style={[styles.boardBox, animatedStyle]}>
          <MiniBoard board={board} winningCombination={winningCombination} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    gestureArea: {
      flex: 1,
      width: "100%",
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.bg,
      gap: 24,
      paddingHorizontal: 20,
    },
    hint: {
      fontSize: 13,
      color: colors.textMuted,
      textAlign: "center",
    },
    boardBox: {
      padding: 12,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
  });
