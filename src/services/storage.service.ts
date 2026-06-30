import { Storage } from "@google-cloud/storage"

export interface IUploadUrlResponse {
  uploadUrl: string
  publicUrl: string
}

export class StorageService {
  private storage: Storage | null = null
  private bucketName: string

  constructor() {
    this.bucketName = process.env.GCP_STORAGE_BUCKET || "community-hero-uploads"
    
    // Graceful initialization to prevent crashes when local ADC credentials are missing
    try {
      if (process.env.GCP_PROJECT_ID) {
        this.storage = new Storage({
          projectId: process.env.GCP_PROJECT_ID,
        })
      } else {
        // Fallback to auto-detecting credentials
        this.storage = new Storage()
      }
    } catch (error) {
      console.warn(
        "Google Cloud Storage Client failed to initialize. Falling back to local development mock mode.",
        error
      )
      this.storage = null
    }
  }

  /**
   * Generates a signed URL for direct client-to-bucket uploads.
   * Gracefully falls back to a development mock URL if GCP credentials are not configured.
   */
  async generateUploadUrl(fileName: string, contentType: string): Promise<IUploadUrlResponse> {
    const sanitizedFileName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`

    // 1. If storage client is not initialized or we are running in mock mode without envs
    if (!this.storage || !process.env.GCP_PROJECT_ID) {
      console.log(`[StorageService] Mocking Signed URL for ${sanitizedFileName}`)
      // Return a mock URL pointing to our local API route that accepts mock file uploads
      const mockBase = "/api/storage/mock-upload"
      return {
        uploadUrl: `${mockBase}?file=${sanitizedFileName}`,
        publicUrl: `${mockBase}?file=${sanitizedFileName}`,
      }
    }

    try {
      const bucket = this.storage.bucket(this.bucketName)
      const file = bucket.file(sanitizedFileName)

      // Generate a signed PUT URL valid for 15 minutes
      const [uploadUrl] = await file.getSignedUrl({
        version: "v4",
        action: "write",
        expires: Date.now() + 15 * 60 * 1000, // 15 minutes
        contentType,
      })

      const publicUrl = `https://storage.googleapis.com/${this.bucketName}/${sanitizedFileName}`

      return { uploadUrl, publicUrl }
    } catch (error) {
      console.error("Error generating signed URL, falling back to mock:", error)
      const mockBase = "/api/storage/mock-upload"
      return {
        uploadUrl: `${mockBase}?file=${sanitizedFileName}`,
        publicUrl: `${mockBase}?file=${sanitizedFileName}`,
      }
    }
  }

  /**
   * Deletes a file from GCS using its public URL.
   */
  async deleteFile(publicUrl: string): Promise<void> {
    if (!this.storage || !publicUrl.startsWith("https://storage.googleapis.com/")) {
      console.log(`[StorageService] Mock deleting file: ${publicUrl}`)
      return
    }

    try {
      // URL format: https://storage.googleapis.com/bucket-name/file-name
      const pathParts = publicUrl.replace("https://storage.googleapis.com/", "").split("/")
      const bucketName = pathParts[0]
      const fileName = pathParts.slice(1).join("/")

      await this.storage.bucket(bucketName).file(fileName).delete()
      console.log(`[StorageService] Deleted file from GCS: ${fileName}`)
    } catch (error) {
      console.error("Failed to delete file from GCS:", error)
    }
  }
}

// Export singleton instance of storage service
export const storageService = new StorageService()
