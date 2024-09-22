"use client";

import React, { useEffect, useState } from "react";
import { Bar, BarChart, XAxis,YAxis  } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// Define chart configuration
const chartConfig: ChartConfig = {
  totalFarmers: {
    label: "Total Farmers",
    color: "hsl(var(--chart-1))",
  },
  totalSubscribedFarmers: {
    label: "Subscribed Farmers",
    color: "hsl(var(--chart-2))",
  },
};

// Fetch subscription statistics from the API
const fetchSubscriptionStats = async () => {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-subscription-statistics/`);
    if (response.ok) {
      const data = await response.json();
      return data; // Return the fetched data
    } else {
      console.error("Failed to fetch data", response.status);
      return [];
    }
  } catch (e) {
    console.error("Error fetching data", e);
    return [];
  }
};

// Process API response data into format suitable for the chart
const processChartData = (data: any[]) => {
  return data.map(item => ({
    date: item.month,
    totalFarmers: item.total_farmers,
    totalSubscribedFarmers: item.total_subscribed_farmers,
  })).reverse(); // Reverse the order of the data
};

// Chart component
export function MyRadarChart() {
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const loadChartData = async () => {
      const data = await fetchSubscriptionStats();
      setChartData(processChartData(data));
    };

    loadChartData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Subscriptions Growth</CardTitle>
        <CardDescription> Subscriptions for last 6 months</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer  className=" h-72 w-full" config={chartConfig}>
          <BarChart data={chartData} margin={{
              left: 12,
              right: 12,
            }}>
            <XAxis
              dataKey="date"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => {
                // Display month with year
                return value; // Value is already formatted
              }}
            />
            <YAxis  />
            <Bar
              dataKey="totalFarmers"
              stackId="a"
              fill="var(--color-totalFarmers)"
              radius={[0, 0, 4, 4]}
            />
            <Bar
              dataKey="totalSubscribedFarmers"
              stackId="a"
              fill="var(--color-totalSubscribedFarmers)"
              radius={[4, 4, 0, 0]}
            />
            <ChartTooltip
              content={<ChartTooltipContent indicator="line" />}
              cursor={false}
              defaultIndex={1}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
