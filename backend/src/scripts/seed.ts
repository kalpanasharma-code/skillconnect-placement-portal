import dotenv from "dotenv"
import User from "../models/User"
import Student from "../models/Student"
import Recruiter from "../models/Recruiter"
import Job from "../models/Job"
import Application from "../models/Application"
import connectDB from "../config/database"

dotenv.config()

const seedData = async () => {
  try {
    await connectDB()

    // Clear existing data
    console.log("Clearing existing data...")
    await User.deleteMany({})
    await Student.deleteMany({})
    await Recruiter.deleteMany({})
    await Job.deleteMany({})
    await Application.deleteMany({})

    console.log("Creating users...")

    // Create Admin
    await User.create({
      email: "admin@skillconnect.com",
      password: "admin123",
      name: "Admin User",
      role: "admin",
      status: "active",
    })

    // Create Students
    const student1User = await User.create({
      email: "john.doe@student.com",
      password: "student123",
      name: "John Doe",
      role: "student",
      status: "active",
    })

    const student1 = await Student.create({
      userId: student1User._id,
      rollNumber: "CS2021001",
      department: "Computer Science",
      cgpa: 8.5,
      skills: ["JavaScript", "React", "Node.js", "MongoDB"],
      graduationYear: 2025,
      phone: "9876543210",
      profileComplete: true,
    })

    const student2User = await User.create({
      email: "jane.smith@student.com",
      password: "student123",
      name: "Jane Smith",
      role: "student",
      status: "active",
    })

    const student2 = await Student.create({
      userId: student2User._id,
      rollNumber: "CS2021002",
      department: "Computer Science",
      cgpa: 9.2,
      skills: ["Python", "Machine Learning", "TensorFlow", "Data Analysis"],
      graduationYear: 2025,
      phone: "9876543211",
      profileComplete: true,
    })

    const student3User = await User.create({
      email: "alex.johnson@student.com",
      password: "student123",
      name: "Alex Johnson",
      role: "student",
      status: "active",
    })

    const student3 = await Student.create({
      userId: student3User._id,
      rollNumber: "ME2021001",
      department: "Mechanical Engineering",
      cgpa: 7.8,
      skills: ["CAD", "AutoCAD", "SolidWorks", "Design"],
      graduationYear: 2025,
      phone: "9876543212",
      profileComplete: true,
    })

    console.log("Creating recruiters...")

    // Create Recruiters
    const recruiter1User = await User.create({
      email: "hr@techcorp.com",
      password: "recruiter123",
      name: "Sarah Wilson",
      role: "recruiter",
      status: "active",
    })

    const recruiter1 = await Recruiter.create({
      userId: recruiter1User._id,
      companyName: "TechCorp Solutions",
      companyWebsite: "https://techcorp.com",
      designation: "Senior HR Manager",
      phone: "9876543213",
      verificationStatus: "verified",
      jobsPosted: 0,
    })

    const recruiter2User = await User.create({
      email: "recruitment@innovate.com",
      password: "recruiter123",
      name: "Michael Brown",
      role: "recruiter",
      status: "active",
    })

    const recruiter2 = await Recruiter.create({
      userId: recruiter2User._id,
      companyName: "Innovate Labs",
      companyWebsite: "https://innovatelabs.com",
      designation: "Talent Acquisition Lead",
      phone: "9876543214",
      verificationStatus: "verified",
      jobsPosted: 0,
    })

    const recruiter3User = await User.create({
      email: "jobs@startupx.com",
      password: "recruiter123",
      name: "Emily Davis",
      role: "recruiter",
      status: "pending",
    })

    await Recruiter.create({
      userId: recruiter3User._id,
      companyName: "StartupX",
      companyWebsite: "https://startupx.com",
      designation: "HR Coordinator",
      phone: "9876543215",
      verificationStatus: "pending",
      jobsPosted: 0,
    })

    console.log("Creating jobs...")

    // Create Jobs
    const job1 = await Job.create({
      title: "Full Stack Developer",
      company: "TechCorp Solutions",
      recruiterId: recruiter1._id,
      description:
        "Looking for a talented full stack developer to join our team and work on cutting-edge web applications.",
      requirements: ["JavaScript", "React", "Node.js", "MongoDB", "REST APIs"],
      salary: {
        min: 600000,
        max: 1000000,
      },
      location: "Bangalore, India",
      type: "full-time",
      eligibility: {
        departments: ["Computer Science", "Information Technology"],
        minCGPA: 7.5,
        graduationYear: [2024, 2025],
      },
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      status: "open",
    })

    const job2 = await Job.create({
      title: "Machine Learning Intern",
      company: "Innovate Labs",
      recruiterId: recruiter2._id,
      description: "Exciting internship opportunity for students passionate about AI and machine learning.",
      requirements: ["Python", "Machine Learning", "TensorFlow", "PyTorch"],
      salary: {
        min: 20000,
        max: 30000,
      },
      location: "Remote",
      type: "internship",
      eligibility: {
        departments: ["Computer Science", "Data Science", "Information Technology"],
        minCGPA: 8.0,
        graduationYear: [2025, 2026],
      },
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
      status: "open",
    })

    const job3 = await Job.create({
      title: "Frontend Developer",
      company: "TechCorp Solutions",
      recruiterId: recruiter1._id,
      description: "We're looking for a creative frontend developer to build beautiful user interfaces.",
      requirements: ["React", "TypeScript", "CSS", "Responsive Design"],
      salary: {
        min: 500000,
        max: 800000,
      },
      location: "Hyderabad, India",
      type: "full-time",
      eligibility: {
        departments: ["Computer Science", "Information Technology"],
        minCGPA: 7.0,
        graduationYear: [2024, 2025],
      },
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      status: "open",
    })

    const job4 = await Job.create({
      title: "Mechanical Design Engineer",
      company: "Innovate Labs",
      recruiterId: recruiter2._id,
      description: "Seeking a mechanical design engineer for product development projects.",
      requirements: ["CAD", "SolidWorks", "Design", "Product Development"],
      salary: {
        min: 450000,
        max: 700000,
      },
      location: "Pune, India",
      type: "full-time",
      eligibility: {
        departments: ["Mechanical Engineering", "Production Engineering"],
        minCGPA: 7.0,
        graduationYear: [2024, 2025],
      },
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      status: "open",
    })

    // Update recruiter job counts
    await Recruiter.findByIdAndUpdate(recruiter1._id, { jobsPosted: 2 })
    await Recruiter.findByIdAndUpdate(recruiter2._id, { jobsPosted: 2 })

    console.log("Creating applications...")

    // Create Applications
    await Application.create({
      jobId: job1._id,
      studentId: student1._id,
      status: "applied",
      coverLetter: "I am very interested in this position and believe my skills align well with the requirements.",
      matchScore: 85,
    })

    await Application.create({
      jobId: job2._id,
      studentId: student2._id,
      status: "shortlisted",
      coverLetter: "Machine learning is my passion and I would love to contribute to your team.",
      matchScore: 95,
      interviewDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    })

    await Application.create({
      jobId: job3._id,
      studentId: student1._id,
      status: "placed",
      coverLetter: "I have extensive experience building responsive user interfaces with React.",
      matchScore: 90,
      feedback: "Excellent candidate with strong technical skills.",
    })

    await Application.create({
      jobId: job4._id,
      studentId: student3._id,
      status: "applied",
      coverLetter: "I am excited about the opportunity to work on product development projects.",
      matchScore: 80,
    })

    // Update job applicant counts
    await Job.findByIdAndUpdate(job1._id, { applicantsCount: 1 })
    await Job.findByIdAndUpdate(job2._id, { applicantsCount: 1 })
    await Job.findByIdAndUpdate(job3._id, { applicantsCount: 1 })
    await Job.findByIdAndUpdate(job4._id, { applicantsCount: 1 })

    console.log("Seed data created successfully!")
    console.log("\n=== Test Credentials ===")
    console.log("Admin:")
    console.log("  Email: admin@skillconnect.com")
    console.log("  Password: admin123")
    console.log("\nStudents:")
    console.log("  Email: john.doe@student.com | Password: student123")
    console.log("  Email: jane.smith@student.com | Password: student123")
    console.log("  Email: alex.johnson@student.com | Password: student123")
    console.log("\nRecruiters:")
    console.log("  Email: hr@techcorp.com | Password: recruiter123")
    console.log("  Email: recruitment@innovate.com | Password: recruiter123")
    console.log("  Email: jobs@startupx.com | Password: recruiter123 (Pending approval)")

    process.exit(0)
  } catch (error) {
    console.error("Error seeding data:", error)
    process.exit(1)
  }
}

seedData()
