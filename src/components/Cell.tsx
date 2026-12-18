import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import type { CellValue } from "../types";
import { ThemeColors, useTheme } from "@/context/ThemeContext";

interface CellProps {
  value: CellValue;
  onCellClick: () => void;
  isWinner: boolean;
}

export function Cell({ value, onCellClick, isWinner }: CellProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const markScale = useSharedValue(0);
  const markOpacity = useSharedValue(0);
  const cellScale = useSharedValue(1);

  useEffect(() => {
    if (value) {
      markScale.value = 0.3;
      markOpacity.value = 0;

      markScale.value = withSpring(1, { damping: 10, stiffness: 180 });
      markOpacity.value = withTiming(1, { duration: 200 });
    } else {
      markScale.value = 0;
      markOpacity.value = 0;
    }
  }, [value, markScale, markOpacity]);

  useEffect(() => {
    if (!isWinner) {
      cancelAnimation(cellScale);
      cellScale.value = withTiming(1, { duration: 150 });
      return;
    }

    cellScale.value = withRepeat(
      withSequence(
        withTiming(1.07, { duration: 450 }),
        withTiming(1, { duration: 450 }),
      ),
      -1,
      false,
    );

    return () => {
      cancelAnimation(cellScale);
    };
  }, [isWinner, cellScale]);

  const handlePressIn = () => {
    if (!isWinner && !value) {
      cellScale.value = withSpring(0.93, { damping: 15, stiffness: 300 });
    }
  };

  const handlePressOut = () => {
    if (!isWinner) {
      cellScale.value = withSpring(1, { damping: 12, stiffness: 220 });
    }
  };

  const animatedCellStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cellScale.value }],
  }));

  const animatedMarkStyle = useAnimatedStyle(() => ({
    opacity: markOpacity.value,
    transform: [{ scale: markScale.value }],
  }));

  return (
    <Animated.View style={animatedCellStyle}>
      <Pressable
        style={[styles.cell, isWinner && styles.winnerCell]}
        onPress={onCellClick}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.Text
          style={[
            styles.cellText,
            value == "X" ? styles.xMark : styles.oMark,
            isWinner && styles.winnerText,
            animatedMarkStyle,
          ]}
        >
          {value}
        </Animated.Text>
      </Pressable>
    </Animated.View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    cell: {
      width: 90,
      height: 90,
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 8,
      justifyContent: "center",
      alignItems: "center",
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    winnerCell: {
      backgroundColor: colors.winnerBg,
      borderColor: colors.winnerBorder,
      borderWidth: 2,
    },
    cellText: {
      fontSize: 40,
      fontWeight: "bold",
    },
    xMark: {
      color: colors.xMark,
    },
    oMark: {
      color: colors.oMark,
    },
    winnerText: {
      color: "#FFFFFF",
    },
  });
