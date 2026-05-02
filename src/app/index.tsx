import { useState, useCallback } from "react";
import { Alert, StatusBar, View } from "react-native";
import { router, useFocusEffect } from "expo-router";

import { HomeHeader, HomeHeaderProps } from "@/components/HomeHeader";
import { Target, TargetProps } from "@/components/Target";
import { List } from "@/components/List";
import { Button } from "@/components/Button";
import { Loading } from "@/components/Loading";

import { useTargetDatabase } from "@/database/useTargetDatabase";
import { numberToCurrency } from "@/utils/numberToCurrency";
import { useTransactionsDatabase } from "@/database/useTransactionsDatabase";

export default function Index() {
  const [summary, setSummary] = useState<HomeHeaderProps>({} as HomeHeaderProps)
  const [targets, setTargets] = useState<TargetProps[]>([])
  const [isFetching, setIsFetching] = useState(true)

  const targetDatabase = useTargetDatabase()
  const transactionsDatabase = useTransactionsDatabase()

  const fetchTargets = useCallback(async (): Promise<TargetProps[]> => {
    try {
      const response = await targetDatabase.listByClosestToTarget()
      return response.map(item => ({
        id: String(item.id),
        name: item.name,
        current: numberToCurrency(item.current),
        percentage: item.percentage.toFixed(0) + '%',
        target: numberToCurrency(item.amount),
        created_at: item.created_at,
        updated_at: item.updated_at
      }))
    } catch (error) {
      Alert.alert("Erro", "Não foi possível carregar as metas. Tente novamente.");
      console.log(error)
      return [] as TargetProps[]
    }
  }, [targetDatabase])

  const fetchSummary = useCallback(async (): Promise<HomeHeaderProps> => {
    try {
      const response = await transactionsDatabase.summary()

      if (response) {
        return {
          total: numberToCurrency(response.input + response.output),
          input: { label: "Entrada", value: numberToCurrency(response.input) },
          output: { label: "Saída", value: numberToCurrency(response.output) }
        }
      }

      return {
        total: numberToCurrency(0),
        input: { label: "Entrada", value: numberToCurrency(0) },
        output: { label: "Saída", value: numberToCurrency(0) }
      }
    } catch (error) {
      Alert.alert("Erro", "Não foi possível carregar o resumo. Tente novamente.");
      console.log(error)
      return {
        total: numberToCurrency(0),
        input: { label: "Entrada", value: numberToCurrency(0) },
        output: { label: "Saída", value: numberToCurrency(0) }
      }
    }
  }, [transactionsDatabase])

  const fetchData = useCallback(async () => {
    const targetDataPromise = fetchTargets()
    const dataSummaryPromise = fetchSummary()

    const [targetData, summaryData] = await Promise.all([targetDataPromise, dataSummaryPromise])

    setTargets(targetData)
    setSummary(summaryData)

    setIsFetching(false)
  }, [fetchTargets])

  useFocusEffect(
    useCallback(() => {
      fetchData()
    }, [])
  )

  if (isFetching) {
    return <Loading />
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" />
      <HomeHeader data={summary} />
      <List
        title="Metas"
        data={targets}
        keyExtractor={(item, i) => item.id || `${item.name}-${i}`}
        renderItem={({ item }) => (
          <Target data={item} onPress={() => router.navigate(`/in-progress/${item.id}`)} />
        )}
        emptyMessage="Nenhuma meta. Toque em nova meta para criar."
        containerStyle={{ paddingHorizontal: 24 }}
      />
      <View style={{ padding: 24, paddingBottom: 32 }}>
        <Button title="Nova Meta" onPress={() => router.navigate("/target")} />
      </View>

    </View>
  )
}