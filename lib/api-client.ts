
import useSWR from "swr"

// Generic fetcher for SWR with Auth
const fetcher = async (url: string) => {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null

  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw new Error(error.message || "API Error")
  }

  return res.json()
}
// API Base URL (could be moved to env)
const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") + "/api"


/**
 * Hook to fetch jobs based on role or search criteria
 */
export function useJobs(role?: string) {
  const { data, error, isLoading } = useSWR(`${API_BASE}/jobs${role ? `?role=${role}` : ""}`, fetcher)

  return {
    jobs: data?.data || [],
    isLoading,
    isError: error,
  }
}

/**
 * Hook to fetch a single job details
 */
export function useJob(id: string) {
  const { data, error, isLoading, mutate } = useSWR(id ? `${API_BASE}/jobs/${id}` : null, fetcher)

  return {
    job: data?.data || null,
    isLoading,
    isError: error,
    mutate,
  }
}

/**
 * Hook to fetch applications for a specific student
 */
export function useApplications(userId?: string) {
  const { data, error, isLoading, mutate } = useSWR(userId ? `${API_BASE}/applications/my-applications` : null, fetcher)

  return {
    applications: data?.data || [],
    isLoading,
    isError: error || (data && !data.success),
    mutate,
  }
}

export function useAllApplications(isRecruiter?: boolean) {
  const { data, error, isLoading, mutate } = useSWR(isRecruiter ? `${API_BASE}/applications/recruiter/all` : null, fetcher)

  return {
    applications: data?.data || [],
    isLoading,
    isError: error || (data && !data.success),
    mutate,
  }
}

/**
 * Hook to fetch placement trends and analytics for admin
 */
export function usePlacementTrends(enabled = true) {
  const { data, error, isLoading } = useSWR(
    enabled ? `${API_BASE}/admin/analytics/trends` : null,
    fetcher
  )

  if (!data?.data) {
    return {
      trends: null,
      isLoading,
      isError: error || (data && !data.success),
    }
  }

  return {
    trends: {
      placementTrends: data.data.placementTrends || [],
      skillDistribution: data.data.skillDistribution || [],
    },
    isLoading,
    isError: error,
  }
}


/**
 * Hook to fetch student profile
 */
export function useStudentProfile() {
  const { data, error, isLoading, mutate } = useSWR(`${API_BASE}/student/profile`, fetcher)

  return {
    profile: data?.data || null,
    isLoading,
    isError: error,
    mutate,
  }
}

/**
 * Update student profile
 */
export async function updateStudentProfile(data: any) {
  const token = localStorage.getItem("token")
  const res = await fetch(`${API_BASE}/student/profile`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) throw new Error("Failed to update profile")
  return res.json()
}

/**
 * Apply for a job
 */
export async function applyForJob(jobId: string, coverLetter?: string) {
  const token = localStorage.getItem("token")
  // Correct endpoint based on applicationRoutes.ts
  const res = await fetch(`${API_BASE}/applications/jobs/${jobId}/apply`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ jobId, coverLetter }),
  })

  const responseData = await res.json()
  if (!res.ok) throw new Error(responseData.message || "Failed to apply for job")
  return responseData
}

/**
 * Hook to fetch applications for a specific job
 */
export function useJobApplications(jobId: string) {
  const { data, error, isLoading, mutate } = useSWR(jobId ? `${API_BASE}/applications/jobs/${jobId}/applications` : null, fetcher)

  return {
    applications: data?.data || [],
    isLoading,
    isError: error,
    mutate,
  }
}

/**
 * Create a new job
 */
export async function createJob(data: any) {
  const token = localStorage.getItem("token")
  const res = await fetch(`${API_BASE}/jobs`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  const responseData = await res.json()
  if (!res.ok) throw new Error(responseData.message || "Failed to create job")
  return responseData
}

/**
 * Update a job
 */
export async function updateJob(id: string, data: any) {
  const token = localStorage.getItem("token")
  const res = await fetch(`${API_BASE}/jobs/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) throw new Error("Failed to update job")
  return res.json()
}

/**
 * Update application status
 */
export async function updateApplicationStatus(id: string, status: string, interviewDate?: string, feedback?: string) {
  const token = localStorage.getItem("token")
  const res = await fetch(`${API_BASE}/applications/${id}/status`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status, interviewDate, feedback }),
  })

  if (!res.ok) throw new Error("Failed to update application")
  return res.json()
}

/**
 * Hook to fetch recruiter dashboard stats
 */
export function useRecruiterStats() {
  const { data, error, isLoading, mutate } = useSWR(`${API_BASE}/jobs/stats`, fetcher)
  return {
    stats: data?.data || null,
    isLoading,
    isError: error,
    mutate
  }
}

/**
 * Hook to fetch all users (Admin)
 */
export function useAdminUsers(enabled = true) {
  const { data, error, isLoading, mutate } = useSWR(
    enabled ? `${API_BASE}/admin/users` : null,
    fetcher
  )

  return {
    users: data?.data || [],
    isLoading,
    isError: error,
    mutate,
  }
}





/**
 * Hook to fetch admin dashboard stats
 */
export function useAdminDashboardStats(enabled = true) {
  const { data, error, isLoading } = useSWR(
    enabled ? `${API_BASE}/admin/dashboard/stats` : null,
    fetcher
  )

  return {
    stats: data?.data || null,
    isLoading,
    isError: error,
  }
}

/**
 * Admin create user
 */
export async function createUser(data: any) {
  const token = localStorage.getItem("token")
  const res = await fetch(`${API_BASE}/admin/users`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  const responseData = await res.json()
  if (!res.ok) throw new Error(responseData.message || "Failed to create user")
  return responseData
}

/**
 * Hook to fetch announcements
 */
export function useAnnouncements() {
  const { data, error, isLoading, mutate } = useSWR(`${API_BASE}/announcements`, fetcher)

  return {
    announcements: data?.data || [],
    isLoading,
    isError: error,
    mutate,
  }
}

/**
 * Create an announcement
 */
export async function createAnnouncement(data: any) {
  const token = localStorage.getItem("token")
  const res = await fetch(`${API_BASE}/announcements`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  const responseData = await res.json()
  if (!res.ok) throw new Error(responseData.message || "Failed to create announcement")
  return responseData
}

/**
 * Delete an announcement
 */
export async function deleteAnnouncement(id: string) {
  const token = localStorage.getItem("token")
  const res = await fetch(`${API_BASE}/announcements/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) throw new Error("Failed to delete announcement")
  return res.json()
}

/**
 * Hook to fetch system/audit logs
 */
export function useSystemLogs(enabled = true) {
  const { data, error, isLoading, mutate } = useSWR(
    enabled ? `${API_BASE}/admin/logs` : null,
    fetcher
  )

  return {
    logs: data?.data || [],
    isLoading,
    isError: error,
    mutate,
  }
}
