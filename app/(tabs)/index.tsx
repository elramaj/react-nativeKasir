import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function App() {
  const [produkList, setProdukList] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [produkBaru, setProdukBaru] = useState({
    nama: "",
    harga: "",
    kategori: "",
    topping: [] as string[],
    glaze: [] as string[],
  });
  const [inputTopping, setInputTopping] = useState("");
  const [inputGlaze, setInputGlaze] = useState("");

  // Load produk dari AsyncStorage
  const loadProduk = async () => {
    try {
      const data = await AsyncStorage.getItem("produk");
      if (data !== null) {
        const parsed = JSON.parse(data);
        // kasih default value biar aman
        const fixed = parsed.map((p: any) => ({
          ...p,
          topping: p.topping || [],
          glaze: p.glaze || [],
          kategori: p.kategori || "",
        }));
        setProdukList(fixed);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadProduk();
  }, []);

  const simpanProduk = async (produk: any) => {
    try {
      const updatedList = [...produkList, produk];
      setProdukList(updatedList);
      await AsyncStorage.setItem("produk", JSON.stringify(updatedList));
    } catch (error) {
      console.log(error);
    }
  };

  const tambahProduk = () => {
    if (produkBaru.nama && produkBaru.harga) {
      simpanProduk(produkBaru);
      setProdukBaru({
        nama: "",
        harga: "",
        kategori: "",
        topping: [],
        glaze: [],
      });
      setModalVisible(false);
    }
  };

  const hapusProduk = async (index: number) => {
    const updatedList = produkList.filter((_, i) => i !== index);
    setProdukList(updatedList);
    await AsyncStorage.setItem("produk", JSON.stringify(updatedList));
  };

  const tambahTopping = () => {
    if (inputTopping.trim() !== "") {
      setProdukBaru({
        ...produkBaru,
        topping: [...produkBaru.topping, inputTopping.trim()],
      });
      setInputTopping("");
    }
  };

  const hapusTopping = (index: number) => {
    const updatedTopping = produkBaru.topping.filter((_, i) => i !== index);
    setProdukBaru({ ...produkBaru, topping: updatedTopping });
  };

  const tambahGlaze = () => {
    if (inputGlaze.trim() !== "") {
      setProdukBaru({
        ...produkBaru,
        glaze: [...produkBaru.glaze, inputGlaze.trim()],
      });
      setInputGlaze("");
    }
  };

  const hapusGlaze = (index: number) => {
    const updatedGlaze = produkBaru.glaze.filter((_, i) => i !== index);
    setProdukBaru({ ...produkBaru, glaze: updatedGlaze });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daftar Produk</Text>

      <FlatList
        data={produkList}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.item}>
            <Text style={styles.nama}>{item.nama}</Text>
            <Text>Harga: Rp{item.harga}</Text>
            <Text>Kategori: {item.kategori || "Belum ada kategori"}</Text>

            {item.topping?.length > 0 && (
              <Text>Topping: {item.topping.join(", ")}</Text>
            )}
            {item.glaze?.length > 0 && (
              <Text>Glaze: {item.glaze.join(", ")}</Text>
            )}

            <TouchableOpacity
              style={styles.hapusBtn}
              onPress={() => hapusProduk(index)}
            >
              <Text style={styles.hapusText}>Hapus</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.tambahBtn}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.tambahText}>+ Tambah Produk</Text>
      </TouchableOpacity>

      {/* Modal Tambah Produk */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Tambah Produk</Text>
            <TextInput
              style={styles.input}
              placeholder="Nama Produk"
              value={produkBaru.nama}
              onChangeText={(text) =>
                setProdukBaru({ ...produkBaru, nama: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Harga Produk"
              keyboardType="numeric"
              value={produkBaru.harga}
              onChangeText={(text) =>
                setProdukBaru({ ...produkBaru, harga: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Kategori Produk"
              value={produkBaru.kategori}
              onChangeText={(text) =>
                setProdukBaru({ ...produkBaru, kategori: text })
              }
            />

            {/* Input Topping */}
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Tambah Topping"
                value={inputTopping}
                onChangeText={setInputTopping}
              />
              <TouchableOpacity style={styles.addSmallBtn} onPress={tambahTopping}>
                <Text style={styles.addSmallText}>+</Text>
              </TouchableOpacity>
            </View>
            {produkBaru.topping.map((top, i) => (
              <View key={i} style={styles.row}>
                <Text style={{ flex: 1 }}>{top}</Text>
                <TouchableOpacity onPress={() => hapusTopping(i)}>
                  <Text style={styles.hapusText}>x</Text>
                </TouchableOpacity>
              </View>
            ))}

            {/* Input Glaze */}
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Tambah Glaze"
                value={inputGlaze}
                onChangeText={setInputGlaze}
              />
              <TouchableOpacity style={styles.addSmallBtn} onPress={tambahGlaze}>
                <Text style={styles.addSmallText}>+</Text>
              </TouchableOpacity>
            </View>
            {produkBaru.glaze.map((glz, i) => (
              <View key={i} style={styles.row}>
                <Text style={{ flex: 1 }}>{glz}</Text>
                <TouchableOpacity onPress={() => hapusGlaze(i)}>
                  <Text style={styles.hapusText}>x</Text>
                </TouchableOpacity>
              </View>
            ))}

            <View style={styles.row}>
              <TouchableOpacity style={styles.saveBtn} onPress={tambahProduk}>
                <Text style={styles.saveText}>Simpan</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
  item: {
    padding: 15,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 10,
    borderRadius: 8,
  },
  nama: { fontSize: 18, fontWeight: "bold" },
  hapusBtn: { backgroundColor: "#ff4d4d", padding: 5, marginTop: 8, borderRadius: 5 },
  hapusText: { color: "white", fontWeight: "bold" },
  tambahBtn: {
    backgroundColor: "#4CAF50",
    padding: 15,
    alignItems: "center",
    borderRadius: 8,
  },
  tambahText: { color: "white", fontWeight: "bold" },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 5 },
  addSmallBtn: {
    backgroundColor: "#4CAF50",
    padding: 10,
    borderRadius: 5,
    marginLeft: 5,
  },
  addSmallText: { color: "white", fontWeight: "bold" },
  saveBtn: {
    flex: 1,
    backgroundColor: "#4CAF50",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 5,
  },
  saveText: { color: "white", fontWeight: "bold" },
  cancelBtn: {
    flex: 1,
    backgroundColor: "#999",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 5,
  },
  cancelText: { color: "white", fontWeight: "bold" },
});
