"use client"

import type React from "react"

import { useState } from "react"
import { Upload, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Song } from "@/components/music-player"

interface UploadSectionProps {
  onSongUpload: (song: Song) => void
}

export default function UploadSection({ onSongUpload }: UploadSectionProps) {
  const [isUploading, setIsUploading] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.includes("audio")) {
      alert("Please upload an audio file")
      return
    }

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const data = await response.json()

      // Extract metadata from file name
      const fileName = file.name.replace(".mp3", "")
      const [artist, title] = fileName.includes(" - ") ? fileName.split(" - ") : ["Unknown Artist", fileName]

      const newSong: Song = {
        id: data.url,
        title: title.trim(),
        artist: artist.trim(),
        url: data.url,
        source: "local",
      }

      onSongUpload(newSong)

      // Reset input
      e.target.value = ""
    } catch (error) {
      console.error("Upload error:", error)
      alert("Failed to upload file")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Music</CardTitle>
        <CardDescription>Upload your local MP3 files</CardDescription>
      </CardHeader>
      <CardContent>
        <label htmlFor="file-upload">
          <Button variant="outline" className="w-full bg-transparent" disabled={isUploading} asChild>
            <span className="cursor-pointer">
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Choose MP3 File
                </>
              )}
            </span>
          </Button>
        </label>
        <input
          id="file-upload"
          type="file"
          accept="audio/mp3,audio/mpeg"
          onChange={handleFileChange}
          className="hidden"
          disabled={isUploading}
        />
        <p className="text-xs text-muted-foreground mt-2">
          Tip: Name files as "Artist - Title.mp3" for better organization
        </p>
      </CardContent>
    </Card>
  )
}
