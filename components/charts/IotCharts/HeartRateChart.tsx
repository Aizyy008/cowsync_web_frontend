"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, Tooltip } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Cow } from "@/types/types"

const chartConfig = {
  visitors: {
    label: "Heart Rate",
  },
  heartRate: {
    label: "Heart Rate",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

const initialData = [
  { date: new Date().toISOString(), heartRate: 0 },
]

export function HeartRateChart({ selectedCow }: { selectedCow: Cow | null }) {
  const [heartRateData, setHeartRateData] = React.useState(initialData)
  const [heartRate, setHeartRate] = React.useState(0)

  React.useEffect(() => {
    let interval: NodeJS.Timeout | undefined

    const fetchHeartRate = async () => {
      if (selectedCow) {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-health/cow/${selectedCow.cowID}/`
          )
          if (response.ok) {
            const data = await response.json()
            const newHeartRate = data.heart_rate // Adjust field name if needed
            setHeartRate(newHeartRate)
            updateChartData(newHeartRate)
          } else {
            console.error("Error fetching cow heart rate")
          }
        } catch (e) {
          console.error("Error fetching cow heart rate", e)
        }
      }
    }

    const updateChartData = (newHeartRate: number) => {
      setHeartRateData((prevData) => [
        ...prevData.slice(-9),
        { date: new Date().toISOString(), heartRate: newHeartRate }
      ])
    }

    if (selectedCow) {
      fetchHeartRate() // Fetch initially when cow is selected
      interval = setInterval(fetchHeartRate, 5000) // Fetch every 5 seconds
    } else {
      // Reset values when no cow is selected
      setHeartRate(0)
      setHeartRateData([{ date: new Date().toISOString(), heartRate: 0 }])
    }

    return () => clearInterval(interval) // Cleanup interval on component unmount or cow change

  }, [selectedCow])

  return (
    <Card>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1 text-center sm:text-left">
          <CardTitle>Cow Heart Beat Continuous Flow</CardTitle>
          <CardDescription>
            Showing real-time heart beat levels.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart data={heartRateData}>
            <defs>
              <linearGradient id="fillHeartRate" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-heart-rate)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-heart-rate)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={() => ""}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="heartRate"
              type="monotone"
              fill="url(#fillHeartRate)"
              stroke="hsl(var(--chart-1))"
              stackId="a"
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
