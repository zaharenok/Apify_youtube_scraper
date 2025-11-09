# YouTube Transcript Scraper

This Apify actor extracts text transcripts and subtitles from YouTube videos.

## Features

- Extract transcripts from single or multiple YouTube videos
- Support for multiple languages
- Include or exclude timestamps
- Combine transcript into single text or return as segments
- Automatic video ID extraction from various YouTube URL formats
- Error handling for videos without transcripts

## Input

The actor accepts the following input parameters:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `videoUrls` | Array | Yes | List of YouTube video URLs to extract transcripts from |
| `language` | String | No | Preferred language code (e.g., 'en', 'ru', 'es'). Leave empty for default |
| `includeTimestamps` | Boolean | No | Include timestamps with each segment (default: true) |
| `combineTranscript` | Boolean | No | Combine all segments into single text (default: false) |

### Example Input

```json
{
  "videoUrls": [
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ"
  ],
  "language": "en",
  "includeTimestamps": true,
  "combineTranscript": false
}
```

## Output

The actor outputs a dataset with the following structure for each video:

### With Timestamps (default)

```json
{
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "videoId": "dQw4w9WgXcQ",
  "success": true,
  "transcriptSegments": 150,
  "data": {
    "segments": [
      {
        "text": "Hello everyone",
        "offset": 0,
        "duration": 2000
      },
      {
        "text": "Welcome to this video",
        "offset": 2000,
        "duration": 2500
      }
    ]
  }
}
```

### Combined Text

```json
{
  "url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "videoId": "dQw4w9WgXcQ",
  "success": true,
  "transcriptSegments": 150,
  "data": {
    "fullText": "Hello everyone Welcome to this video..."
  }
}
```

### Error Response

```json
{
  "url": "https://www.youtube.com/watch?v=invalid",
  "videoId": null,
  "success": false,
  "error": "Invalid YouTube URL"
}
```

## Supported URL Formats

- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`
- `https://www.youtube.com/embed/VIDEO_ID`
- Direct video ID: `VIDEO_ID`

## Local Development

### Prerequisites

- Node.js 18 or higher
- npm

### Installation

```bash
npm install
```

### Running Locally

1. Create input file `input.json`:

```json
{
  "videoUrls": ["https://www.youtube.com/watch?v=dQw4w9WgXcQ"],
  "language": "en",
  "includeTimestamps": true,
  "combineTranscript": false
}
```

2. Run the actor:

```bash
npm start
```

### Testing with Apify CLI

```bash
# Install Apify CLI
npm install -g apify-cli

# Login to Apify
apify login

# Run actor locally
apify run

# Push to Apify platform
apify push
```

## Limitations

- Only works with videos that have transcripts/subtitles available
- Relies on YouTube's transcript API (unofficial)
- Some videos may not have transcripts in the requested language

## Dependencies

- [apify](https://www.npmjs.com/package/apify) - Apify SDK for building actors
- [youtube-transcript](https://www.npmjs.com/package/youtube-transcript) - Library for fetching YouTube transcripts

## License

Apache-2.0

## Support

For issues or questions, please open an issue on GitHub or contact support.
