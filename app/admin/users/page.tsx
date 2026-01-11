"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Search, UserPlus, Filter, MoreVertical, ShieldCheck, User, Trash2, Edit, CheckCircle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { createUser } from "@/lib/api-client"
import { BulkUploadDialog } from "@/components/admin/BulkUploadDialog"
import { FileDown } from "lucide-react"

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"


export default function UserManagementPage() {
  const router = useRouter()
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isError, setIsError] = useState(false)

  // Search and Filter state
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "student"
  })
  const [createLoading, setCreateLoading] = useState(false)

  // Current User state
  const [currentUser, setCurrentUser] = useState<any>(null)

  // Edit Dialog state
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<any>(null)
  const [updateLoading, setUpdateLoading] = useState(false)

  // Delete Confirmation state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<string | null>(null)
  const [deletePassword, setDeletePassword] = useState("")
  const [isSelfDelete, setIsSelfDelete] = useState(false)

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        router.push("/login")
        return
      }

      const res = await fetch(`${API_BASE}/api/admin/users`
        , {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

      if (!res.ok) throw new Error("Failed to fetch users")

      const data = await res.json()
      setUsers(data.data)
    } catch (err) {
      console.error(err)
      setIsError(true)
    } finally {
      setLoading(false)
    }
  }

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const res = await fetch(`${API_BASE}/api/auth/profile`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (res.ok) {
        const data = await res.json()
        setCurrentUser(data.data.user)
      }
    } catch (err) {
      console.error("Failed to fetch current user", err)
    }
  }

  useEffect(() => {
    const storedUser = localStorage.getItem("user")

    if (!storedUser) {
      router.replace("/login")
      return
    }

    const parsedUser = JSON.parse(storedUser)

    if (parsedUser.role !== "admin") {
      router.replace("/login")
      return
    }

    fetchUsers()
    fetchCurrentUser()
  }, [])


  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreateLoading(true)

    try {
      await createUser(newUser)

      // Success
      setIsDialogOpen(false)
      setNewUser({ name: "", email: "", password: "", role: "student" })
      fetchUsers() // Refresh list
    } catch (err: any) {
      console.error(err)
      alert(err.message || "Failed to create user")
    } finally {
      setCreateLoading(false)
    }
  }

  const confirmDeleteUser = async () => {
    if (!userToDelete) return

    try {
      const token = localStorage.getItem("token")

      // Verify password if self-delete
      if (isSelfDelete) {
        if (!deletePassword) {
          alert("Please enter your password to confirm.")
          return
        }

        const verifyRes = await fetch(`${API_BASE}/api/auth/verify-password`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ password: deletePassword })
        })

        if (!verifyRes.ok) {
          alert("Incorrect password.")
          return
        }
      }

      const res = await fetch(`${API_BASE}/api/admin/users/${userToDelete}`, {

        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.message || "Failed to delete user")
      }

      // If self delete, redirect to login
      if (isSelfDelete) {
        localStorage.removeItem("token")
        router.push("/login")
        return
      }

      fetchUsers()
      setIsDeleteOpen(false)
      setUserToDelete(null)
      setDeletePassword("")
      setIsSelfDelete(false)
    } catch (err: any) {
      console.error(err)
      alert(err.message || "Failed to delete user")
    }
  }

  const handleApproveUser = async (userId: string) => {
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`${API_BASE}/api/admin/users/${userId}/status`, {

        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: "active" })
      })

      if (!res.ok) throw new Error("Failed to approve user")

      fetchUsers()
    } catch (err) {
      console.error(err)
      alert("Failed to approve user")
    }
  }

  const handleDeleteClick = (userId: string) => {
    setUserToDelete(userId)
    if (currentUser && currentUser.id === userId) {
      setIsSelfDelete(true)
    } else {
      setIsSelfDelete(false)
    }
    setDeletePassword("")
    setIsDeleteOpen(true)
  }

  const openEditDialog = (user: any) => {
    setEditingUser({ ...user })
    setIsEditOpen(true)
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    setUpdateLoading(true)

    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`${API_BASE}/api/admin/users/${editingUser._id}`, {

        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: editingUser.name,
          email: editingUser.email,
          role: editingUser.role
        })
      })

      if (!res.ok) throw new Error("Failed to update user")

      setIsEditOpen(false)
      setEditingUser(null)
      fetchUsers()
    } catch (err) {
      console.error(err)
      alert("Failed to update user")
    } finally {
      setUpdateLoading(false)
    }
  }

  // Filter users based on search query and role filter
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesRole = roleFilter === "all" || user.role === roleFilter

    return matchesSearch && matchesRole
  })

  return (
    <div className="h-screen flex flex-col bg-background">
      <Navbar role="admin" />

      <main className="flex-1 flex flex-col container mx-auto px-4 pt-8 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">User Management</h1>
            <p className="text-muted-foreground">Approve new recruiters and manage student access.</p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                const csvContent = "data:text/csv;charset=utf-8," +
                  "Name,Email,Role,Status\n" +
                  filteredUsers.map(u => `${u.name},${u.email},${u.role},${u.status}`).join("\n");
                const encodedUri = encodeURI(csvContent);
                const link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", "users_report.csv");
                document.body.appendChild(link);
                link.click();
              }}
            >
              <FileDown className="h-4 w-4" />
              Export
            </Button>

            <BulkUploadDialog onSuccess={fetchUsers} />

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground font-bold gap-2">
                  <UserPlus className="h-4 w-4" />
                  Add New User
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New User</DialogTitle>
                  <DialogDescription>
                    Create a new user account. They will receive an email with their credentials.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateUser} className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      value={newUser.role}
                      onValueChange={(value) => setNewUser({ ...newUser, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="recruiter">Recruiter</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={createLoading}>
                      {createLoading ? "Creating..." : "Create User"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Card className="flex-1 flex flex-col border-white/10 bg-card/50 overflow-hidden mb-4">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-bold">All Users</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  className="pl-9 h-9 w-[200px] bg-white/5 border-white/10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-9 w-9 border-white/10 bg-transparent">
                    <Filter className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Filter by Role</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuRadioGroup value={roleFilter} onValueChange={setRoleFilter}>
                    <DropdownMenuRadioItem value="all">All Roles</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="student">Student</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="recruiter">Recruiter</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="admin">Admin</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden">
            <div className="rounded-md border border-white/5 overflow-hidden h-full">
              <div className="h-full overflow-y-auto relative">
                <table className="w-full caption-bottom text-sm text-left">
                  <TableHeader className="border-b border-white/5">
                    <TableRow className="hover:bg-transparent border-white/5">
                      <TableHead className="sticky top-0 z-20 text-black w-[300px] bg-secondary rounded-tl-md">User</TableHead>
                      <TableHead className="sticky top-0 z-20 text-black w-[100px] bg-secondary">Role</TableHead>
                      <TableHead className="sticky top-0 z-20 text-black w-[100px] bg-secondary">Status</TableHead>
                      <TableHead className="sticky top-0 z-20 text-right text-black w-[100px] pr-8 bg-secondary rounded-tr-md">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          Loading...
                        </TableCell>
                      </TableRow>
                    ) : filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          No users found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((user) => (
                        <TableRow key={user._id} className="border-white/5 hover:bg-white/5">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                                {user.role === "admin" ? (
                                  <ShieldCheck className="h-4 w-4 text-primary" />
                                ) : (
                                  <User className="h-4 w-4 text-primary" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-sm">{user.name}</p>
                                <p className="text-xs text-muted-foreground">{user.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize text-xs bg-white/5 border-white/10">
                              {user.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {/* Using inline styles or conditional classes for status colors */}
                              <div
                                className={`h-1.5 w-1.5 rounded-full ${user.status === "active" ? "bg-emerald-500" : "bg-amber-500"}`}
                              />
                              <span className="text-xs capitalize">{user.status || 'active'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right pr-8">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10">
                                  <MoreVertical className="h-4 w-4 text-muted-foreground" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {user.status === "pending" && (
                                  <DropdownMenuItem onClick={() => handleApproveUser(user._id)} className="text-green-600 hover:text-green-600 focus:text-green-600">
                                    <CheckCircle className="mr-2 h-4 w-4" /> Approve
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => openEditDialog(user)}>
                                  <Edit className="mr-2 h-4 w-4" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDeleteClick(user._id)} className="text-red-500 hover:text-red-500 focus:text-red-500">
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>

        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>
                Update user details.
              </DialogDescription>
            </DialogHeader>
            {editingUser && (
              <form onSubmit={handleUpdateUser} className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-name">Name</Label>
                  <Input
                    id="edit-name"
                    value={editingUser.name}
                    onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-role">Role</Label>
                  <Select
                    value={editingUser.role}
                    onValueChange={(value) => setEditingUser({ ...editingUser, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="recruiter">Recruiter</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={updateLoading}>
                    {updateLoading ? "Updating..." : "Update User"}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Confirm Deletion</DialogTitle>
              <DialogDescription>
                {isSelfDelete
                  ? "You are about to delete YOUR OWN account. This action cannot be undone and you will be logged out immediately. Please confirm your password."
                  : "Are you sure you want to delete this user? This action cannot be undone."}
              </DialogDescription>
            </DialogHeader>

            {isSelfDelete && (
              <div className="grid gap-4 py-2">
                <div className="grid gap-2">
                  <Label htmlFor="confirm-password">Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Enter your password"
                  />
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDeleteUser}>
                {isSelfDelete ? "Confirm Deletion" : "Delete User"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main >
    </div >
  )
}
