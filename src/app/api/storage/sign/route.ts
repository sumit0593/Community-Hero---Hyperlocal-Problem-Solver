import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { storageService } from "@/services/storage.service"

export async function POST(req: Request) {
  // 1. Verify user session
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { fileName, contentType } = await req.json()
    
    if (!fileName || !contentType) {
      return NextResponse.json(
        { error: "fileName and contentType are required" },
        { status: 400 }
      )
    }

    const { uploadUrl, publicUrl } = await storageService.generateUploadUrl(
      fileName,
      contentType
    )

    return NextResponse.json({ uploadUrl, publicUrl })
  } catch (error) {
    console.error("Error signing upload URL:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}
