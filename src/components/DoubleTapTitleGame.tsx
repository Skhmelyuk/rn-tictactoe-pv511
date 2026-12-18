import { StyleSheet, Text, View } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { ThemeColors, useTheme } from "@/context/ThemeContext";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from "react-native-reanimated";
import { GestureDetector, useTapGesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";

interface TitleGameProps {
  title: string;
}

export function DoubleTapTitleGame({ title }: TitleGameProps) {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const styles = createStyles(colors);

  const iconScale = useSharedValue(1);

  const doubleTapGesture = useTapGesture({
    numberOfTaps: 2,
    maxDuration: 250,
    onActivate: (event) => {
      iconScale.value = withSequence(
        withSpring(1.4, { damping: 8, stiffness: 280 }),
        withSpring(1, { damping: 12, stiffness: 200 }),
      );

      scheduleOnRN(toggleTheme);
    },
  });

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  return (
    <GestureDetector gesture={doubleTapGesture}>
      <View style={styles.wrapper}>
        <Text style={styles.title}>{title}</Text>
        <Animated.View style={animStyle}>
          <MaterialIcons
            name={isDarkMode ? "dark-mode" : "light-mode"}
            size={24}
            color={isDarkMode ? "#fbbf24" : "#f59e0b"}
          />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    title: {
      color: colors.text,
      fontSize: 18,
      fontWeight: "bold",
      textTransform: "uppercase",
      letterSpacing: 2,
      textAlign: "center",
    },
    wrapper: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginBottom: 20,
    },
  });
