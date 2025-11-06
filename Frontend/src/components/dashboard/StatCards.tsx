"use client";

import { useState, useEffect } from "react";
import { Users, Clock, GlobeIcon, UserPlus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import apiService from "@/lib/apiService";

interface DashboardStatsDTO {
  title: string;
  value: number;
  total: number;
  percentage: number;
  trend: string;
  bgColor: string;
  icon: string;
}

interface StatCardProps {
  title: string;
  value: number;
  total: number;
  percentage: number;
  trend: "up" | "down" | "neutral";
  icon: React.ReactNode;
  bgColor: string;
}

function StatCard({
  title,
  value,
  total,
  percentage,
  trend,
  icon,
  bgColor,
}: StatCardProps) {
  return (
    <Card className="bg-white shadow-none rounded-xl overflow-hidden border border-gray-200">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "w-9 h-9 rounded-full flex items-center justify-center"
            )}
            style={{ backgroundColor: bgColor }}
          >
            {icon}
          </div>

          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-lg font-semibold">{value}</span>
              <span className="text-sm text-muted-foreground">/{total}</span>
            </div>
            <p
              className={cn(
                "text-xs mt-0.5",
                trend === "up"
                  ? "text-emerald-500"
                  : trend === "down"
                    ? "text-red-500"
                    : "text-amber-500"
              )}
            >
              {percentage.toFixed(1)}%
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Helper function to get icon component based on icon name
const getIconComponent = (iconName: string) => {
  switch (iconName) {
    case "Users":
      return <Users className="h-4 w-4 text-white" />;
    case "Clock":
      return <Clock className="h-4 w-4 text-white" />;
    case "GlobeIcon":
      return <GlobeIcon className="h-4 w-4 text-white" />;
    case "UserPlus":
      return <UserPlus className="h-4 w-4 text-white" />;
    default:
      return <Users className="h-4 w-4 text-white" />;
  }
};

export default function StatCards() {
  const [statData, setStatData] = useState<DashboardStatsDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const stats = await apiService.getDashboardStatistics();
        setStatData(stats);
      } catch (err) {
        console.error("Failed to fetch dashboard statistics:", err);
        setError("Failed to load dashboard statistics");
        setStatData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="bg-white shadow-none rounded-xl overflow-hidden border border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                  <div className="h-6 bg-gray-200 rounded animate-pulse mb-1"></div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-1/2"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="col-span-full">
          <Card className="bg-white shadow-none rounded-xl overflow-hidden border border-gray-200">
            <CardContent className="p-4">
              <p className="text-red-500 text-center">{error}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {statData.map((stat) => (
        <StatCard
          key={stat.title}
          title={stat.title}
          value={stat.value}
          total={stat.total}
          percentage={stat.percentage}
          trend={stat.trend as "up" | "down" | "neutral"}
          icon={getIconComponent(stat.icon)}
          bgColor={stat.bgColor}
        />
      ))}
    </div>
  );
}
