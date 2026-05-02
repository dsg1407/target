import { useState, useEffect, use } from "react";
import { Alert, StatusBar, View } from "react-native";

import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { CurrencyInput } from "@/components/CurrencyInput";
import { router, useLocalSearchParams } from "expo-router";
import { useTargetDatabase } from "@/database/useTargetDatabase";

export default function Target() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState<number | null>(0);

  const params = useLocalSearchParams<{ id?: string }>();
  const targetDatabase = useTargetDatabase();

  function handleSave() {
    if (!name.trim() || !amount || amount <= 0) {
      return Alert.alert("Atenção", "Preencha o nome e o valor precisa ser maior que zero.");
    }

    setIsProcessing(true);

    if (params.id) {
      update()
    } else {
      create()
    }
  }

  async function update() {
    try {
      await targetDatabase.update({
        id: Number(params.id),
        name,
        amount: amount!
      })
      Alert.alert("Sucesso", "Meta atualizada com sucesso!", [
        {
          text: "OK",
          onPress: () => router.back()
        }
      ]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível atualizar a meta. Tente novamente.");
      console.log(error)
      setIsProcessing(false);
    }
  }

  async function create() {
    try {
      await targetDatabase.create({
        name,
        amount: amount!
      });

      Alert.alert("Sucesso", "Meta criada com sucesso!", [
        {
          text: "OK",
          onPress: () => router.back()
        }
      ]);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível criar a meta. Tente novamente.");
      console.log(error)
      setIsProcessing(false);
    }
  }

  async function fetchDetails(id: number) {
    try {
      const response = await targetDatabase.show(id)

      if (response) {
        setName(response.name)
        setAmount(response.amount)
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível carregar os detalhes da meta. Tente novamente.");
      console.log(error)
    }
  }

  function handleRemove() {
    if (!params.id) return;

    Alert.alert("Confirmação", "Tem certeza que deseja remover essa meta?", [
      {
        text: "Cancelar",
        style: "cancel"
      },
      {
        text: "Remover",
        style: "destructive",
        onPress: async () => {
          try {
            await targetDatabase.remove(Number(params.id))
            Alert.alert("Sucesso", "Meta removida com sucesso!", [
              {
                text: "OK",
                onPress: () => router.replace('/')
              }
            ]);
          } catch (error) {
            Alert.alert("Erro", "Não foi possível remover a meta. Tente novamente.");
            console.log(error)
          }
        }
      }
    ])
  }

  useEffect(() => {
    if (params.id) {
      fetchDetails(Number(params.id))
    }
  }, [params.id])

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <StatusBar barStyle="dark-content" />

      <PageHeader
        title="Meta"
        subtitle="Economize para alcançar sua meta financeira."
        rightButton={
          params.id ? { icon: 'delete', onPress: handleRemove } : undefined
        }
      />

      <View style={{ marginTop: 32, gap: 24 }}>
        <Input label="Nome da meta" placeholder="Ex: Viagem para praia, Apple Watch" value={name} onChangeText={setName} />
        <CurrencyInput label="Valor alvo (R$)" value={amount} onChangeValue={setAmount} />

        <Button title="Salvar" onPress={handleSave} isProcessing={isProcessing} />
      </View>

    </View>
  )
}
