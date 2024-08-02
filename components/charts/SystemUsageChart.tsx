"use client";

import React, { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import { LabelList, RadialBar, RadialBarChart } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

// Define chart configuration with updated color variables
const chartConfig: ChartConfig = {
  cpu_usage: {
    label: "CPU Usage",
    color: "hsl(var(--chart-1))", // Use color from MyRadarChart
  },
  used_memory: {
    label: "Used Memory",
    color: "hsl(var(--chart-2))", // Use color from MyRadarChart
  },
  disk_used: {
    label: "Disk Used",
    color: "hsl(var(--chart-3))", // Use color from MyRadarChart
  },
} satisfies ChartConfig;

// Fetch system usage statistics from the API
const fetchSystemUsage = async () => {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/system-usage/`);
    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      console.error("Failed to fetch data", response.status);
      return null;
    }
  } catch (e) {
    console.error("Error fetching data", e);
    return null;
  }
};

// Process API response data into format suitable for the chart
const processChartData = (data: any) => {
  if (!data) return [];

  return [
    { name: "CPU Usage", value: data.cpu_usage, fill: "hsl(var(--chart-1))" },
    { name: "Used Memory", value: data.used_memory / 1e9, fill: "hsl(var(--chart-2))" }, // Convert bytes to GB
    { name: "Disk Used", value: data.disk_used / 1e9, fill: "hsl(var(--chart-4))" }, // Convert bytes to GB
  ];
};

// Chart component
export function SystemUsageChart() {
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const loadChartData = async () => {
      const data = await fetchSystemUsage();
      setChartData(processChartData(data));
    };

    loadChartData();
  }, []);

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>System Usage</CardTitle>
        <CardDescription>Current system metrics</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <RadialBarChart
            data={chartData}
            startAngle={-90}
            endAngle={270}
            innerRadius={30}
            outerRadius={110}
          >
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel nameKey="name" />}
            />
            <RadialBar dataKey="value" background>
              <LabelList
                position="insideStart"
                dataKey="name"
                className="fill-white capitalize mix-blend-luminosity"
                fontSize={11}
              />
            </RadialBar>
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="leading-none text-muted-foreground">
          Showing current system metrics
        </div>
      </CardFooter>
    </Card>
  );
}
