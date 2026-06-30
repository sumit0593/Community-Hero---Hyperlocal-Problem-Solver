"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Camera, MapPin, Loader2, Sparkles, CheckCircle2, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"

const reportFormSchema = z.object({
  mediaUrl: z.string().url("Please upload an image first").min(1, "Media upload is required"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  useAI: z.boolean(),
  manualCategory: z.enum(["ROADS", "SANITATION", "SAFETY", "UTILITIES", "PARKS"]).optional(),
  manualDescription: z.string().min(5, "Description must be at least 5 characters").optional(),
})

type ReportFormValues = z.infer<typeof reportFormSchema>

export default function ReportForm() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      useAI: true,
      latitude: 0,
      longitude: 0,
    },
  })

  const useAI = watch("useAI")
  const mediaUrl = watch("mediaUrl")
  const latitude = watch("latitude")
  const longitude = watch("longitude")

  // 1. Fetch user geolocation on load
  const getCoordinates = () => {
    setLocating(true)
    setErrorMsg(null)
    if (!navigator.geolocation) {
      setErrorMsg("Geolocation is not supported by your browser.")
      setLocating(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setValue("latitude", position.coords.latitude)
        setValue("longitude", position.coords.longitude)
        setLocating(false)
      },
      (error) => {
        console.error("Geolocation error:", error)
        setErrorMsg("Failed to retrieve GPS location. Please input coordinates or allow permissions.")
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  useEffect(() => {
    getCoordinates()
  }, [])

  // 2. Handle File Selection & Upload directly to GCS via signed URL
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    setFile(selectedFile)
    setPreview(URL.createObjectURL(selectedFile))
    setUploading(true)
    setErrorMsg(null)

    try {
      // Step A: Request signed URL from BFF route
      const signRes = await fetch("/api/storage/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: selectedFile.name,
          contentType: selectedFile.type,
        }),
      })

      if (!signRes.ok) {
        throw new Error("Failed to get signed upload URL")
      }

      const { uploadUrl, publicUrl } = await signRes.json()

      // Step B: Direct Binary PUT upload to signed URL (either GCS or Mock endpoint)
      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        body: selectedFile,
        headers: {
          "Content-Type": selectedFile.type,
        },
      })

      if (!uploadRes.ok) {
        throw new Error("Failed to upload binary to storage")
      }

      // Step C: Set public url in react-hook-form state
      setValue("mediaUrl", publicUrl)
      console.log(`[ReportForm] Media uploaded successfully: ${publicUrl}`)
    } catch (err) {
      const error = err as Error
      console.error("Upload error:", error)
      setErrorMsg(error.message || "Failed to upload image. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  // 3. Form submission handler
  const onSubmit = async (data: ReportFormValues) => {
    setSubmitting(true)
    setErrorMsg(null)

    try {
      const res = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || "Failed to submit report")
      }

      setSuccess(true)
      setTimeout(() => {
        router.push("/dashboard")
      }, 2000)
    } catch (err) {
      const error = err as Error
      setErrorMsg(error.message || "An unexpected error occurred during submission.")
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-[500px] flex-col items-center justify-center text-center space-y-4 p-6 bg-neutral-900/30 rounded-2xl border border-neutral-900 backdrop-blur-xl">
        <CheckCircle2 className="h-16 w-16 text-emerald-500 animate-bounce" />
        <h3 className="text-2xl font-bold">Report Filed Successfully!</h3>
        <p className="text-sm text-neutral-400 max-w-sm">
          Your report is now logged in the system. Redirecting you to your dashboard to track updates...
        </p>
      </div>
    )
  }

  return (
    <Card className="border-neutral-900 bg-neutral-950/60 backdrop-blur-xl text-white shadow-2xl max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold flex items-center gap-2">
          <Camera className="h-6 w-6 text-primary" />
          Report Community Issue
        </CardTitle>
        <CardDescription className="text-neutral-400">
          Upload a photo of the incident, pinpoint coordinates, and choose AI assistance for instant filing.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-6">
          {errorMsg && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-4 flex items-start gap-3 text-sm text-red-400">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Image Upload Dropzone */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-neutral-300">Issue Photo</Label>
            <div className="relative flex flex-col items-center justify-center border-2 border-dashed border-neutral-800 rounded-2xl p-6 bg-neutral-900/40 hover:bg-neutral-900/60 transition cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploading || submitting}
              />
              {preview ? (
                <div className="relative w-full max-h-[300px] overflow-hidden rounded-xl">
                  <img src={preview} alt="Upload preview" className="w-full h-auto object-cover rounded-xl" />
                  {uploading && (
                    <div className="absolute inset-0 bg-neutral-950/75 flex flex-col items-center justify-center gap-2">
                      <Loader2 className="h-8 w-8 text-primary animate-spin" />
                      <span className="text-xs font-semibold">Uploading to secure storage...</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center space-y-3">
                  <div className="mx-auto h-12 w-12 rounded-full bg-neutral-900 flex items-center justify-center border border-neutral-800">
                    <Camera className="h-5 w-5 text-neutral-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-neutral-200">Click to upload or drag & drop</p>
                    <p className="text-xs text-neutral-500">Supports JPG, PNG, WEBP up to 5MB</p>
                  </div>
                </div>
              )}
            </div>
            {errors.mediaUrl && <p className="text-xs text-red-500">{errors.mediaUrl.message}</p>}
          </div>

          {/* 2. Geolocation Pinpoint */}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="latitude" className="text-xs font-bold text-neutral-300">Latitude</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                {...register("latitude", { valueAsNumber: true })}
                className="border-neutral-800 bg-neutral-900 text-white"
                readOnly
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="longitude" className="text-xs font-bold text-neutral-300">Longitude</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                {...register("longitude", { valueAsNumber: true })}
                className="border-neutral-800 bg-neutral-900 text-white"
                readOnly
              />
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={locating}
            onClick={getCoordinates}
            className="w-full border-neutral-800 bg-neutral-900 text-white hover:bg-neutral-800 hover:text-white text-xs py-5"
          >
            {locating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Updating Coordinates...
              </>
            ) : (
              <>
                <MapPin className="mr-2 h-4 w-4 text-primary" />
                Refresh GPS Location
              </>
            )}
          </Button>

          {/* 3. AI Copilot Toggle */}
          <div className="flex items-center justify-between border border-neutral-800 bg-neutral-900/30 p-4 rounded-2xl">
            <div className="space-y-1">
              <Label htmlFor="useAI" className="text-sm font-bold flex items-center gap-1.5 text-white">
                <Sparkles className="h-4 w-4 text-amber-400" />
                AI-Assisted Classification
              </Label>
              <p className="text-xs text-neutral-500">
                Let Gemini classify issue category, description, and hazard severity.
              </p>
            </div>
            <input
              type="checkbox"
              id="useAI"
              {...register("useAI")}
              className="h-5 w-5 accent-primary rounded border-neutral-800 bg-neutral-900 cursor-pointer"
            />
          </div>

          {/* 4. Manual Configuration (Hidden if useAI is true) */}
          {!useAI && (
            <div className="space-y-4 border-t border-neutral-900 pt-4 animate-in fade-in duration-300">
              <div className="grid gap-2">
                <Label htmlFor="manualCategory" className="text-xs font-bold text-neutral-300">Category</Label>
                <Select
                  onValueChange={(val) => setValue("manualCategory", val as "ROADS" | "SANITATION" | "SAFETY" | "UTILITIES" | "PARKS")}
                  defaultValue={watch("manualCategory")}
                >
                  <SelectTrigger className="border-neutral-800 bg-neutral-900 text-white">
                    <SelectValue placeholder="Select issue category" />
                  </SelectTrigger>
                  <SelectContent className="border-neutral-800 bg-neutral-900 text-white">
                    <SelectItem value="ROADS">Roads & Infrastructure</SelectItem>
                    <SelectItem value="SANITATION">Sanitation & Waste</SelectItem>
                    <SelectItem value="SAFETY">Public Safety</SelectItem>
                    <SelectItem value="UTILITIES">Water & Utilities</SelectItem>
                    <SelectItem value="PARKS">Parks & Recreation</SelectItem>
                  </SelectContent>
                </Select>
                {errors.manualCategory && <p className="text-xs text-red-500">{errors.manualCategory.message}</p>}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="manualDescription" className="text-xs font-bold text-neutral-300">Description</Label>
                <textarea
                  id="manualDescription"
                  rows={4}
                  {...register("manualDescription")}
                  placeholder="Provide details about the issue (e.g., location landmarks, safety hazards)"
                  className="w-full rounded-md border border-neutral-800 bg-neutral-900 p-3 text-sm text-white placeholder-neutral-600 focus-visible:ring-primary focus-visible:outline-none"
                />
                {errors.manualDescription && <p className="text-xs text-red-500">{errors.manualDescription.message}</p>}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button
            type="submit"
            disabled={uploading || submitting || !mediaUrl}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-6"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Filing Ticket...
              </>
            ) : (
              "Submit Report"
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
