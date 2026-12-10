import { StyleSheet, Text } from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

interface TitleGameProps {
  title: string;
}

export function TitleGame({ title }: TitleGameProps) {
  return (
    <Text style={styles.title}>
      {title}
      <MaterialIcons name="emoji-nature" size={24} color="red" />
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    color: "#2c3e50",
    marginBottom: 20,
    fontSize: 24,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 2,
    textAlign: "center",
  },
});
