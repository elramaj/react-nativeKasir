import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  Button,
  FlatList,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function App() {
  const [namaProduk, setNamaProduk] = useState("");
  const [harga, setHarga] = useState("");
  const [produkList, setProdukList] = useState<
    Array<{ id: string; nama: string; harga: number; topping: string[]; glaze: string[] }>
  >([]);

  const [selectedProduk, setSelectedProduk] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const [newTopping, setNewTopping] = useState("");
  const [newGlaze, setNewGlaze] = useState("");

  // Load data saat aplikasi dibuka
  useEffect(() => {
    loadProduk();
  }, []);

  // Simpan data ke AsyncStorage
  const saveProduk = async (data: typeof produkList) => {
    try {
      await AsyncStorage.setItem("produk", JSON.stringify(data));
    } catch (error) {
      console.log(error);
    }
  };

  // Load data dari AsyncStorage
  const loadProduk = async () => {
    try {
      const data = await AsyncStorage.getItem("produk");
      if (data !== null) {
        const parsed = JSON.parse(data);
        // pastikan setiap produk punya topping & glaze
        const fixed = parsed.map((p: any) => ({
          ...p,
          topping: p.topping || [],
          glaze: p.glaze || [],
        }));
        setProdukList(fixed);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // Tambah produk
  const tambahProduk = () => {
    if (namaProduk === "" || harga === "") return;

    const newProduk = {
      id: Date.now().toString(),
      nama: namaProduk,
      harga: parseFloat(harga),
      topping: [],
      glaze: [],
    };

    const updatedList = [...produkList, newProduk];
    setProdukList(updatedList);
    saveProduk(updatedList);

    setNamaProduk("");
    setHarga("");
  };

  // Hapus produk
  const hapusProduk = (id: string) => {
    const updatedList = produkList.filter((item) => item.id !== id);
    setProdukList(updatedList);
    saveProduk(updatedList);
  };

  // Buka modal varian
  const bukaVarian = (produk: any) => {
    setSelectedProduk(produk);
    setModalVisible(true);
  };

  // Tambah topping ke produk
  const tambahTopping = () => {
    if (!newTopping.trim()) return;
    const updatedList = produkList.map((p) =>
      p.id === selectedProduk.id
        ? { ...p, topping: [...(p.topping || []), newTopping] }
        : p
    );
    setProdukList(updatedList);
    saveProduk(updatedList);
    setSelectedProduk({ ...selectedProduk, topping: [...selectedProduk.topping, newTopping] });
    setNewTopping("");
  };

  // Tambah glaze ke produk
  const tambahGlaze = () => {
    if (!newGlaze.trim()) return;
    const updatedList = produkList.map((p) =>
      p.id === selectedProduk.id
        ? { ...p, glaze: [...(p.glaze || []), newGlaze] }
        : p
    );
    setProdukList(updatedList);
    saveProduk(updatedList);
    setSelectedProduk({ ...selectedProduk, glaze: [...selectedProduk.glaze, newGlaze] });
    setNewGlaze("");
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>🍩 Kasir Donat</Text>

      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Nama Donat"
          value={namaProduk}
          onChangeText={setNamaProduk}
          style={styles.input}
        />
        <TextInput
          placeholder="Harga"
          value={harga}
          onChangeText={setHarga}
          keyboardType="numeric"
          style={styles.input}
        />
        <Button title="Tambah Produk" onPress={tambahProduk} />
      </View>

      <Text style={styles.subHeader}>📋 Daftar Produk</Text>
      <FlatList
        data={produkList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <View style={{ flex: 1 }}>
              <Text style={styles.text}>
                {item.nama} - Rp {item.harga.toLocaleString()}
              </Text>
              {(item.topping?.length ?? 0) > 0 && (
                <Text style={styles.varianText}>
                  Topping: {item.topping.join(", ")}
                </Text>
              )}
              {(item.glaze?.length ?? 0) > 0 && (
                <Text style={styles.varianText}>
                  Glaze: {item.glaze.join(", ")}
                </Text>
              )}
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.varianBtn}
                onPress={() => bukaVarian(item)}
              >
                <Text style={{ color: "white" }}>Varian</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => hapusProduk(item.id)}
              >
                <Text style={{ color: "white" }}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Modal Varian */}
      <Modal visible={modalVisible} animationType="slide">
        <SafeAreaView style={styles.modalContainer}>
          {selectedProduk && (
            <>
              <Text style={styles.header}>
                Varian untuk {selectedProduk.nama}
              </Text>

              {/* Tambah Topping */}
              <Text style={styles.subHeader}>Topping</Text>
              <FlatList
                data={selectedProduk.topping || []}
                keyExtractor={(item, i) => i.toString()}
                renderItem={({ item }) => (
                  <Text style={styles.varianItem}>- {item}</Text>
                )}
              />
              <View style={styles.inputRow}>
                <TextInput
                  placeholder="Tambah Topping"
                  value={newTopping}
                  onChangeText={setNewTopping}
                  style={styles.inputFlex}
                />
                <Button title="Tambah" onPress={tambahTopping} />
              </View>

              {/* Tambah Glaze */}
              <Text style={styles.subHeader}>Glaze</Text>
              <FlatList
                data={selectedProduk.glaze || []}
                keyExtractor={(item, i) => i.toString()}
                renderItem={({ item }) => (
                  <Text style={styles.varianItem}>- {item}</Text>
                )}
              />
              <View style={styles.inputRow}>
                <TextInput
                  placeholder="Tambah Glaze"
                  value={newGlaze}
                  onChangeText={setNewGlaze}
                  style={styles.inputFlex}
                />
                <Button title="Tambah" onPress={tambahGlaze} />
              </View>

              <Button
                title="Tutup"
                onPress={() => setModalVisible(false)}
                color="red"
              />
            </>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8f9fa" },
  header: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20 },
  subHeader: { fontSize: 18, fontWeight: "bold", marginVertical: 10 },
  inputContainer: { marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  listItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "white",
  },
  text: { fontSize: 16, fontWeight: "bold" },
  varianText: { fontSize: 14, color: "#555" },
  actions: { justifyContent: "center", alignItems: "center", gap: 5 },
  deleteBtn: {
    backgroundColor: "red",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    marginTop: 5,
  },
  varianBtn: {
    backgroundColor: "green",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  modalContainer: { flex: 1, padding: 20, backgroundColor: "#fff" },
  varianItem: { fontSize: 16, marginVertical: 2 },
  inputRow: { flexDirection: "row", alignItems: "center", marginVertical: 5 },
  inputFlex: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginRight: 10,
  },
});
