import { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { ThemeColors, useTheme } from "@/context/ThemeContext";
import type { CellValue, Player } from "../types";
interface StatusProps {
  player: Player;
  winner: CellValue;
  isDraw: boolean;
}

export function Status({ player, winner, isDraw }: StatusProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(12);

  useEffect(() => {
    opacity.value = 0;
    translateY.value = 12;

    opacity.value = withTiming(1, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
    translateY.value = withTiming(0, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
  }, [player, winner, isDraw, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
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
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    turn: {
      marginBottom: 20,
      paddingVertical: 10,
      paddingHorizontal: 20,
      backgroundColor: colors.surface,
      borderRadius: 30,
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
