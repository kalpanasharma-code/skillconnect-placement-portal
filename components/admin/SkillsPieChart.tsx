"use client"

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts"

interface SkillsPieChartProps {
    data: any[]
    colors: string[]
}

export function SkillsPieChart({ data, colors }: SkillsPieChartProps) {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
                <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={5}
                    cornerRadius={4}
                    stroke="none"
                    labelLine={{ stroke: '#6b7280', strokeWidth: 1 }}
                    label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(1)}%`}
                >
                    {data?.map((_: any, i: number) => (
                        <Cell key={i} fill={colors[i % colors.length]} />
                    ))}
                </Pie>
                <Tooltip
                    contentStyle={{ backgroundColor: "#fff", borderRadius: "8px", border: "1px solid #e5e7eb", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                    itemStyle={{ color: "#374151", fontWeight: "500" }}
                    formatter={(value: any) => [`${value} Students`, "Count"]}
                />
            </PieChart>
        </ResponsiveContainer>
    )
}
