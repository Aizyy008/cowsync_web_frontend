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
  oxygenSaturation: {
    label: "Oxygen Saturation",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

const initialData = [{ date: new Date().toISOString(), oxygenSaturation: 0 }]

export function OxygenChart({ selectedCow }: { selectedCow: Cow | null }) {
  const [oxygenData, setOxygenData] = React.useState(initialData)
  const [oxygenSaturation, setOxygenSaturation] = React.useState(0)

  React.useEffect(() => {
    let interval: NodeJS.Timeout | undefined

    const fetchOxygenSaturation = async () => {
      if (selectedCow) {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/check-health/cow/${selectedCow.cowID}/`
          )
          if (response.ok) {
            const data = await response.json()
            const newOxygenSaturation = data.oxygen_saturation // Adjust field name if needed
            setOxygenSaturation(newOxygenSaturation)
            updateChartData(newOxygenSaturation)
          } else {
            console.error("Error fetching cow oxygen saturation")
          }
        } catch (e) {
          console.error("Error fetching cow oxygen saturation", e)
        }
      } else {
        setOxygenSaturation(0)
        setOxygenData([{ date: new Date().toISOString(), oxygenSaturation: 0 }])
      }
    }

    const updateChartData = (newOxygenSaturation: number) => {
      setOxygenData((prevData) => [
        ...prevData.slice(-9),
        { date: new Date().toISOString(), oxygenSaturation: newOxygenSaturation }
      ])
    }

    if (selectedCow) {
      fetchOxygenSaturation() // Fetch initially when cow is selected
      interval = setInterval(fetchOxygenSaturation, 5000) // Fetch every 5 seconds
    } else {
      setOxygenSaturation(0)
      setOxygenData([{ date: new Date().toISOString(), oxygenSaturation: 0 }])
    }

    return () => clearInterval(interval) // Cleanup interval on component unmount or cow change

  }, [selectedCow])

  const getStatus = (value: number) => {
    if (value < 90) {
      return { label: "Risk", color: "red" }
    } else if (value < 95) {
      return { label: "Low", color: "orange" }
    } else {
      return { label: "Normal", color: "green" }
    }
  }

  const { label: statusLabel, color: statusColor } = getStatus(oxygenSaturation)

  return (
    <Card>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1 text-center sm:text-left">
          <CardTitle>Cow Surrounding Oxygen Continuous Flow</CardTitle>
          <CardDescription>
            Showing real-time oxygen saturation levels.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart data={oxygenData}>
            <defs>
              <linearGradient id="fillOxygen" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-oxygen)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-oxygen)"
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
                    return `Oxygen: ${oxygenSaturation}%`
                  }}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="oxygenSaturation"
              type="monotone"
              fill="url(#fillOxygen)"
              stroke="green"
              stackId="a"
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>

      </CardContent>
    </Card>
  )
}
