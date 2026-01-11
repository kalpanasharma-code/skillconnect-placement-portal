import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    placementData: [
      { name: "2020", rate: 75 },
      { name: "2021", rate: 82 },
      { name: "2022", rate: 88 },
      { name: "2023", rate: 94 },
      { name: "2024", rate: 91 },
    ],
    skillData: [
      { name: "React", value: 400 },
      { name: "Python", value: 300 },
      { name: "Java", value: 300 },
      { name: "Node.js", value: 200 },
    ],
    stats: [
      { label: "Total Students", value: "1,240", change: "+12%" },
      { label: "Recruiters", value: "86", change: "+5%" },
      { label: "Active Jobs", value: "142", change: "+18%" },
      { label: "Avg CTC", value: "14.2 LPA", change: "+22%" },
    ],
  })
}
