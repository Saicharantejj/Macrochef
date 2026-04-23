import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../lib/supabase";
import type { InventoryItem } from "../types/domain";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const CHARCOAL = "#1A1F2E";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

export default function InventoryScreen() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [ingredientName, setIngredientName] = useState("");
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState("pieces");
  const [isStaple, setIsStaple] = useState(false);

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { data, error } = await supabase
        .from("user_inventory")
        .select("*")
        .eq("user_id", session.user.id)
        .order("ingredient_name", { ascending: true });

      if (!error && data) {
        setInventory(data);
      }
    } catch (error) {
      console.error("Error loading inventory:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddIngredient = async () => {
    if (!ingredientName.trim() || !amount.trim()) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const { error } = await supabase.from("user_inventory").insert({
        user_id: session.user.id,
        ingredient_name: ingredientName,
        amount: parseFloat(amount),
        unit,
        is_staple: isStaple,
        added_date: new Date().toISOString().split("T")[0],
      });

      if (error) throw error;

      setIngredientName("");
      setAmount("");
      setUnit("pieces");
      setIsStaple(false);
      setShowAddModal(false);
      await loadInventory();
    } catch (error) {
      console.error("Add ingredient error:", error);
      const errorMsg = error instanceof Error ? error.message : "Failed to add ingredient";
      Alert.alert("Error", errorMsg);
    }
  };

  const handleDeleteIngredient = async (id: string) => {
    try {
      const { error } = await supabase
        .from("user_inventory")
        .delete()
        .eq("id", id);

      if (error) throw error;
      await loadInventory();
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to delete ingredient"
      );
    }
  };

  const renderInventoryItem = ({ item }: { item: InventoryItem }) => (
    <View style={styles.inventoryCard}>
      <View style={styles.itemContent}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.ingredient_name}</Text>
          <Text style={styles.itemQuantity}>
            {item.amount} {item.unit}
          </Text>
          {item.is_staple ? (
            <View style={styles.stapleTag}>
              <Text style={styles.stapleText}>Staple</Text>
            </View>
          ) : null}
        </View>
        <TouchableOpacity
          onPress={() =>
            Alert.alert("Delete", "Remove this ingredient?", [
              {
                text: "Cancel",
                onPress: () => {},
                style: "cancel",
              },
              {
                text: "Delete",
                onPress: () => handleDeleteIngredient(item.id),
                style: "destructive",
              },
            ])
          }
        >
          <Ionicons name="trash" size={20} color="#FF6B6B" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={SAGE_GREEN} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setShowAddModal(true)}
      >
        <Ionicons name="add-circle" size={24} color="#FFF" />
        <Text style={styles.addButtonText}>Add Ingredient</Text>
      </TouchableOpacity>

      {/* Inventory List */}
      {inventory.length > 0 ? (
        <FlatList
          data={inventory}
          renderItem={renderInventoryItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="cart" size={48} color={MUTED_TEXT} />
          <Text style={styles.emptyText}>Your inventory is empty</Text>
          <Text style={styles.emptySubtext}>
            Add ingredients to track what you have
          </Text>
        </View>
      )}

      {/* Add Ingredient Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Ingredient</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={LIGHT_TEXT} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              <Text style={styles.label}>Ingredient Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Chicken Breast"
                placeholderTextColor={MUTED_TEXT}
                value={ingredientName}
                onChangeText={setIngredientName}
              />

              <Text style={styles.label}>Amount</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 500"
                placeholderTextColor={MUTED_TEXT}
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />

              <Text style={styles.label}>Unit</Text>
              <View style={styles.unitPicker}>
                {["pieces", "g", "kg", "ml", "l", "cup"].map((u) => (
                  <TouchableOpacity
                    key={u}
                    style={[
                      styles.unitOption,
                      unit === u && styles.unitOptionActive,
                    ]}
                    onPress={() => setUnit(u)}
                  >
                    <Text
                      style={[
                        styles.unitOptionText,
                        unit === u && styles.unitOptionTextActive,
                      ]}
                    >
                      {u}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.stapleOption, isStaple && styles.stapleOptionActive]}
                onPress={() => setIsStaple(!isStaple)}
              >
                <View style={styles.stapleCheckbox}>
                  {isStaple ? (
                    <Ionicons name="checkmark" size={16} color="#FFF" />
                  ) : null}
                </View>
                <Text style={styles.stapleOptionText}>Mark as staple ingredient</Text>
              </TouchableOpacity>
            </ScrollView>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleAddIngredient}
            >
              <Text style={styles.submitButtonText}>Add to Inventory</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DEEP_NAVY,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: DEEP_NAVY,
  },
  addButton: {
    flexDirection: "row",
    backgroundColor: SAGE_GREEN,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  addButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  inventoryCard: {
    backgroundColor: CHARCOAL,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  itemContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: "600",
    color: LIGHT_TEXT,
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 14,
    color: MUTED_TEXT,
  },
  stapleTag: {
    marginTop: 8,
    backgroundColor: SAGE_GREEN,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  stapleText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#FFF",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: LIGHT_TEXT,
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: MUTED_TEXT,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: CHARCOAL,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#2A3142",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: LIGHT_TEXT,
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: LIGHT_TEXT,
    marginBottom: 8,
  },
  input: {
    backgroundColor: DEEP_NAVY,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: LIGHT_TEXT,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#2A3142",
    marginBottom: 16,
  },
  unitPicker: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  unitOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: DEEP_NAVY,
    borderWidth: 1,
    borderColor: "#2A3142",
  },
  unitOptionActive: {
    backgroundColor: SAGE_GREEN,
    borderColor: SAGE_GREEN,
  },
  unitOptionText: {
    fontSize: 14,
    color: MUTED_TEXT,
  },
  unitOptionTextActive: {
    color: "#FFF",
  },
  stapleOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    marginBottom: 16,
    gap: 12,
  },
  stapleCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    backgroundColor: DEEP_NAVY,
    borderWidth: 2,
    borderColor: SAGE_GREEN,
    justifyContent: "center",
    alignItems: "center",
  },
  stapleOptionActive: {
    opacity: 0.7,
  },
  stapleOptionText: {
    fontSize: 14,
    color: LIGHT_TEXT,
  },
  submitButton: {
    backgroundColor: SAGE_GREEN,
    paddingVertical: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
