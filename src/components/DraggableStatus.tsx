import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { ThemeColors, useTheme } from "@/context/ThemeContext";
import type { CellValue, Player } from "../types";

interface DraggableStatusProps {
  player: Player;
  winner: CellValue;
  isDraw: boolean;
}

export function DraggableStatus({
  player,
  winner,
  isDraw,
}: DraggableStatusProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  // Анімація появи (Fade-in + Slide-up)
  const entryOpacity = useSharedValue(0);
  const entryTranslateY = useSharedValue(12);

  // Жест перетягування (Drag & Spring back)
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const dragScale = useSharedValue(1);

  useEffect(() => {
    entryOpacity.value = 0;
    entryTranslateY.value = 12;

    entryOpacity.value = withTiming(1, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
    entryTranslateY.value = withTiming(0, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
  }, [player, winner, isDraw, entryOpacity, entryTranslateY]);

  const panGesture = usePanGesture({
    maxPointers: 1,
    onActivate: () => {
      dragScale.value = withSpring(1.06);
    },
    onUpdate: (event) => {
      dragX.value = event.translationX;
      dragY.value = event.translationY;
    },
    onFinalize: () => {
      dragX.value = withSpring(0, { damping: 14, stiffness: 150 });
      dragY.value = withSpring(0, { damping: 14, stiffness: 150 });
      dragScale.value = withSpring(1);
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: entryOpacity.value,
    transform: [
      { translateX: dragX.value },
      { translateY: entryTranslateY.value + dragY.value },
      { scale: dragScale.value },
    ],
  }));

  return (
    <View style={styles.wrapper}>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.turn, animatedStyle]}>
          {winner ? (
            <Text style={styles.turnText}>
              Гравець{" "}
              <Text style={winner === "X" ? styles.xMark : styles.oMark}>
                {winner}
              </Text>{" "}
              переміг!
            </Text>
          ) : isDraw ? (
            <Text style={styles.turnText}>Нічия!</Text>
          ) : (
            <Text style={styles.turnText}>
              Хід гравця{" "}
              <Text style={player === "X" ? styles.xMark : styles.oMark}>
                {player}
              </Text>
            </Text>
          )}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      alignItems: "center",
      zIndex: 10,
    },
    turn: {
      marginBottom: 20,
      paddingVertical: 10,
      paddingHorizontal: 20,
      backgroundColor: colors.surface,
      borderRadius: 30,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 15,
      elevation: 3,
      alignSelf: "center",
    },
    turnText: {
      fontSize: 18,
      fontWeight: "500",
      color: colors.text,
    },
    xMark: {
      color: colors.xMark,
      fontWeight: "bold",
    },
    oMark: {
      color: colors.oMark,
      fontWeight: "bold",
    },
  });
