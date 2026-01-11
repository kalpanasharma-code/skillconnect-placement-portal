"use client"

import { Button } from "@/components/ui/button"
import { Navbar } from "@/components/navbar"
import { ArrowRight, CheckCircle2, Shield, Zap, BarChart3, Users2, Briefcase, GraduationCap } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"

export default function LandingPage() {
  const { user } = useAuth() // get user for personalized CTA

  return (
    <div className="min-h-screen bg-background">
      <Navbar role={null} />

      <main>
        {/* Hero Section */}
        <section className="relative py-24 px-4 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />

          <div className="container mx-auto text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <Zap className="h-3 w-3" />
              PLACEMENT SESSION 2025 OPEN
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 text-balance text-foreground
">
              Connecting Top Talent <br className="hidden md:block" /> with Global Opportunities
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto text-pretty">
              SkillConnect is the definitive portal for colleges to manage placement drives, student registration, and
              recruiter engagement.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href={user ? `/${user.role}` : "/login"}>
                <Button size="lg" className="rounded-full px-8 text-lg font-bold group">
                  {user ? "Go to Dashboard" : "Get Started"}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Bento Grid - Inspired by the provided dark mode card layouts */}
        <section className="py-24 px-4 border-t border-border">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-16 text-foreground">Purpose-built for every stakeholder</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Feature 1: Admin */}
              <div className="md:col-span-2 p-8 rounded-3xl border border-white/10 bg-card group hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-2 bg-primary/20 rounded-xl">
                    <BarChart3 className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold">Admin Analytics</h3>
                </div>
                <p className="text-muted-foreground text-lg mb-8 max-w-md">
                  TPOs get full visibility into placement stats, recruiter approvals, and student performance with
                  real-time dashboards.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {["Placement Rate", "Top Skills", "Salary Range", "Growth Curves"].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground
">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Feature 2: Recruiter */}
              <div className="p-8 rounded-3xl border border-border bg-card group hover:border-primary/50 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-2 bg-primary/20 rounded-xl">
                      <Briefcase className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold">Recruiter Hub</h3>
                  </div>
                  <p className="text-muted-foreground mb-8">
                    Post jobs, set eligibility, and manage applications with a streamlined recruiter interface.
                  </p>
                </div>
                <div className="h-24 w-full bg-white/5 rounded-2xl flex items-center justify-center border border-border">
                  <div className="flex -space-x-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-10 w-10 rounded-full border-2 border-card bg-muted" />
                    ))}
                  </div>
                </div>
              </div>

              {/* Feature 3: Student */}
              <div className="p-8 rounded-3xl border border-white/10 bg-card group hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-2 bg-primary/20 rounded-xl">
                    <Users2 className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold">Student Journey</h3>
                </div>
                <p className="text-muted-foreground mb-8">
                  One-click applications, automated resume parsing, and status tracking for every drive.
                </p>
                <div className="space-y-3">
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-2/3" />
                  </div>
                  <span className="text-xs text-muted-foreground">Shortlisting progress</span>
                </div>
              </div>

              {/* Feature 4: Security */}
              <div className="md:col-span-2 p-8 rounded-3xl border border-white/10 bg-card group hover:border-primary/50 transition-colors">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-2 bg-primary/20 rounded-xl">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold">Secure Data Management</h3>
                </div>
                <p className="text-muted-foreground text-lg mb-8 max-w-md">
                  Industry-standard JWT authentication and Row Level Security (RLS) ensuring student privacy.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            <span className="font-bold tracking-tight">SkillConnect</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2025 SkillConnect Placement Portal. Built for excellence.</p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-primary transition-colors">
              Terms
            </Link>
            <Link href="#" className="hover:text-primary transition-colors">
              Privacy
            </Link>
            <Link href="#" className="hover:text-primary transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
