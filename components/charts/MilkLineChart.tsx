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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Define types for the API response
interface MilkRecord {
  milkID: number;
  date_of_collection: string;
  milk_amount: number;
  milk_amount_unit: string;
  cow: number;
}

interface ChartData {
  date: string;
  milk_amount: number;
}

const chartConfig: ChartConfig = {
  visitors: {
    label: "Visitors",
  },
  desktop: {
    label: "Milk Amount",
    color: "hsl(var(--chart-1))",
  }
}

export function MilkLineChart() {
  const [timeRange, setTimeRange] = React.useState<string>("90d")
  const [chartData, setChartData] = React.useState<ChartData[]>([])

  // Fetch and process data from API
  const getFarmMilkRecordsByDate = async () => {
    try {
      console.log("Fetching milk month records for farm:", localStorage.getItem("farm_id"))
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-farm-milk-by-month/farm/${localStorage.getItem("farm_id")}/`)
      const data: MilkRecord[] = await response.json()

      // Log the fetched data
      console.log('Fetched Data:', data)

      // Process data to aggregate milk amounts by date
      const aggregatedData = data.reduce<Record<string, ChartData>>((acc, record) => {
        const date = record.date_of_collection
        if (!acc[date]) {
          acc[date] = { date, milk_amount: 0 }
        }
        acc[date].milk_amount += record.milk_amount
        return acc
      }, {})

      // Convert aggregated data to an array
      const processedData: ChartData[] = Object.values(aggregatedData)

      // Log the processed data
      console.log('Processed Data:', processedData)

      setChartData(processedData)
    } catch (error) {
      console.error('Error fetching farm milk records:', error)
    }
  }

  React.useEffect(() => {
    getFarmMilkRecordsByDate()
  }, [])

  const filteredData = chartData.filter((item) => {
    const date = new Date(item.date)
    const now = new Date()
    let daysToSubtract = 90
    if (timeRange === "30d") {
      daysToSubtract = 30
    } else if (timeRange === "7d") {
      daysToSubtract = 7
    }
    now.setDate(now.getDate() - daysToSubtract)
    return date >= now
  })

  return (
    <Card>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1 text-center sm:text-left">
          <CardTitle>Milk Production Chart</CardTitle>
          <CardDescription>
            Showing total milk production over time
          </CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger
            className="w-[160px] rounded-lg sm:ml-auto"
            aria-label="Select a value"
          >
            <SelectValue placeholder="Last 3 months" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="90d" className="rounded-lg">
              Last 3 months
            </SelectItem>
            <SelectItem value="30d" className="rounded-lg">
              Last 30 days
            </SelectItem>
            <SelectItem value="7d" className="rounded-lg">
              Last 7 days
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillDesktop" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-desktop)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-desktop)"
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
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }}
            />
            <Tooltip
              content={({ payload, label }) => {
                if (payload && payload.length) {
                  const { value } = payload[0]
                  return (
                    <div className="bg-white p-2 border rounded shadow-md">
                      <div>{new Date(label).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}</div>
                      <div>Milk Amount: {value} L</div>
                    </div>
                  )
                }
                return null
              }}
            />
            <Area
              dataKey="milk_amount"
              type="natural"
              fill="url(#fillDesktop)"
              stroke="var(--color-desktop)"
              stackId="a"
            />
            {/* <ChartLegend content={<ChartLegendContent />} /> */}
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
