import { list } from "@vercel/blob"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const { blobs } = await list({ prefix: "music/" })

    const songs = blobs.map((blob) => {
      const filename = blob.pathname.split("/").pop() || "Unknown"
      const nameWithoutExt = filename.replace(".mp3", "")
      const [artist, title] = nameWithoutExt.includes(" - ")
        ? nameWithoutExt.split(" - ")
        : ["Unknown Artist", nameWithoutExt]

      return {
        id: blob.url,
        title: title.trim(),
        artist: artist.trim(),
        url: blob.url,
        source: "local",
      }
    })

    return NextResponse.json({ songs })
  } catch (error) {
    console.error("Error listing songs:", error)
    return NextResponse.json({ error: "Failed to list songs" }, { status: 500 })
  }
}
