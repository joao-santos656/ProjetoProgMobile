import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/appNavigator';
import { getPecaById, insertPeca, updatePeca } from '../database/pecaRepository';
import { PecaInput, CATEGORIAS } from '../types/peca';

type Props = NativeStackScreenProps<RootStackParamList, 'PecaForm'>;

export function PecaFormScreen({ navigation, route }: Props) {
  const editId = route.params?.id;
  const isEditing = !!editId;

  const [nome, setNome] = useState('');
  const [codigoOriginal, setCodigoOriginal] = useState('');
  const [marca, setMarca] = useState('');
  const [categoria, setCategoria] = useState('');
  const [preco, setPreco] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [localizacao, setLocalizacao] = useState('');
  const [descricao, setDescricao] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEditing) {
      getPecaById(editId).then((peca) => {
        if (peca) {
          setNome(peca.nome);
          setCodigoOriginal(peca.codigoOriginal);
          setMarca(peca.marca);
          setCategoria(peca.categoria);
          setPreco(String(peca.preco));
          setQuantidade(String(peca.quantidade));
          setLocalizacao(peca.localizacao);
          setDescricao(peca.descricao);
        }
      });
    }
  }, [editId]);

  const validate = (): string | null => {
    if (!nome.trim()) return 'O nome da peça é obrigatório.';
    const precoNum = parseFloat(preco);
    if (isNaN(precoNum) || precoNum < 0) return 'Informe um preço válido (≥ 0).';
    const qtdNum = parseInt(quantidade, 10);
    if (isNaN(qtdNum) || qtdNum < 0) return 'Informe uma quantidade válida (inteiro ≥ 0).';
    return null;
  };

  const handleSave = async () => {
    const error = validate();
    if (error) { Alert.alert('Dados inválidos', error); return; }

    setSaving(true);
    try {
      const input: PecaInput = {
        nome: nome.trim(),
        codigoOriginal: codigoOriginal.trim(),
        marca: marca.trim(),
        categoria,
        preco: parseFloat(preco),
        quantidade: parseInt(quantidade, 10),
        localizacao: localizacao.trim(),
        descricao: descricao.trim(),
      };
      isEditing ? await updatePeca(editId, input) : await insertPeca(input);
      navigation.goBack();
    } catch {
      Alert.alert('Erro', 'Não foi possível salvar a peça.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        <Field label="Nome da peça *">
          <TextInput style={styles.input} value={nome} onChangeText={setNome} placeholder="Ex: Filtro de óleo Mann W 712/75" maxLength={120} />
        </Field>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Field label="Código original">
              <TextInput style={styles.input} value={codigoOriginal} onChangeText={setCodigoOriginal} placeholder="Ex: W 712/75" autoCapitalize="characters" />
            </Field>
          </View>
          <View style={{ width: 12 }} />
          <View style={{ flex: 1 }}>
            <Field label="Marca">
              <TextInput style={styles.input} value={marca} onChangeText={setMarca} placeholder="Ex: Mann-Filter" />
            </Field>
          </View>
        </View>

        <Field label="Categoria">
          <View style={styles.chips}>
            {CATEGORIAS.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, categoria === cat && styles.chipSelected]}
                onPress={() => setCategoria(cat === categoria ? '' : cat)}
              >
                <Text style={[styles.chipText, categoria === cat && styles.chipTextSelected]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Field>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Field label="Preço (R$) *">
              <TextInput style={styles.input} value={preco} onChangeText={setPreco} placeholder="Ex: 49.90" keyboardType="decimal-pad" />
            </Field>
          </View>
          <View style={{ width: 12 }} />
          <View style={{ flex: 1 }}>
            <Field label="Quantidade *">
              <TextInput style={styles.input} value={quantidade} onChangeText={setQuantidade} placeholder="Ex: 10" keyboardType="number-pad" />
            </Field>
          </View>
        </View>

        <Field label="Localização (prateleira)">
          <TextInput style={styles.input} value={localizacao} onChangeText={setLocalizacao} placeholder="Ex: Prateleira A3" autoCapitalize="characters" />
        </Field>

        <Field label="Descrição / Compatibilidade">
          <TextInput
            style={[styles.input, styles.textarea]}
            value={descricao}
            onChangeText={setDescricao}
            placeholder="Ex: Compatível com VW Gol 1.0 2010-2020..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Field>

        <TouchableOpacity style={[styles.btn, saving && styles.btnDisabled]} onPress={handleSave} disabled={saving}>
          <Text style={styles.btnText}>{saving ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Cadastrar peça'}</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  row: { flexDirection: 'row' },
  field: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: '#555', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#1a1a1a', backgroundColor: '#fff' },
  textarea: { height: 90, paddingTop: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: '#ddd', backgroundColor: '#fff' },
  chipSelected: { backgroundColor: '#2f74ff', borderColor: '#00599c' },
  chipText: { fontSize: 13, color: '#555' },
  chipTextSelected: { color: '#fff', fontWeight: '600' },
  btn: { backgroundColor: '#2f74ff', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
