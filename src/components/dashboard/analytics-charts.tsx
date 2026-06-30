"use client"

import * as React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, PieChart, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react"

interface ICategoryData {
  name: string
  count: number
  percentage: number
  color: string
}

interface IStatusData {
  status: string
  count: number
  color: string
}

export default function AnalyticsCharts() {
  // Mock data representing database aggregations
  const categoryData: ICategoryData[] = [
    { name: "Roads & Infrastructure", count: 42, percentage: 35, color: "#3b82f6" },
    { name: "Sanitation & Waste", count: 30, percentage: 25, color: "#10b981" },
    { name: "Public Safety", count: 21, percentage: 18, color: "#f43f5e" },
    { name: "Water & Utilities", count: 18, percentage: 15, color: "#f59e0b" },
    { name: "Parks & Recreation", count: 9, percentage: 7, color: "#22c55e" },
  ]

  const statusData: IStatusData[] = [
    { status: "Open", count: 28, color: "bg-amber-500" },
    { status: "Verified", count: 42, color: "bg-emerald-500" },
    { status: "In Progress", count: 18, color: "bg-blue-500" },
    { status: "Resolved", count: 142, color: "bg-indigo-500" },
  ]

  // Donut Chart calculations
  let accumulatedPercentage = 0

  return (
    <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
      {/* Category Breakdown (Donut Chart using SVG) */}
      <Card className="border-neutral-900 bg-neutral-900/30 text-white backdrop-blur-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <PieChart className="h-4 w-4 text-primary" />
            Issues by Category
          </CardTitle>
          <CardDescription className="text-neutral-500 text-xs">
            Percentage distribution of municipal complaints
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-6 py-4">
          {/* SVG Donut */}
          <div className="relative h-32 w-32 flex-shrink-0">
            <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
              {/* Outer background circle */}
              <circle
                cx="18"
                cy="18"
                r="15.915"
                fill="none"
                stroke="#171717"
                strokeWidth="3"
              />
              
              {categoryData.map((item, idx) => {
                const strokeDasharray = `${item.percentage} ${100 - item.percentage}`
                const strokeDashoffset = 100 - accumulatedPercentage
                accumulatedPercentage += item.percentage

                return (
                  <circle
                    key={idx}
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="none"
                    stroke={item.color}
                    strokeWidth="3.2"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500 ease-in-out hover:stroke-[3.8]"
                  />
                )
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-extrabold">120</span>
              <span className="text-[10px] text-neutral-500 font-semibold uppercase">Total</span>
            </div>
          </div>

          {/* Legend list */}
          <div className="flex-1 w-full space-y-2.5">
            {categoryData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-neutral-300 font-medium">{item.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-neutral-500 font-semibold">{item.count}</span>
                  <span className="text-neutral-400 font-bold w-8 text-right">{item.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Status Metrics (Bar Chart using Tailwind divs) */}
      <Card className="border-neutral-900 bg-neutral-900/30 text-white backdrop-blur-md">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <BarChart className="h-4 w-4 text-primary" />
            Issue Resolution Rates
          </CardTitle>
          <CardDescription className="text-neutral-500 text-xs">
            Workload distribution and status breakdown
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 py-4">
          {statusData.map((item, idx) => {
            const maxCount = 150
            const fillWidth = `${(item.count / maxCount) * 100}%`

            return (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-neutral-300">{item.status}</span>
                  <span className="text-neutral-400">{item.count} tickets</span>
                </div>
                <div className="h-3 w-full bg-neutral-950 rounded-full overflow-hidden border border-neutral-900">
                  <div
                    className={`${item.color} h-full rounded-full transition-all duration-1000 ease-out`}
                    style={{ width: fillWidth }}
                  />
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
