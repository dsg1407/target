import { useCallback, useState } from "react";
import { Alert, StatusBar, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import dayjs from "dayjs";

import { useTargetDatabase } from "@/database/useTargetDatabase";
import { TransactionTypes } from "@/utils/TransactionTypes";
import { numberToCurrency } from "@/utils/numberToCurrency";

import { PageHeader } from "@/components/PageHeader";
import { Progress } from "@/components/Progress";
import { List } from "@/components/List";
import { Transaction, TransactionProps } from "@/components/Transaction";
import { Button } from "@/components/Button";
import { Loading } from "@/components/Loading";
import { useTransactionsDatabase } from "@/database/useTransactionsDatabase";

export default function InProgress() {
  const [transactions, setTransactions] = useState<TransactionProps[]>([])
  const [isFetching, setIsFetching] = useState(true)
  const [details, setDetails] = useState({
    name: "",
    current: "R$ 0,00",
    target: "R$ 0,00",
    percentage: 0
  })

  const params = useLocalSearchParams<{ id: string }>();

  const targetDatabase = useTargetDatabase()
  const transactionsDatabase = useTransactionsDatabase()

  async function fetchDetails() {
    try {
      const response = await targetDatabase.show(Number(params.id))

      if (response) {
        setDetails({
          name: response.name,
          current: numberToCurrency(response.current),
          target: numberToCurrency(response.amount),
          percentage: response.percentage
        })
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível carregar os detalhes da meta. Tente novamente.");
      console.log(error)
    }
  }

  async function fetchTransactions() {
    try {
      const response = await transactionsDatabase.listByTargetId(Number(params.id))

      setTransactions(response.map(item => ({
        id: String(item.id),
        value: numberToCurrency(item.amount),
        date: dayjs(item.created_at).format("DD/MM/YYYY [às] HH:mm"),
        type: item.amount > 0 ? TransactionTypes.Input : TransactionTypes.Output,
        description: item.observation || undefined
      })))

    } catch (error) {
      Alert.alert("Erro", "Não foi possível carregar as transações da meta. Tente novamente.");
      console.log(error)
    }
  }

  async function fetchData() {
    const fetchDetailsPromise = fetchDetails()
    const fetchTransactionsPromise = fetchTransactions()

    await Promise.all([fetchDetailsPromise, fetchTransactionsPromise])

    setIsFetching(false)
  }

  async function handleTransactionRemove(id: string) {
    try {
      Alert.alert("Confirmação", "Tem certeza que deseja remover essa transação?", [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            await transactionsDatabase.remove(Number(id))
            fetchData()
            Alert.alert("Transação", "Transação removida com sucesso.");
          }
        }
      ])
    } catch (error) {
      Alert.alert("Erro", "Não foi possível remover a transação. Tente novamente.");
      console.log(error)
    }
  }

  useFocusEffect(
    useCallback(() => {
      fetchData()
    }, [])
  )

  if (isFetching) {
    return <Loading />
  }

  return (
    <View style={{ flex: 1, padding: 24, gap: 32 }}>
      <StatusBar barStyle="dark-content" />

      <PageHeader title={details.name} rightButton={{ icon: "edit", onPress: () => router.navigate(`/target?id=${params.id}`) }} />

      <Progress data={details} />

      <List
        title="Transações"
        data={transactions}
        renderItem={({ item }) => <Transaction data={item} onRemove={() => handleTransactionRemove(item.id)} />}
        emptyMessage="Nenhuma transação. Toque em nova transação para guardar seu primeiro dinheiro aqui."
      />

      <Button title="Nova Transação" onPress={() => router.navigate(`/transaction/${params.id}`)} />
    </View>
  )
}