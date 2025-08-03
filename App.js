import React, { useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, Alert } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [nome, setNome] = useState('');
  const [item, setItem] = useState('');
  const [valor, setValor] = useState('');
  const [forma, setForma] = useState('');
  const [pagamentos, setPagamentos] = useState([]);

  const salvarLocalmente = async (dados) => {
    try {
      await AsyncStorage.setItem('pagamentos', JSON.stringify(dados));
    } catch (error) {
      console.error('Erro ao salvar:', error);
    }
  };

  const carregarPagamentos = async () => {
    try {
      const dados = await AsyncStorage.getItem('pagamentos');
      if (dados) {
        setPagamentos(JSON.parse(dados));
      }
    } catch (error) {
      console.error('Erro ao carregar:', error);
    }
  };

  React.useEffect(() => {
    carregarPagamentos();
  }, []);

  const adicionarPagamento = () => {
    if (!nome || !item || !valor || !forma) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    const novo = { nome, item, valor, forma };
    const atualizados = [...pagamentos, novo];
    setPagamentos(atualizados);
    salvarLocalmente(atualizados);
    setNome('');
    setItem('');
    setValor('');
    setForma('');
  };

  const limparPagamentos = () => {
    Alert.alert(
      'Confirmação',
      'Deseja limpar todos os registros?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          onPress: () => {
            setPagamentos([]);
            salvarLocalmente([]);
          },
          style: 'destructive'
        }
      ]
    );
  };

  const gerarPDF = async () => {
    const html = `
      <html>
      <body>
        <h1>Relatório - Pequena Caixa</h1>
        <table border="1" style="width:100%;border-collapse: collapse;">
          <tr>
            <th>Nome</th><th>Item</th><th>Valor</th><th>Forma</th>
          </tr>
          ${pagamentos.map(p => `
            <tr>
              <td>${p.nome}</td>
              <td>${p.item}</td>
              <td>R$ ${p.valor}</td>
              <td>${p.forma}</td>
            </tr>
          `).join('')}
        </table>
      </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Pequena Caixa</Text>
      <TextInput style={styles.input} placeholder="Nome" value={nome} onChangeText={setNome} />
      <TextInput style={styles.input} placeholder="Item pago" value={item} onChangeText={setItem} />
      <TextInput style={styles.input} placeholder="Valor (R$)" value={valor} onChangeText={setValor} keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Forma de pagamento" value={forma} onChangeText={setForma} />
      <Button title="Adicionar pagamento" onPress={adicionarPagamento} />
      <FlatList
        data={pagamentos}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <Text>{item.nome} pagou {item.item} - R$ {item.valor} via {item.forma}</Text>
        )}
      />
      <View style={styles.buttonGroup}>
        <Button title="Gerar PDF" onPress={gerarPDF} />
        <Button title="Limpar Tudo" onPress={limparPagamentos} color="red" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 40 },
  titulo: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 10, borderRadius: 5 },
  buttonGroup: { marginTop: 20, gap: 10 }
});