import { InteractiveBoardPreview } from "@/components/InteractiveBoardPreview";
import { PinchableMiniBoard } from "@/components/PinchableMiniBoard";
import { SwipeableHistoryCard } from "@/components/SwipeableHistoryCard";
import { useTheme, ThemeColors } from "@/context/ThemeContext";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { api } from "../../../convex/_generated/api";
import { Doc, Id } from "../../../convex/_generated/dataModel";

export default function HistoryScreen() {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [selectedGame, setSelectedGame] = useState<Doc<"games"> | null>(null);
  const [previewMode, setPreviewMode] = useState<"pinch" | "simultaneous">(
    "pinch",
  );

  // Реактивний запит списку ігор
  const games = useQuery(api.games.getRecentGames);
  const deleteGameMutation = useMutation(api.games.deleteGame);
  const clearAllGamesMutation = useMutation(api.games.clearAllGames);

  // Форматування дати та часу
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const day = date.toLocaleDateString("uk-UA", {
      day: "2-digit",
      month: "short",
    });
    const time = date.toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${day}, ${time}`;
  };

  const handleDeleteItem = (id: Id<"games">) => {
    deleteGameMutation({ id });
  };

  const handleClearAll = () => {
    if (!games || games.length === 0) return;

    Alert.alert(
      "Очищення історії:",
      "Ви впевнені, що хочете очистити всю історію зіграних партій?",
      [
        { text: "Скасувати", style: "cancel" },
        {
          text: "Очистити все",
          style: "destructive",
          onPress: () => clearAllGamesMutation(),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Заголовок */}
      <View style={styles.header}>
        <Text style={styles.title}>Історія ігор</Text>
        {games && games.length > 0 && (
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={handleClearAll}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="delete-sweep"
              size={20}
              color={colors.danger}
            />
            <Text style={styles.clearBtnText}>Очистити</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Стан завантаження */}
      {games === undefined ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : games.length === 0 ? (
        /* Стан порожнього списку */
        <View style={styles.centerContainer}>
          <MaterialIcons
            name="history-toggle-off"
            size={64}
            color={colors.textMuted}
          />
          <Text style={styles.emptyTitle}>Історія порожня</Text>
          <Text style={styles.emptySubtitle}>
            Зіграйте свою першу партію, щоб зберегти її тут!
          </Text>
        </View>
      ) : (
        /* Список партій */
        <FlatList
          data={games}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <SwipeableHistoryCard
              board={item.board}
              timeLabel={formatTime(item.createdAt)}
              winner={item.winner}
              winningCombination={item.winningCombination}
              onDelete={() => handleDeleteItem(item._id)}
              onPreview={() => {
                setPreviewMode("pinch");
                setSelectedGame(item);
              }}
            />
          )}
        />
      )}

      {/* Повноекранний перегляд дошки партії (Приклади 4 і 6) */}
      <Modal
        visible={!!selectedGame}
        animationType="fade"
        onRequestClose={() => setSelectedGame(null)}
      >
        <GestureHandlerRootView style={styles.modalRoot}>
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {selectedGame?.winner === "DRAW"
                    ? "Нічия"
                    : `Перемога ${selectedGame?.winner ?? ""}`}
                </Text>
                {selectedGame && (
                  <Text style={styles.modalSubtitle}>
                    {formatTime(selectedGame.createdAt)}
                  </Text>
                )}
              </View>
              <Pressable
                style={styles.closeBtn}
                onPress={() => setSelectedGame(null)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            <View style={styles.modeSwitch}>
              <Pressable
                style={[
                  styles.modeBtn,
                  previewMode === "pinch" && styles.modeBtnActive,
                ]}
                onPress={() => setPreviewMode("pinch")}
              >
                <Text
                  style={[
                    styles.modeBtnText,
                    previewMode === "pinch" && styles.modeBtnTextActive,
                  ]}
                >
                  Pinch
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.modeBtn,
                  previewMode === "simultaneous" && styles.modeBtnActive,
                ]}
                onPress={() => setPreviewMode("simultaneous")}
              >
                <Text
                  style={[
                    styles.modeBtnText,
                    previewMode === "simultaneous" && styles.modeBtnTextActive,
                  ]}
                >
                  Pinch + Pan
                </Text>
              </Pressable>
            </View>

            {selectedGame &&
              (previewMode === "pinch" ? (
                <PinchableMiniBoard
                  board={selectedGame.board}
                  winningCombination={selectedGame.winningCombination}
                />
              ) : (
                <InteractiveBoardPreview
                  board={selectedGame.board}
                  winningCombination={selectedGame.winningCombination}
                />
              ))}
          </SafeAreaView>
        </GestureHandlerRootView>
      </Modal>
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 16,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      letterSpacing: 0.5,
      color: colors.text,
    },
    clearBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    clearBtnText: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.danger,
    },
    listContent: {
      paddingHorizontal: 20,
      paddingBottom: 30,
      gap: 12,
    },
    card: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 14,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      shadowColor: colors.cardShadow,
      shadowOffset: { width: 0, height: 3 },
      shadowRadius: 6,
      shadowOpacity: 0.08,
      elevation: 3,
    },
    cardLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      flex: 1,
    },
    resultBadge: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceHighlight,
    },
    resultBadgeX: {
      backgroundColor: colors.surfaceHighlight,
    },
    resultBadgeO: {
      backgroundColor: colors.surfaceHighlight,
    },
    resultBadgeDraw: {
      backgroundColor: colors.surfaceHighlight,
    },
    badgeText: {
      fontSize: 22,
      fontWeight: "900",
    },
    badgeTextX: {
      color: colors.xMark,
    },
    badgeTextO: {
      color: colors.oMark,
    },
    badgeTextDraw: {
      color: colors.draw,
    },
    cardInfo: {
      gap: 2,
    },
    resultTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.text,
    },
    resultTime: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.textMuted,
    },
    cardRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    deleteItemBtn: {
      padding: 4,
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 30,
      gap: 8,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: "700",
      marginTop: 10,
      color: colors.text,
    },
    emptySubtitle: {
      fontSize: 14,
      textAlign: "center",
      fontWeight: "500",
      color: colors.textMuted,
    },
    modalRoot: {
      flex: 1,
    },
    modalContainer: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 12,
    },
    modalTitle: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.text,
    },
    modalSubtitle: {
      fontSize: 13,
      color: colors.textMuted,
      marginTop: 2,
    },
    closeBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modeSwitch: {
      flexDirection: "row",
      gap: 8,
      marginHorizontal: 20,
      marginBottom: 8,
      padding: 4,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modeBtn: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 8,
      alignItems: "center",
    },
    modeBtnActive: {
      backgroundColor: colors.primary,
    },
    modeBtnText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.textMuted,
    },
    modeBtnTextActive: {
      color: "#FFFFFF",
    },
  });
