import { PrismaClient } from "../src/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"
import "dotenv/config"

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("Seeding started...")

  // Seed Badges
  const badges = [
    {
      name: "Pothole Patrol",
      description: "Reported at least 5 infrastructure issues.",
      iconUrl: "/badges/pothole-patrol.svg",
    },
    {
      name: "Sanitation Sentinel",
      description: "Reported at least 5 sanitation/waste issues.",
      iconUrl: "/badges/sanitation-sentinel.svg",
    },
    {
      name: "Civic Leader",
      description: "Earned more than 500 community points.",
      iconUrl: "/badges/civic-leader.svg",
    },
    {
      name: "Verified Truth",
      description: "Verified 10 other citizens' reports.",
      iconUrl: "/badges/verified-truth.svg",
    },
  ]

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { name: badge.name },
      update: {},
      create: badge,
    })
  }

  console.log("Badges seeded.")

  // Seed development users with predefined roles
  const devUsers = [
    {
      email: "citizen@example.com",
      name: "Sarah Citizen",
      role: "CITIZEN" as const,
      points: 120,
    },
    {
      email: "moderator@example.com",
      name: "Marcus Moderator",
      role: "MODERATOR" as const,
      points: 450,
    },
    {
      email: "authority@example.com",
      name: "Inspector Chen",
      role: "AUTHORITY" as const,
      points: 0,
    },
    {
      email: "admin@example.com",
      name: "Dave Admin",
      role: "ADMIN" as const,
      points: 999,
    },
  ]

  for (const user of devUsers) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        role: user.role,
        points: user.points,
      },
      create: user,
    })
  }

  console.log("Development users seeded.")
  console.log("Seeding completed successfully.")
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })
