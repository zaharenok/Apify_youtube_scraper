import { Actor } from 'apify';
import { YoutubeTranscript } from 'youtube-transcript';

/**
 * Extract video ID from YouTube URL
 * @param {string} url - YouTube video URL
 * @returns {string|null} - Video ID or null if invalid
 */
function extractVideoId(url) {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
        /^([a-zA-Z0-9_-]{11})$/
    ];

    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            return match[1];
        }
    }
    return null;
}

/**
 * Fetch transcript for a YouTube video
 * @param {string} videoId - YouTube video ID
 * @param {string} language - Preferred language code
 * @returns {Promise<Array>} - Array of transcript segments
 */
async function fetchTranscript(videoId, language) {
    try {
        const config = language ? { lang: language } : {};
        const transcript = await YoutubeTranscript.fetchTranscript(videoId, config);
        return transcript;
    } catch (error) {
        throw new Error(`Failed to fetch transcript: ${error.message}`);
    }
}

/**
 * Combine transcript segments into a single text
 * @param {Array} transcript - Array of transcript segments
 * @returns {string} - Combined transcript text
 */
function combineTranscriptText(transcript) {
    return transcript.map(segment => segment.text).join(' ');
}

/**
 * Main actor entry point
 */
Actor.main(async () => {
    // Get input from Apify platform
    const input = await Actor.getInput();

    // Validate input
    if (!input || !input.videoUrls || input.videoUrls.length === 0) {
        throw new Error('No video URLs provided. Please provide at least one YouTube video URL.');
    }

    const {
        videoUrls,
        language = '',
        includeTimestamps = true,
        combineTranscript = false
    } = input;

    console.log(`Starting YouTube transcript extraction for ${videoUrls.length} video(s)`);

    const results = [];

    // Process each video URL
    for (const url of videoUrls) {
        try {
            console.log(`Processing: ${url}`);

            // Extract video ID from URL
            const videoId = extractVideoId(url);
            if (!videoId) {
                console.error(`Invalid YouTube URL: ${url}`);
                results.push({
                    url,
                    videoId: null,
                    success: false,
                    error: 'Invalid YouTube URL'
                });
                continue;
            }

            console.log(`Video ID: ${videoId}`);

            // Fetch transcript
            const transcript = await fetchTranscript(videoId, language);

            if (!transcript || transcript.length === 0) {
                console.warn(`No transcript found for video: ${videoId}`);
                results.push({
                    url,
                    videoId,
                    success: false,
                    error: 'No transcript available'
                });
                continue;
            }

            console.log(`Successfully fetched ${transcript.length} transcript segments`);

            // Prepare result object
            const result = {
                url,
                videoId,
                success: true,
                transcriptSegments: transcript.length,
                data: {}
            };

            if (combineTranscript) {
                // Return combined text
                result.data.fullText = combineTranscriptText(transcript);
            } else if (includeTimestamps) {
                // Return segments with timestamps
                result.data.segments = transcript.map(segment => ({
                    text: segment.text,
                    offset: segment.offset,
                    duration: segment.duration
                }));
            } else {
                // Return segments without timestamps
                result.data.segments = transcript.map(segment => ({
                    text: segment.text
                }));
            }

            results.push(result);

        } catch (error) {
            console.error(`Error processing ${url}:`, error.message);
            results.push({
                url,
                videoId: extractVideoId(url),
                success: false,
                error: error.message
            });
        }
    }

    // Push results to dataset
    console.log(`Saving ${results.length} results to dataset`);
    await Actor.pushData(results);

    // Print summary
    const successful = results.filter(r => r.success).length;
    const failed = results.length - successful;

    console.log(`\n--- Summary ---`);
    console.log(`Total videos: ${results.length}`);
    console.log(`Successful: ${successful}`);
    console.log(`Failed: ${failed}`);

    console.log('Actor finished successfully!');
});
