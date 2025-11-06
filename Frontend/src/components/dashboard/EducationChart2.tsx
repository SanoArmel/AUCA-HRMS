"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import apiService from "@/lib/apiService";

interface EducationStatsDTO {
  name: string;
  value: number;
  color: string;
  academicRank: string;
}

interface EducationChartProps {
  selectedYear: string;
}

export default function EducationChart({ selectedYear }: EducationChartProps) {
  const [data, setData] = useState<EducationStatsDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchEducationStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const stats = await apiService.getEducationStatistics();
        setData(stats);

        // Calculate total
        const totalValue = stats.reduce((sum: number, item: EducationStatsDTO) => sum + item.value, 0);
        setTotal(totalValue);
      } catch (err) {
        console.error("Failed to fetch education statistics:", err);
        setError("Failed to load education statistics");
        // Fallback to empty data
        setData([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };

    fetchEducationStats();
  }, [selectedYear]); // Re-fetch when year changes

  if (loading) {
    return (
      <Card className="bg-[#E0E2E5] backdrop-blur-sm border-0">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <CardTitle className="text-base font-medium">Workers Education Level</CardTitle>
            <Select defaultValue={selectedYear}>
              <SelectTrigger className="w-[70px] h-7 text-xs bg-background border-0">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2022">2022</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full h-[200px] flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-[#E0E2E5] backdrop-blur-sm border-0">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <CardTitle className="text-base font-medium">Workers Education Level</CardTitle>
            <Select defaultValue={selectedYear}>
              <SelectTrigger className="w-[70px] h-7 text-xs bg-background border-0">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2022">2022</SelectItem>
                <SelectItem value="2023">2023</SelectItem>
                <SelectItem value="2024">2024</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full h-[200px] flex items-center justify-center">
            <p className="text-red-500 text-sm">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-[#E0E2E5] backdrop-blur-sm border-0">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-base font-medium">Workers Education Level</CardTitle>
          <Select defaultValue={selectedYear}>
            <SelectTrigger className="w-[70px] h-7 text-xs bg-background border-0">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2022">2022</SelectItem>
              <SelectItem value="2023">2023</SelectItem>
              <SelectItem value="2024">2024</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full h-[200px] flex items-center justify-center relative">
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center text-gray-500">
              <p className="text-sm">No data available</p>
            </div>
          )}

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-semibold">{total}</span>
            <span className="text-xs text-muted-foreground">Total</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 -mt-[9rem] mr-3 float-right">
          {data.map((item, index) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
              <div className="flex items-baseline gap-1">
                <span className="text-xs">{2025 - index}</span>
                <span className="text-xs text-muted-foreground">({item.value})</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}