import { Cell } from "@/components/Cell";
import { DraggableStatus } from "@/components/DraggableStatus";
import { ThemeColors, useTheme } from "@/context/ThemeContext";
import { BoardState, Player } from "@/types";
import { checkWinner } from "@/utils";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { api } from "../../../convex/_generated/api";
import { DoubleTapTitleGame } from "@/components/DoubleTapTitleGame";

export default function GameScreen() {
  const [cells, setCells] = useState<BoardState>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");

  const recordGame = useMutation(api.games.recordGame);

  const { colors } = useTheme();
  const styles = createStyles(colors);

  const gameRecordedRef = useRef(false);

  const buttonScale = useSharedValue(1);
  const iconRotation = useSharedValue(0);

  const winnerResult = checkWinner(cells);
  const winner = winnerResult ? winnerResult.winner : null;
  const winnerCombination = winnerResult ? winnerResult.combination : [];
  const isDraw = !winner && cells.every((cell) => cell != null);

  useEffect(() => {
    if (winner && !gameRecordedRef.current) {
      recordGame({
        winner,
        board: cells,
        winningCombination: winnerCombination,
      });
      gameRecordedRef.current = true;
    } else if (isDraw && !gameRecordedRef.current) {
      recordGame({
        winner: "DRAW",
        board: cells,
      });
      gameRecordedRef.current = true;
    }
  }, [winner, isDraw, cells, winnerCombination, recordGame]);

  const handleCellClick = (index: number): void => {
    if (cells[index] || winner || isDraw) {
      return;
    }

    const newCells = [...cells];
    newCells[index] = currentPlayer;
    setCells(newCells);
    setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
  };

  const handleReset = () => {
    iconRotation.value = 0;
    iconRotation.value = withTiming(1, {
      duration: 450,
      easing: Easing.out(Easing.cubic),
    });

    setCells(Array(9).fill(null));
    gameRecordedRef.current = false;
    if (winner) {
      setCurrentPlayer(winner === "X" ? "O" : "X");
    }
  };

  const handleResetPressIn = () => {
    buttonScale.value = withSpring(0.93, { damping: 12, stiffness: 250 });
  };

  const handleResetPressOut = () => {
    buttonScale.value = withSpring(1, { damping: 10, stiffness: 180 });
  };

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const animatedIconStyle = useAnimatedStyle(() => {
    const degrees = interpolate(iconRotation.value, [0, 1], [0, -360]);
    return {
      transform: [{ rotate: `${degrees}deg` }],
    };
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.game}>
        <DoubleTapTitleGame title="Гра хрестики нулики" />
        <DraggableStatus
          player={currentPlayer}
          winner={winner}
          isDraw={isDraw}
        />
        <View style={styles.board}>
          {cells.map((cell, index) => (
            <Cell
              value={cell}
              key={index}
              onCellClick={() => handleCellClick(index)}
              isWinner={winnerCombination.includes(index)}
            />
          ))}
        </View>
        <Pressable
          onPress={handleReset}
          onPressIn={handleResetPressIn}
          onPressOut={handleResetPressOut}
        >
          <Animated.View style={[styles.resetButton, animatedButtonStyle]}>
            <Animated.View style={animatedIconStyle}>
              <MaterialIcons name="replay" size={20} color="#FFFFFF" />
            </Animated.View>
            <Text style={styles.resetText}>Скинути гру</Text>
          </Animated.View>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
      justifyContent: "center",
      alignItems: "center",
    },
    game: {
      alignItems: "center",
      justifyContent: "center",
    },
    board: {
      width: 290,
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      gap: 10,
      marginVertical: 10,
    },
    resetButton: {
      marginTop: 20,
      paddingVertical: 12,
      paddingHorizontal: 24,
      backgroundColor: colors.primary,
      borderRadius: 8,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    resetText: {
      color: "#FFFFFF",
      fontSize: 16,
      fontWeight: "600",
      textAlign: "center",
    },
  });
