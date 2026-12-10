import { Pressable, StyleSheet, Text } from "react-native";
import type { CellValue } from "../types";

interface CellProps {
  value: CellValue;
  onCellClick: () => void;
  isWinner: boolean;
}

export function Cell({ value, onCellClick, isWinner }: CellProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.cell,
        isWinner && styles.winner,
        pressed && styles.pressed,
      ]}
      onPress={onCellClick}
    >
      <Text
        style={[
          styles.cellText,
          value == "X" ? styles.xMark : styles.oMark,
          isWinner && styles.winnerText,
        ]}
      >
        {value}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    backgroundColor: "white",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    justifyContent: "center",
    alignItems: "center",
    width: 90,
    height: 90,
  },
  cellText: {
    fontSize: 40,
    fontWeight: "bold",
  },
  xMark: {
    color: "#e74c3c",
    fontWeight: 500,
  },
  oMark: {
    color: "#3498db",
    fontWeight: 500,
  },
  winner: {
    backgroundColor: "#27ae60",
    color: "white",
    borderColor: "#27ae60",
    borderWidth: 2,
  },
  winnerText: {
    color: "white",
  },
  pressed: {
    opacity: 0.85,
    transform: [
      {
        scale: 0.96,
      },
    ],
  },
});
