import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';

import { RootStackParamList } from '../navigation/appNavigator';
import { getAllPecas, deletePeca, searchPecas } from '../database/pecaRepository';
import { Peca } from '../types/peca';

type Props = NativeStackScreenProps<RootStackParamList, 'PecaList'>;

export function PecaListScreen({ navigation }: Props) {
  const [pecas, setPecas] = useState<Peca[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const load = useCallback(async (search = '') => {
    try {
      setLoading(true);
      const data = search.trim()
        ? await searchPecas(search.trim())
        : await getAllPecas();
      setPecas(data);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar as peças.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(query); }, [query]));

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('PecaForm', {})}
          style={styles.headerBtn}
        >
          <Text style={styles.headerBtnText}>+ Nova</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const handleSearch = (text: string) => {
    setQuery(text);
    load(text);
  };

  const handleDelete = (peca: Peca) => {
    Alert.alert('Excluir peça', `Deseja excluir "${peca.nome}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await deletePeca(peca.id);
          load(query);
        },
      },
    ]);
  };

  const getLowStockColor = (qtd: number) =>
    qtd === 0 ? '#9d9d9f' : qtd <= 3 ? '#E65100' : '#009f05';

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Buscar por nome, código, marca ou categoria..."
        value={query}
        onChangeText={handleSearch}
        clearButtonMode="while-editing"
      />

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#ba1717" />
        </View>
      ) : (
        <FlatList
          data={pecas}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={pecas.length === 0 ? styles.centered : styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {query ? 'Nenhuma peça encontrada para essa busca.' : 'Nenhuma peça cadastrada.\nToque em "+ Nova" para adicionar.'}
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('PecaDetail', { id: item.id })}
            >
              <View style={styles.cardHeader}>
                <Text style={styles.cardNome} numberOfLines={1}>{item.nome}</Text>
                <Text style={styles.cardPreco}>R$ {item.preco.toFixed(2)}</Text>
              </View>

              <View style={styles.cardRow}>
                {item.codigoOriginal ? (
                  <Text style={styles.cardCodigo}>Cód: {item.codigoOriginal}</Text>
                ) : null}
                {item.marca ? (
                  <Text style={styles.cardMarca}>{item.marca}</Text>
                ) : null}
              </View>

              <View style={styles.cardFooter}>
                {item.categoria ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.categoria}</Text>
                  </View>
                ) : null}
                <View style={styles.cardRight}>
                  <Text style={[styles.cardQtd, { color: getLowStockColor(item.quantidade) }]}>
                    Estoque: {item.quantidade}
                  </Text>
                  <TouchableOpacity onPress={() => handleDelete(item)}>
                    <Text style={styles.deleteBtn}>Excluir</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  search: {
    margin: 12,
    padding: 12,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 14,
  },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  list: { padding: 12, gap: 10 },
  empty: { textAlign: 'center', color: '#7c7c7c', fontSize: 15, lineHeight: 24 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardNome: { fontSize: 15, fontWeight: '700', color: '#1a1a1a', flex: 1 },
  cardPreco: { fontSize: 15, fontWeight: '700', color: '#128900' },
  cardRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  cardCodigo: { fontSize: 12, color: '#555' },
  cardMarca: { fontSize: 12, color: '#777', fontStyle: 'italic' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { backgroundColor: '#daebff9b', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, color: '#5162c7', fontWeight: '600' },
  cardRight: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  cardQtd: { fontSize: 12, fontWeight: '600' },
  deleteBtn: { fontSize: 12, color: '#de0000', fontWeight: '500' },
  headerBtn: { marginRight: 4 },
  headerBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
});
