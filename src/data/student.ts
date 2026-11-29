import { StudentProfile } from "@/types";

export const INITIAL_STUDENT: StudentProfile = {
  name: "Raka Pratama",
  university: "Institut Teknologi Nusantara",
  major: "Computer Engineering",
  semester: 3,
  gpa: 3.62,
  citizenship: "Indonesian",
  isActiveStudent: true,
  interests: ["Cybersecurity", "UI/UX", "Web Development"],
  skills: [
    "React",
    "Next.js",
    "Python",
    "Figma",
    "Network Security Basics",
  ],
  experiences: [
    {
      id: "exp-intern-1",
      type: "internship",
      title: "Frontend Engineering Intern",
      organization: "KaryaDigital Studio",
      durationMonths: 3,
      highlight: "Built responsive dashboard views with React and TypeScript.",
    },
    {
      id: "exp-comp-1",
      type: "competition",
      title: "2nd Place — National Web Development Competition",
      organization: "Nusantara Tech Fest 2026",
      highlight: "Designed and coded an accessible student learning portal in 48 hours.",
    },
  ],
  // Intentionally EMPTY so requirements show as Unverified until filled in the demo
  organizationalExperienceMonths: null,
  organizationalExperienceNote: "",
  toeflItp: 540,
  toeflValidUntil: "2027-03-20",
  // Intentionally EMPTY so TechNova Summer Internship shows Unverified until filled
  availabilityMonths: null,
  availabilityNote: "",
  hasPassport: false,
  confirmedTeamSizes: {},
  confirmedCommitments: {},
  onboardingCompleted: false,
};
