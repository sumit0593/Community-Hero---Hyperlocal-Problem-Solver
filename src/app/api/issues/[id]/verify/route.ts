import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import * as z from "zod"

const verifySchema = z.object({
  voteType: z.enum(["UPVOTE", "DOWNVOTE"]),
})

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // 1. Authenticate user
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // 2. Await dynamic route parameters (as required by Next.js 16)
  const { id: issueId } = await params

  try {
    const body = await req.json()
    const result = verifySchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { voteType } = result.data
    const voteValue = voteType === "UPVOTE" ? 1 : -1

    // 3. Verify that the issue exists
    const issue = await prisma.issue.findUnique({
      where: { id: issueId },
    })

    if (!issue) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 })
    }

    // 4. Record or update user's vote (Upsert to enforce one vote per user per issue)
    await prisma.vote.upsert({
      where: {
        userId_issueId: {
          userId: session.user.id,
          issueId: issueId,
        },
      },
      update: {
        value: voteValue,
      },
      create: {
        userId: session.user.id,
        issueId: issueId,
        value: voteValue,
      },
    })

    // 5. Query and sum all votes for this issue
    const voteAgg = await prisma.vote.aggregate({
      where: { issueId: issueId },
      _sum: {
        value: true,
      },
    })

    const netVotes = voteAgg._sum.value || 0

    // 6. Automatically transition issue status based on community threshold
    let newStatus = issue.status
    const VERIFICATION_THRESHOLD = 5

    if (netVotes >= VERIFICATION_THRESHOLD && issue.status === "OPEN") {
      newStatus = "VERIFIED"
      await prisma.issue.update({
        where: { id: issueId },
        data: { status: "VERIFIED" },
      })
      console.log(`[VerifyAPI] Issue ${issueId} automatically transitioned to VERIFIED status.`)
    }

    // 7. Award points for civic participation
    // Upvoting / Downvoting awards +2 points to the verifier
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        points: {
          increment: 2,
        },
      },
      select: {
        points: true,
      },
    })

    return NextResponse.json({
      netVotes,
      status: newStatus,
      userPoints: updatedUser.points,
      message: "Vote recorded successfully.",
    })
  } catch (error) {
    console.error("Failed to process verification vote:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}
