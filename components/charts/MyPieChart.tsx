"use client";

import * as React from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Label, Pie, PieChart, Sector } from "recharts";
import { PieSectorDataItem } from "recharts/types/polar/Pie";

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
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";

const getDateRangeDescription = () => {
  const today = new Date();
  const currentMonth = today.getMonth(); // 0-based index
  const currentYear = today.getFullYear();

  // Calculate the start date 6 months ago
  const startMonth = (currentMonth - 6 + 12) % 12;
  const startYear = currentMonth - 6 < 0 ? currentYear - 1 : currentYear;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const startMonthName = monthNames[startMonth];
  const endMonthName = monthNames[currentMonth];

  return `${startMonthName} ${startYear} - ${endMonthName} ${currentYear}`;
};

const initialChartData = [
  { category: "farmers", Users: 0, fill: "var(--color-farmers)" },
  { category: "customers", Users: 0, fill: "var(--color-customers)" },
  { category: "shop_owners", Users: 0, fill: "#4a90e2" },
  { category: "admins", Users: 0, fill: "var(--color-admins)" },
];

const chartConfig = {
  Users: {
    label: "Users",
  },
  farmers: {
    label: "Farmers",
    color: "hsl(var(--chart-1))",
  },
  customers: {
    label: "Customers",
    color: "hsl(var(--chart-2))",
  },
  shop_owners: {
    label: "Shop Owners",
    color: "#4a90e2",
  },
  admins: {
    label: "Admins",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig;

export function MyPieChart() {
  const [activeIndex, setActiveIndex] = React.useState<number>(-1);
  const [chartData, setChartData] = React.useState(initialChartData);

  const [previousMonthUserCount, setPreviousMonthUserCount] = React.useState(0);
  const [currentMonthUserCount, setCurrentMonthUserCount] = React.useState(0);
  const [usersPercentage, setUsersPercentage] = React.useState(0);
  const [usersStatus, setUsersStatus] = React.useState("")

  React.useEffect(() => {
    const getTotalUsersByRoles = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get_total_users_by_role/`);
        if (response.ok) {
          const data = await response.json();
          const updatedChartData = [
            { category: "farmers", Users: data.Farmers, fill: "var(--color-farmers)" },
            { category: "customers", Users: data.Customers, fill: "var(--color-customers)" },
            { category: "shop_owners", Users: data.Shop_Owners, fill: "#4a90e2" },
            { category: "admins", Users: data.Admins, fill: "var(--color-admins)" },
          ];
          setChartData(updatedChartData);
        } else {
          throw new Error("Failed to fetch data");
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    const getUserStatsByMonth = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_PUBLIC_URL}/get-users-stats-by-month/`);
        if (response.ok) {
          const data = await response.json();
          setPreviousMonthUserCount(data.previous_month_users);
          setCurrentMonthUserCount(data.current_month_users);
          const percentageChange = data.percentage_change;
          const formattedPercentage = percentageChange.toFixed(2);
          setUsersPercentage(parseFloat(formattedPercentage)); // if you need a number
          setUsersStatus(data.change_status);
        }
      } catch (e) {
        console.error("Error fetching user stats by month:", e);
      }
    };

    getTotalUsersByRoles();
    getUserStatsByMonth();
  }, []);

  const handlePieClick = (data: any, index: number) => {
    setActiveIndex((prevIndex) => (prevIndex === index ? -1 : index));
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>Users by Category</CardTitle>
        <CardDescription>{getDateRangeDescription()}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px] pb-0 [&_.recharts-pie-label-text]:fill-foreground"
        >
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Pie
              data={chartData}
              dataKey="Users"
              nameKey="category"
              innerRadius={40}
              strokeWidth={5}
              activeIndex={activeIndex !== -1 ? activeIndex : undefined}
              onClick={handlePieClick}
              activeShape={({ outerRadius = 0, ...props }: PieSectorDataItem) => (
                <g>
                  <Sector {...props} outerRadius={outerRadius + 10} />
                  <Sector
                    {...props}
                    outerRadius={outerRadius + 25}
                    innerRadius={outerRadius + 12}
                  />
                </g>
              )}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    const activeData = chartData[activeIndex];
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold"
                        >
                          {activeData?.Users.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          Users
                        </tspan>
                      </text>
                    );
                  }
                  return null;
                }}
              />
            </Pie>
            <ChartLegend
              content={<ChartLegendContent nameKey="category" />}
              className="-translate-y-2  flex   gap-2 justify-between [&>*]:basis-1/4 [&>*]:justify-center"
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 font-medium leading-none">
          Trending {usersStatus === "increase" ? "up" : "down"} by {usersPercentage}% this month
          {usersStatus === "increase" ? (
            <TrendingUp className="h-4 w-4 text-green-500" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-500" />
          )}
        </div>
        <div className="leading-none text-muted-foreground">
          Showing total Users for the last 6 months
        </div>
      </CardFooter>
    </Card>
  );
}
