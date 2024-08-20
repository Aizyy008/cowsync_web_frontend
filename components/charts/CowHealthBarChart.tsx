"use client"

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react"; // Import arrow icons
import { Bar, BarChart, CartesianGrid, XAxis, Tooltip } from "recharts";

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
  ChartTooltipContent,
} from "@/components/ui/chart";

// Define chart configuration with colors
const chartConfig: ChartConfig = {
  unhealthy: {
    label: "Unhealthy",
    color: "hsl(var(--chart-1))", // Orange
  },
  healthy: {
    label: "Healthy",
    color: "hsl(var(--chart-2))", // Green
  },
};

// Define types for the fetched data
interface HealthStatsItem {
  month: string;
  healthy: number;
  unhealthy: number;
}

interface HealthStatsResponse {
  stats: HealthStatsItem[];
  comparison: {
    healthy_percentage: number;
    unhealthy_percentage: number;
    healthy_trend: "increasing" | "decreasing";
    unhealthy_trend: "increasing" | "decreasing";
  };
}

// Fetch farm health statistics
async function fetchFarmHealthStats(): Promise<HealthStatsResponse> {
  const farmId = localStorage.getItem('farm_id');
  
  if (!farmId) {
    throw new Error('Farm ID not found in local storage.');
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-farm-cow-health-stats/farm/${farmId}/`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch farm health statistics.');
  }

  return response.json();
}

// Format month for display
function formatMonth(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString('default', { month: 'short', year: 'numeric' });
}

// Component for displaying cow health statistics
export function CowHealthBarChart() {
  const [chartData, setChartData] = useState<HealthStatsItem[]>([]);
  const [comparison, setComparison] = useState<HealthStatsResponse['comparison']>({
    healthy_percentage: 0,
    unhealthy_percentage: 0,
    healthy_trend: "decreasing",
    unhealthy_trend: "decreasing",
  });
  const [monthsRange, setMonthsRange] = useState<string>('');

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchFarmHealthStats();
        
        // Sort data by month in ascending order (earliest month first)
        const sortedData = data.stats.sort((a, b) => {
          const dateA = new Date(a.month);
          const dateB = new Date(b.month);
          return dateA.getTime() - dateB.getTime(); // Ascending order
        });
        
        setChartData(sortedData);
        setComparison(data.comparison);

        // Set the month range for display
        if (sortedData.length > 0) {
          const firstMonth = formatMonth(sortedData[0].month);
          const lastMonth = formatMonth(sortedData[sortedData.length - 1].month);
          setMonthsRange(`${firstMonth} - ${lastMonth}`);
        }
      } catch (error) {
        console.error("Error fetching farm health stats:", error);
      }
    }

    loadData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cows Health Statistics</CardTitle>
        <CardDescription>{monthsRange || 'Loading...'}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => new Date(value).toLocaleString('default', { month: 'short' })}
            />
            <Tooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            {/* Unhealthy */}
            <Bar dataKey="unhealthy" fill={chartConfig.unhealthy.color} radius={4} />
            {/* Healthy */}
            <Bar dataKey="healthy" fill={chartConfig.healthy.color} radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 font-medium leading-none">
          {comparison.healthy_trend === "increasing" && (
            <span className="flex items-center">
              Trending up by {comparison.healthy_percentage.toFixed(2)}% this month{" "}
              <TrendingUp className="h-4 w-4 ml-1" />
            </span>
          )}
          {comparison.healthy_trend === "decreasing" && (
            <span className="flex items-center">
              Trending down by {comparison.healthy_percentage.toFixed(2)}% this month{" "}
              <TrendingDown className="h-4 w-4 ml-1" />
            </span>
          )}
        </div>
        <div className="leading-none text-muted-foreground">
          Showing cow health statistics for the recent 6 months
        </div>
      </CardFooter>
    </Card>
  );
}
