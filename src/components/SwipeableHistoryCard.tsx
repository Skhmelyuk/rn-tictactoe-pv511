import { MiniBoard } from "@/components/MiniBoard";
import { ThemeColors, useTheme } from "@/context/ThemeContext";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  clamp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

const ACTION_WIDTH = 88;

interface SwipeableHistoryCardProps {
  winner: "X" | "O" | "DRAW";
  timeLabel: string;
  board: (string | null)[];
  winningCombination?: number[];
  onDelete: () => void;
  onPreview?: () => void;
}

export function SwipeableHistoryCard({
  winner,
  timeLabel,
  board,
  winningCombination,
  onDelete,
  onPreview,
}: SwipeableHistoryCardProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);

  // КРОК 1: Налаштовуємо горизонтальний свайп без конфлікту з FlatList
  const panGesture = usePanGesture({
    maxPointers: 1, // Жест працює лише одним пальцем
    activeOffsetX: [-10, 10], // Почати жест тільки при горизонтальному русі
    failOffsetY: [-10, 10], // Віддати керування скролу при вертикальному русі
    onActivate: () => {
      startX.value = translateX.value;
    },
    onUpdate: (event) => {
      // Дозволяємо зсув тільки вліво в межах [-ACTION_WIDTH - 20, 0]
      translateX.value = clamp(
        startX.value + event.translationX,
        -ACTION_WIDTH - 20,
        0,
      );
    },
    onDeactivate: (event) => {
      const shouldOpen =
        !event.canceled &&
        (translateX.value < -ACTION_WIDTH / 2 || event.velocityX < -450);

      translateX.value = withSpring(shouldOpen ? -ACTION_WIDTH : 0, {
        damping: 16,
        stiffness: 180,
      });
    },
  });

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const isDraw = winner === "DRAW";

  return (
    <View style={styles.rowContainer}>
      {/* Задній шар: Кнопка видалення */}
      <View style={styles.hiddenAction}>
        <Pressable
          style={styles.deleteBtn}
          onPress={() => {
            translateX.value = withSpring(0);
            onDelete();
          }}
        >
          <MaterialIcons name="delete-outline" size={22} color="#FFFFFF" />
          <Text style={styles.deleteText}>Видалити</Text>
        </Pressable>
      </View>

      {/* Передній шар: Картка партії */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.card, animatedCardStyle]}>
          <View style={styles.cardLeft}>
            <View style={styles.resultBadge}>
              <Text
                style={[
                  styles.badgeText,
                  winner === "X" && { color: colors.xMark },
                  winner === "O" && { color: colors.oMark },
                  isDraw && { color: colors.draw },
                ]}
              >
                {isDraw ? "=" : winner}
              </Text>
            </View>
            <View>
              <Text style={styles.resultTitle}>
                {isDraw ? "Нічия" : `Перемога ${winner}`}
              </Text>
              <Text style={styles.resultTime}>{timeLabel}</Text>
            </View>
          </View>

          <Pressable
            onPress={onPreview}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MiniBoard board={board} winningCombination={winningCombination} />
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    rowContainer: {
      height: 96,
      borderRadius: 16,
      overflow: "hidden",
      position: "relative",
    },
    hiddenAction: {
      ...StyleSheet.absoluteFill,
      backgroundColor: colors.danger,
      flexDirection: "row",
      justifyContent: "flex-end",
    },
    deleteBtn: {
      width: ACTION_WIDTH,
      justifyContent: "center",
      alignItems: "center",
      gap: 4,
    },
    deleteText: {
      color: "#FFFFFF",
      fontSize: 12,
      fontWeight: "700",
    },
    card: {
      ...StyleSheet.absoluteFill,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    cardLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    resultBadge: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceHighlight,
    },
    badgeText: {
      fontSize: 22,
      fontWeight: "900",
    },
    resultTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
    },
    resultTime: {
      fontSize: 12,
      color: colors.textMuted,
    },
  });
