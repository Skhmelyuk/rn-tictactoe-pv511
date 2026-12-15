import { StyleSheet, Text } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { ThemeColors, useTheme } from "@/context/ThemeContext";

interface TitleGameProps {
  title: string;
}

export function TitleGame({ title }: TitleGameProps) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  return (
    <Text style={styles.title}>
      {title}
      <MaterialIcons name="emoji-nature" size={24} color="red" />
    </Text>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    title: {
      color: colors.text,
      marginBottom: 20,
      fontSize: 24,
      fontWeight: "bold",
      textTransform: "uppercase",
      letterSpacing: 2,
      textAlign: "center",
    },
  });
