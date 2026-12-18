import { ThemeColors, useTheme } from "@/context/ThemeContext";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import Animated, {
  clamp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

interface InteractiveBoardPreviewProps {
  board: (string | null)[];
  winningCombination?: number[];
}

export function InteractiveBoardPreview({
  board,
  winningCombination = [],
}: InteractiveBoardPreviewProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  // Жест 1: Переміщення (активне, коли дошка збільшена)
  const panGesture = usePanGesture({
    onActivate: () => {
      startX.value = translateX.value;
      startY.value = translateY.value;
    },
    onUpdate: (event) => {
      if (scale.value > 1) {
        translateX.value = startX.value + event.translationX;
        translateY.value = startY.value + event.translationY;
      }
    },
  });

  // Жест 2: Масштабування двома пальцями
  const pinchGesture = usePinchGesture({
    onUpdate: (event) => {
      scale.value = clamp(savedScale.value * event.scale, 0.9, 2.5);
    },
    onDeactivate: () => {
      savedScale.value = scale.value;

      if (scale.value <= 1.1) {
        scale.value = withSpring(1);
        savedScale.value = 1;
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    },
  });

  const composedGesture = useSimultaneousGestures(panGesture, pinchGesture);

  const animatedBoardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <GestureDetector gesture={composedGesture}>
      <View style={styles.gestureArea}>
        <Text style={styles.hint}>
          Зумуйте двома пальцями та переміщуйте дошку
        </Text>

        <Animated.View style={[styles.board, animatedBoardStyle]}>
          {board.map((cell, index) => {
            const isWin = winningCombination.includes(index);
            return (
              <View
                key={index}
                style={[styles.cell, isWin && styles.winnerCell]}
              >
                <Text
                  style={[
                    styles.cellText,
                    cell === "X" && { color: colors.xMark },
                    cell === "O" && { color: colors.oMark },
                    isWin && { color: "#FFFFFF" },
                  ]}
                >
                  {cell}
                </Text>
              </View>
            );
          })}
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
    board: {
      width: 240,
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      padding: 12,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cell: {
      width: 66,
      height: 66,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.bg,
      justifyContent: "center",
      alignItems: "center",
    },
    winnerCell: {
      backgroundColor: colors.winnerBg,
      borderColor: colors.winnerBorder,
    },
    cellText: {
      fontSize: 28,
      fontWeight: "900",
    },
  });
