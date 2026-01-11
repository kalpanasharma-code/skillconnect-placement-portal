import { NextResponse } from "next/server"

export async function GET() {
  // Simulate database fetch
  return NextResponse.json({
    stats: [
      { label: "Applied Jobs", value: "12", color: "text-primary" },
      { label: "Shortlisted", value: "3", color: "text-emerald-500" },
      { label: "Pending", value: "9", color: "text-amber-500" },
    ],
    upcomingDrives: [
      { company: "Google", date: "Oct 24, 2025", role: "SDE Intern", ctc: "1.2L PM" },
      { company: "Microsoft", date: "Oct 28, 2025", role: "Software Engineer", ctc: "44 LPA" },
      { company: "Nvidia", date: "Nov 02, 2025", role: "ASIC Design", ctc: "38 LPA" },
    ],
    recentApplications: [
      { id: "1", role: "Software Engineer I", company: "TechCorp Inc.", status: "Shortlisted", time: "2 days ago" },
      { id: "2", role: "Frontend Developer", company: "WebFlow", status: "Applied", time: "4 days ago" },
      { id: "3", role: "Backend Architect", company: "DataSystems", status: "Rejected", time: "1 week ago" },
    ],
  })
}
