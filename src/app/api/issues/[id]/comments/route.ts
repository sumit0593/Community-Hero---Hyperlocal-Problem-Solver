import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import * as z from "zod"

const commentSchema = z.object({
  content: z.string().min(2, "Comment is too short").max(500, "Comment is too long"),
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
    const result = commentSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { content } = result.data

    // 3. Verify issue exists
    const issue = await prisma.issue.findUnique({
      where: { id: issueId },
    })

    if (!issue) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 })
    }

    // 4. Save comment in database
    const newComment = await prisma.comment.create({
      data: {
        content,
        userId: session.user.id,
        issueId: issueId,
      },
      include: {
        user: {
          select: {
            name: true,
            image: true,
            role: true,
          },
        },
      },
    })

    // 5. Award +1 reputation point for community discussion
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        points: {
          increment: 1,
        },
      },
    })

    return NextResponse.json(newComment, { status: 201 })
  } catch (error) {
    console.error("Failed to post comment:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: issueId } = await params

  try {
    const comments = await prisma.comment.findMany({
      where: { issueId: issueId },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            name: true,
            image: true,
            role: true,
          },
        },
      },
    })

    return NextResponse.json(comments)
  } catch (error) {
    console.error("Failed to query comments:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}
