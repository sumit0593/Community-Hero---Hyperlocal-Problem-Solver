import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import * as z from "zod"

const issueUpdateSchema = z.object({
  status: z.enum(["OPEN", "VERIFIED", "IN_PROGRESS", "RESOLVED", "REJECTED"]),
  resolutionNote: z.string().max(300).optional(),
})

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const issue = await prisma.issue.findUnique({
      where: { id },
      include: {
        reporter: {
          select: {
            id: true,
            name: true,
            role: true,
            image: true,
          },
        },
        resolver: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
        timeline: {
          orderBy: {
            createdAt: "asc",
          },
          include: {
            user: {
              select: {
                name: true,
                role: true,
              },
            },
          },
        },
        _count: {
          select: {
            votes: true,
            comments: true,
          },
        },
      },
    })

    if (!issue) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 })
    }

    return NextResponse.json(issue)
  } catch (error) {
    console.error("Failed to fetch issue details:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // 1. Authenticate user session
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // 2. Enforce Role-Based Access Control (RBAC)
  // Only ADMIN and AUTHORITY roles can manually update ticket statuses
  const userRole = session.user.role
  if (userRole !== "ADMIN" && userRole !== "AUTHORITY") {
    return NextResponse.json(
      { error: "Forbidden: Only authorities and administrators can update ticket status" },
      { status: 403 }
    )
  }

  const { id } = await params

  try {
    const body = await req.json()
    const result = issueUpdateSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { status, resolutionNote } = result.data

    // Fetch existing issue to verify state and get reporter ID
    const existingIssue = await prisma.issue.findUnique({
      where: { id },
    })

    if (!existingIssue) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 })
    }

    // Prevent redundant updates
    if (existingIssue.status === status) {
      return NextResponse.json(existingIssue)
    }

    // 3. Execute state transitions inside a transaction
    const updatedIssue = await prisma.$transaction(async (tx) => {
      // Step A: Update issue record
      const issueUpdate = await tx.issue.update({
        where: { id },
        data: {
          status,
          resolverId: status === "RESOLVED" ? session.user.id : undefined,
        },
      })

      // Step B: Write timeline log event
      const defaultNotes = {
        OPEN: "Issue reopened by authorities.",
        VERIFIED: "Issue verified by community audit.",
        IN_PROGRESS: "Maintenance crew dispatched. Work in progress.",
        RESOLVED: "Issue successfully resolved.",
        REJECTED: "Issue rejected as invalid or out of scope.",
      }

      await tx.timelineEvent.create({
        data: {
          issueId: id,
          status,
          description: resolutionNote || defaultNotes[status],
          userId: session.user.id,
        },
      })

      // Step C: Award gamification bonus (+50 points) to the original reporter on resolution
      if (status === "RESOLVED" && existingIssue.status !== "RESOLVED") {
        await tx.user.update({
          where: { id: existingIssue.reporterId },
          data: {
            points: {
              increment: 50,
            },
          },
        })
        console.log(`[TimelineAPI] Awarded 50 points to reporter: ${existingIssue.reporterId}`)
      }

      return issueUpdate
    })

    return NextResponse.json(updatedIssue)
  } catch (error) {
    console.error("Failed to patch issue status:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}
