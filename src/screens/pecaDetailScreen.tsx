import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';

import { RootStackParamList } from '../navigation/appNavigator';
import { getPecaById, deletePeca } from '../database/pecaRepository';
import { Peca } from '../types/peca';

type Props = NativeStackScreenProps<RootStackParamList, 'PecaDetail'>;

export function PecaDetailScreen({ navigation, route }: Props) {
  const { id } = route.params;
  const [peca, setPeca] = useState<Peca | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      getPecaById(id).then(setPeca).finally(() => setLoading(false));
    }, [id])
  );

  const handleDelete = () => {
    Alert.alert('Excluir peça', `Deseja excluir "${peca?.nome}"? Esta ação não pode ser desfeita.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await deletePeca(id);
          navigation.goBack();
        },
      },
    ]);
  };

  if (loading) return <View style={styles.centered}><ActivityIndicator size="large" color="#ff0000" /></View>;
  if (!peca) return <View style={styles.centered}><Text style={styles.notFound}>Peça não encontrada.</Text></View>;

  const estoqueColor = peca.quantidade === 0 ? '#9d9d9f' : peca.quantidade <= 3 ? '#E65100' : '#009f05';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.nome}>{peca.nome}</Text>

        <View style={styles.headerRow}>
          <Text style={styles.preco}>R$ {peca.preco.toFixed(2)}</Text>
          {peca.categoria ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{peca.categoria}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.divider} />

        {peca.codigoOriginal ? <Row label="Código original" value={peca.codigoOriginal} /> : null}
        {peca.marca ? <Row label="Marca" value={peca.marca} /> : null}
        <Row label="Estoque" value={`${peca.quantidade} un.`} valueColor={estoqueColor} />
        {peca.localizacao ? <Row label="Localização" value={peca.localizacao} /> : null}
        <Row label="Cadastrado em" value={new Date(peca.criadoEm).toLocaleDateString('pt-BR')} />

        {peca.descricao ? (
          <>
            <View style={styles.divider} />
            <Text style={styles.descLabel}>Descrição / Compatibilidade</Text>
            <Text style={styles.desc}>{peca.descricao}</Text>
          </>
        ) : null}
      </View>

      <TouchableOpacity style={styles.btnEdit} onPress={() => navigation.navigate('PecaForm', { id: peca.id })}>
        <Text style={styles.btnEditText}>Editar peça</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btnDelete} onPress={handleDelete}>
        <Text style={styles.btnDeleteText}>Excluir peça</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Row({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : {}]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  notFound: { fontSize: 16, color: '#888' },
  container: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 18, shadowColor: '#000', shadowOpacity: 0.07, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 3 },
  nome: { fontSize: 20, fontWeight: '700', color: '#1a1a1a', marginBottom: 8 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  preco: { fontSize: 24, fontWeight: '800', color: '#128900' },
  badge: { backgroundColor: '#daebff9b', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 12, color: '#2269e4', fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#cccccc', marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  rowLabel: { fontSize: 13, color: '#888' },
  rowValue: { fontSize: 13, fontWeight: '600', color: '#1a1a1a' },
  descLabel: { fontSize: 12, fontWeight: '600', color: '#888', marginBottom: 6, textTransform: 'uppercase' },
  desc: { fontSize: 14, color: '#333', lineHeight: 21 },
  btnEdit: { backgroundColor: '#2f74ff', borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  btnEditText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  btnDelete: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2f74ff' },
  btnDeleteText: { color: '#2f74ff', fontSize: 15, fontWeight: '600' },
});
