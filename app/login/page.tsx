"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Navbar } from "@/components/navbar"
import { GraduationCap, ArrowRight, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
// import { useAuth } from "@/lib/auth-context"

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";


export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const router = useRouter()
  const { toast } = useToast()
  // const { login } = useAuth()

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault()
  setLoading(true)

  try {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || "Login failed")
    }

    // Store token + user
    localStorage.setItem("token", data.data.token)
    localStorage.setItem("user", JSON.stringify(data.data.user))

    const role = data.data.user.role

if (role === "student") {
  window.location.href = "/student"
  return
}

if (role === "recruiter") {
  window.location.href = "/recruiter"
  return
}

if (role === "admin") {
  window.location.href = "/admin"
  return
}

// safety fallback
window.location.href = "/login"

  } catch (error: any) {
    toast({
      title: "Login Failed",
      description: error.message || "Invalid credentials",
      variant: "destructive",
    })
  } finally {
    setLoading(false)
  }
}



  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar role={null} />

      <main className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[800px] h-[400px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

        <Card className="w-full max-w-md border-white/10 bg-card/50 backdrop-blur-xl animate-in zoom-in-95 duration-500">
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto p-3 bg-primary/20 rounded-2xl w-fit mb-4">
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight">Welcome back</CardTitle>
            <CardDescription>Enter your credentials to access SkillConnect</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/5 border-white/10 focus:border-primary/50 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Button variant="link" className="text-xs p-0 text-muted-foreground hover:text-primary">
                    Forgot password?
                  </Button>
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/5 border-white/10 focus:border-primary/50 transition-colors"
                />
              </div>
              <Button type="submit" className="w-full font-bold h-11" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col gap-4 border-t border-white/5 pt-6">
            <div className="text-sm text-center text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Button variant="link" className="p-0 text-primary font-bold">
                Contact your TPO
              </Button>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-[10px] text-muted-foreground leading-relaxed">
              <strong>Demo hint:</strong>{" "}
              <span className="text-primary">john.doe@student.com</span> / student123,{" "}
              <span className="text-primary">hr@techcorp.com</span> / recruiter123,{" "}
              <span className="text-primary">admin@skillconnect.com</span> / admin123
            </div>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}
