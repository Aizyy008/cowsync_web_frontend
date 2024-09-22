"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import numeral from "numeral";

const chartConfig: ChartConfig = {
  views: {
    label: "Revenue",
  },
  desktop: {
    label: "IOT Devices Revenue",
    color: "hsl(var(--chart-1))",
  },
  mobile: {
    label: "Subscriptions Revenue",
    color: "hsl(var(--chart-2))",
  },
};

export function MyBarChart() {
  const [activeChart, setActiveChart] = React.useState<keyof typeof chartConfig>("desktop");
  const [totalDeviceRevenue, setTotalDeviceRevenue] = React.useState("");
  const [totalSubscriptionRevenue, setTotalSubscriptionRevenue] = React.useState("");
  const [chartData, setChartData] = React.useState<any[]>([]);

  const fetchSubscriptionStats = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-subscription-statistics/`);
      if (response.ok) {
        const data = await response.json();
        // Process and set chart data
        setChartData(processChartData(data));
      } else {
        console.error("Failed to fetch data", response.status);
      }
    } catch (e) {
      console.error("Error fetching data", e);
    }
  };

  const fetchSubscriptionRevenue = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-subscriptions-revenue/`);
      if (response.ok) {
        const data = await response.json();
        const formattedRevenue = numeral(data.total_revenue).format('0.0a'); // Format as desired
        setTotalSubscriptionRevenue(formattedRevenue);
      } else {
        console.error("Failed to fetch data", response.status);
        return [];
      }
    } catch (e) {
      console.error("Error fetching data", e);
      return [];
    }
  };
  const getDevicesRevenue = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-device-revenue/`)
      if (response.ok) {
        const data = await response.json()
        const formattedRevenue = numeral(data.total_price).format('0.0a'); // Format as desired
        setTotalDeviceRevenue(formattedRevenue)
      } else {
        console.error("Failed to fetch data", response.status)
      }
    } catch (e) {
      console.error('Error fetching devices revenue:', e)
    }
  };
  const processChartData = (data: any[]) => {
    if (!Array.isArray(data)) {
      console.error("Invalid data format:", data);
      return [];
    }
    
    // Map and sort data
    const mappedData = data.map(item => ({
      date: item.month,
      desktop:item.total_device_revenue,
      mobile: item.total_subscription_revenue
    }));
    
    // Sort by month in ascending order
    mappedData.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });
    
    return mappedData;
  };

  React.useEffect(() => {
    fetchSubscriptionStats();
    fetchSubscriptionRevenue();
    getDevicesRevenue();

  }, []);

  // Calculate total revenue
  React.useEffect(() => {
    if (chartData.length > 0) {
      
    }
  }, [chartData]);

  const total = React.useMemo(
    () => ({
      desktop: totalDeviceRevenue + " Pkr",
      mobile: totalSubscriptionRevenue + " Pkr"
    }),
    [totalDeviceRevenue, totalSubscriptionRevenue]
  );

  return (
    <Card>
      <CardTitle className="m-5">Total Revenue</CardTitle>
      <CardHeader className="flex flex-col items-stretch space-y-0 border-b p-0 sm:flex-row">
        <div className="flex">
          {["desktop", "mobile"].map((key) => {
            const chart = key as keyof typeof chartConfig;
            return (
              <button
                key={chart}
                data-active={activeChart === chart}
                className="relative z-30 flex flex-1 flex-col justify-center gap-1 border px-6 py-4 text-center even:border-l data-[active=true]:bg-muted/50 sm:border-l sm:border-t sm:px-8 sm:py-6"
                onClick={() => setActiveChart(chart)}
              >
                <span className="text-xs text-muted-foreground flex-inline">
                  {chartConfig[chart].label}
                </span>
                <span className="text-lg font-bold leading-none sm:text-lg ">
                  {total[key as keyof typeof total].toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>
      
      <CardContent className="px-2 sm:p-6">
        <ChartContainer
          config={chartConfig}
          className=" h-72 w-full"
        >
          <BarChart
            data={chartData}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                // Display month names
                return value;
              }}
            />
            <YAxis  />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-[150px]"
                  nameKey="views"
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                  }}
                />
              }
            />
            <Bar dataKey={activeChart} fill={`var(--color-${activeChart})`} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
