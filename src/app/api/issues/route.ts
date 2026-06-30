import { NextResponse } from "next/server"
import { auth } from "@/auth"
import prisma from "@/lib/prisma"
import { aiService } from "@/services/ai.service"
import * as z from "zod"

const issueCreateSchema = z.object({
  mediaUrl: z.string().url().optional().nullable(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  manualCategory: z.enum(["ROADS", "SANITATION", "SAFETY", "UTILITIES", "PARKS"]).optional(),
  manualDescription: z.string().min(5, "Description must be at least 5 characters").optional(),
  useAI: z.boolean().optional().default(false),
})

export async function POST(req: Request) {
  // 1. Authenticate user
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    
    // 2. Validate request parameters
    const result = issueCreateSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { mediaUrl, latitude, longitude, manualCategory, manualDescription, useAI } = result.data

    let category: "ROADS" | "SANITATION" | "SAFETY" | "UTILITIES" | "PARKS" = "ROADS"
    let severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "MEDIUM"
    let title = "Reported Incident"
    let description = manualDescription || "No description provided."

    // 3. Process AI-assisted auto classification or manual entry
    if (useAI) {
      if (!mediaUrl) {
        return NextResponse.json(
          { error: "mediaUrl is required for AI auto-classification" },
          { status: 400 }
        )
      }
      console.log(`[IssuesAPI] Requesting Gemini AI Analysis on: ${mediaUrl}`)
      const analysis = await aiService.analyzeImage(mediaUrl)
      category = analysis.category
      severity = analysis.severity
      title = analysis.title
      description = analysis.description
    } else {
      if (!manualCategory) {
        return NextResponse.json(
          { error: "manualCategory is required when useAI is false" },
          { status: 400 }
        )
      }
      category = manualCategory
      title = `Reported ${manualCategory.toLowerCase()} issue`
    }

    // 4. Duplicate Check within 50 meters
    const nearbyIssues = await prisma.$queryRaw<Array<{ id: string; title: string; category: string; description: string | null }>>`
      SELECT id, title, category, description
      FROM "Issue"
      WHERE ST_DWithin(geom, ST_MakePoint(${longitude}, ${latitude})::geography, 50)
        AND status IN ('OPEN', 'VERIFIED')
    `

    if (nearbyIssues && nearbyIssues.length > 0) {
      const dupCheck = await aiService.detectDuplicates(description, nearbyIssues)
      if (dupCheck.isDuplicate && dupCheck.duplicateOfId) {
        console.log(`[IssuesAPI] Duplicate detected! Linking to: ${dupCheck.duplicateOfId}`)
        
        await prisma.vote.upsert({
          where: {
            userId_issueId: {
              userId: session.user.id,
              issueId: dupCheck.duplicateOfId,
            }
          },
          update: {
            value: 1,
          },
          create: {
            userId: session.user.id,
            issueId: dupCheck.duplicateOfId,
            value: 1,
          }
        })

        const existingIssue = await prisma.issue.findUnique({
          where: { id: dupCheck.duplicateOfId }
        })

        return NextResponse.json({
          isDuplicate: true,
          duplicateOfId: dupCheck.duplicateOfId,
          message: `Duplicate detected. Your report has been merged as an upvote on: "${existingIssue?.title}".`,
          issue: existingIssue
        }, { status: 200 })
      }
    }

    // 5. Save new issue in database using Prisma
    const newIssue = await prisma.issue.create({
      data: {
        title,
        description,
        category,
        severity,
        status: "OPEN",
        mediaUrl,
        latitude,
        longitude,
        reporterId: session.user.id,
      },
    })

    console.log(`[IssuesAPI] Created new issue: ${newIssue.id}`)

    return NextResponse.json(newIssue, { status: 201 })
  } catch (error) {
    console.error("Failed to create issue:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const lat = searchParams.get("lat")
    const lng = searchParams.get("lng")
    const radius = searchParams.get("radius") // in meters

    // Viewport bounds
    const neLat = searchParams.get("neLat")
    const neLng = searchParams.get("neLng")
    const swLat = searchParams.get("swLat")
    const swLng = searchParams.get("swLng")

    // Base query using Prisma
    if (neLat && neLng && swLat && swLng) {
      // Bounding box filter (viewport)
      const issues = await prisma.issue.findMany({
        where: {
          latitude: {
            gte: parseFloat(swLat),
            lte: parseFloat(neLat),
          },
          longitude: {
            gte: parseFloat(swLng),
            lte: parseFloat(neLng),
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          reporter: {
            select: {
              name: true,
              role: true,
            },
          },
        },
      })
      return NextResponse.json(issues)
    }

    if (lat && lng && radius) {
      // Radial search query using raw SQL for PostGIS geometry calculations
      const latVal = parseFloat(lat)
      const lngVal = parseFloat(lng)
      const radVal = parseFloat(radius)

      // Prisma raw query for PostGIS ST_DWithin
      const issues = await prisma.$queryRaw`
        SELECT i.*, 
               ST_Distance(i.geom, ST_MakePoint(${lngVal}, ${latVal})::geography) as distance
        FROM "Issue" i
        WHERE ST_DWithin(i.geom, ST_MakePoint(${lngVal}, ${latVal})::geography, ${radVal})
        ORDER BY i."createdAt" DESC
      `
      return NextResponse.json(issues)
    }

    // Default: fetch all open issues
    const allIssues = await prisma.issue.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        reporter: {
          select: {
            name: true,
            role: true,
          },
        },
      },
    })

    return NextResponse.json(allIssues)
  } catch (error) {
    console.error("Failed to query issues:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}
