// In a real app, this would use JWT and database verification
export type UserRole = "student" | "recruiter" | "admin" | null

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}

export const mockUsers: Record<string, User> = {
  "student@skillconnect.edu": { id: "1", name: "Dheeraj Kumar", email: "student@skillconnect.edu", role: "student" },
  "recruiter@techcorp.com": { id: "2", name: "Alex Rivera", email: "recruiter@techcorp.com", role: "recruiter" },
  "admin@skillconnect.edu": { id: "3", name: "TPO Admin", email: "admin@skillconnect.edu", role: "admin" },
}
