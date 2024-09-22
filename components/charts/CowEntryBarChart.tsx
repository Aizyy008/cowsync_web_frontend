"use client"

import React, { useEffect, useState } from "react"
import { TrendingUp, TrendingDown } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

// Define the chart configuration
const chartConfig = {
  desktop: {
    label: "Entries",
    color: "hsl(var(--chart-1))",
  },
  label: {
    color: "hsl(var(--background))",
  },
} satisfies ChartConfig

// Define the function to fetch data from the API
const getFarmCowEntries = async () => {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-cow-entries-of-farm/farm/${localStorage.getItem("farm_id")}/`)
    if (response.ok) {
      const data = await response.json()
      return data
    } else {
      console.error("Error fetching data:", response.statusText)
    }
  } catch (e) {
    console.error(e)
  }
  return []
}

// Helper function to generate month names for the current and previous 6 months
const getMonths = () => {
  const months = []
  const current = new Date()
  for (let i = 0; i < 7; i++) {
    const month = new Date(current.getFullYear(), current.getMonth() - i, 1)
    const monthName = month.toLocaleString('default', { month: 'long', year: 'numeric' })
    months.push(monthName)
  }
  return months.reverse()
}

export function CowEntryBarChart() {
  const [chartData, setChartData] = useState<{ month: string; entries: number }[]>([])
  const [changeDescription, setChangeDescription] = useState<string>('')
  const [percentageChange, setPercentageChange] = useState<number>(0)

  // Fetch data when the component mounts
  useEffect(() => {
    const fetchData = async () => {
      const data = await getFarmCowEntries()
      if (data) {
        // Process and format the data
        const months = getMonths()
        const formattedData = months.map(month => {
          const entry = data.find((item: { month: string }) => item.month === month) || { month, entries: 0 }
          return entry
        })
        setChartData(formattedData)

        // Calculate change and percentage change for the current month
        const currentMonth = months[months.length - 1]
        const prevMonth = months[months.length - 2]

        const currentMonthData = data.find((item: { month: string }) => item.month === currentMonth) || { entries: 0 }
        const prevMonthData = data.find((item: { month: string }) => item.month === prevMonth) || { entries: 0 }

        const currentEntries = currentMonthData.entries
        const prevEntries = prevMonthData.entries

        const change = currentEntries - prevEntries
        let changeDescription = 'no change'
        if (change > 0) changeDescription = 'increase'
        else if (change < 0) changeDescription = 'decrease'

        const percentageChange = prevEntries !== 0 ? ((change / prevEntries) * 100) : 0

        setChangeDescription(changeDescription)
        setPercentageChange(Number(percentageChange.toFixed(2)))
      }
    }
    fetchData()
  }, [])

  return (
    <Card >
      <CardHeader>
        <CardTitle>Cow Entries Statistics</CardTitle>
        <CardDescription>Last six months including current month</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer className="w-full h-80" config={chartConfig}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{
              right: 16,
            }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey="month"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value}
            />
            <XAxis dataKey="entries" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey="entries"
              layout="vertical"
              fill="var(--color-desktop)"
              radius={4}
            >
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {changeDescription === 'increase' ? (
            <>
              Increase by {percentageChange}% this month <TrendingUp className="h-4 w-4" />
            </>
          ) : changeDescription === 'decrease' ? (
            <>
              Trending down by {percentageChange}% this month <TrendingDown className="h-4 w-4" />
            </>
          ) : (
            <>
              No change this month
            </>
          )}
        </div>
        <div className="leading-none text-muted-foreground">
          Showing total cow entries for the last 6 months including the current month
        </div>
      </CardFooter>
    </Card>
  )
}
