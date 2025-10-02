import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get("q")

    if (!query) {
      return NextResponse.json({ error: "Query parameter required" }, { status: 400 })
    }

    // Search iTunes API
    const response = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=20`,
    )

    if (!response.ok) {
      throw new Error("iTunes API request failed")
    }

    const data = await response.json()

    // Filter results to only include songs with preview URLs
    const results = data.results
      .filter((item: any) => item.previewUrl)
      .map((item: any) => ({
        trackId: item.trackId,
        trackName: item.trackName,
        artistName: item.artistName,
        artworkUrl100: item.artworkUrl100,
        previewUrl: item.previewUrl,
      }))

    return NextResponse.json({ results })
  } catch (error) {
    console.error("iTunes search error:", error)
    return NextResponse.json({ error: "Search failed" }, { status: 500 })
  }
}
