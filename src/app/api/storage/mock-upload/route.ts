import { NextResponse } from "next/server"
import fs from "fs/promises"
import path from "path"

export async function PUT(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const file = searchParams.get("file")

    if (!file) {
      return NextResponse.json({ error: "Missing file parameter" }, { status: 400 })
    }

    // Read the binary body stream
    const arrayBuffer = await req.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Ensure the public/uploads directory exists
    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    await fs.mkdir(uploadsDir, { recursive: true })

    // Save the file
    const filePath = path.join(uploadsDir, file)
    await fs.writeFile(filePath, buffer)

    console.log(`[MockUpload] Saved mock upload file to: ${filePath}`)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[MockUpload] Failed to process mock upload:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const file = searchParams.get("file")

    if (!file) {
      return NextResponse.json({ error: "Missing file parameter" }, { status: 400 })
    }

    const filePath = path.join(process.cwd(), "public", "uploads", file)
    
    try {
      const buffer = await fs.readFile(filePath)
      return new Response(buffer, {
        headers: {
          "Content-Type": "image/jpeg", // Fallback content-type
        },
      })
    } catch {
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }
  } catch (error) {
    console.error("[MockUpload] Failed to fetch mock upload:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
