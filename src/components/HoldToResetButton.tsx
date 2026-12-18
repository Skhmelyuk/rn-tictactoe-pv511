import { ThemeColors, useTheme } from "@/context/ThemeContext";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useLongPressGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

interface HoldToResetButtonProps {
  onConfirmReset: () => void;
}

export function HoldToResetButton({ onConfirmReset }: HoldToResetButtonProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const scale = useSharedValue(1);
  const progress = useSharedValue(0);

  // КРОК 1: Налаштовуємо утримання пальця на 1200 мс через v3-хук
  const longPressGesture = useLongPressGesture({
    minDuration: 1200,
    onBegin: () => {
      // Щойно палець торкнувся кнопки — починаємо заповнення прогресу
      scale.value = withTiming(0.95, { duration: 1200 });
      progress.value = withTiming(1, { duration: 1200 });
    },
    onActivate: () => {
      // 1.2 сек успішно витримано: легкий відскік та виклик скидання
      scale.value = withSpring(1.04);
      scheduleOnRN(onConfirmReset);
    },
    onFinalize: () => {
      // Якщо палець відпустили завчасно або дія завершилась — скидаємо індикатор
      scale.value = withSpring(1);
      progress.value = withTiming(0, { duration: 200 });
    },
  });

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <GestureDetector gesture={longPressGesture}>
      <Animated.View style={[styles.button, animatedButtonStyle]}>
        {/* Внутрішня смуга прогресу утримання */}
        <Animated.View style={[styles.progressFill, animatedProgressStyle]} />

        <View style={styles.contentRow}>
          <MaterialIcons name="delete-outline" size={20} color="#FFFFFF" />
          <Text style={styles.buttonText}>
            Утримуйте для очищення статистики
          </Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    button: {
      width: "100%",
      height: 48,
      borderRadius: 10,
      backgroundColor: colors.danger,
      justifyContent: "center",
      alignItems: "center",
      overflow: "hidden",
      position: "relative",
    },
    progressFill: {
      position: "absolute",
      left: 0,
      top: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.28)",
    },
    contentRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      zIndex: 1,
    },
    buttonText: {
      color: "#FFFFFF",
      fontSize: 15,
      fontWeight: "600",
    },
  });
