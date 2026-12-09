// Server-side video work for the home page media (hero film + reels).
//
// Uploads are never published as they arrive. Every clip is normalised to an
// H.264 MP4 that fits its slot, keeping its audio (AAC 128k stereo) and paired with a poster frame, so a 200MB phone recording
// cannot end up being downloaded by every visitor at full size.

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const exec = promisify(execFile)

const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg'
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe'

export interface VideoProfile {
  label: 'hero' | 'reel'
  maxWidth: number
  maxHeight: number
  maxSeconds: number
}

/** Hero film: a wide band, never taller than 1080p. */
export const HERO_PROFILE: VideoProfile = {
  label: 'hero',
  maxWidth: 1920,
  maxHeight: 1080,
  maxSeconds: 120,
}

/** Reels: vertical 9:16 cards, capped at 1080x1920. */
export const REEL_PROFILE: VideoProfile = {
  label: 'reel',
  maxWidth: 1080,
  maxHeight: 1920,
  maxSeconds: 60,
}

export interface VideoInfo {
  durationSec: number
  width: number
  height: number
  fps: number
  hasAudio: boolean
}

interface ProbeStream {
  codec_type?: string
  width?: number
  height?: number
  avg_frame_rate?: string
  r_frame_rate?: string
  duration?: string
}

interface ProbeOutput {
  streams?: ProbeStream[]
  format?: { duration?: string }
}

function ratio(value?: string): number {
  if (!value) return 0
  const [num, den] = value.split('/').map(Number)
  if (!num || !den) return 0
  return num / den
}

/** Read the clip's real dimensions and duration (never trust the file name). */
export async function probeVideo(file: string): Promise<VideoInfo> {
  let stdout = ''
  try {
    const result = await exec(
      FFPROBE,
      ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file],
      { maxBuffer: 8 * 1024 * 1024, timeout: 30_000 },
    )
    stdout = result.stdout
  }
  catch {
    throw createError({
      statusCode: 400,
      statusMessage: 'Could not read that video. Upload an MP4, MOV or WebM clip.',
    })
  }

  const info = JSON.parse(stdout) as ProbeOutput
  const streams = info.streams || []
  const video = streams.find(s => s.codec_type === 'video')
  if (!video || !video.width || !video.height) {
    throw createError({ statusCode: 400, statusMessage: 'That file has no video track.' })
  }

  const durationSec = Number(info.format?.duration || video.duration || 0)
  const fps = ratio(video.avg_frame_rate) || ratio(video.r_frame_rate) || 30

  return {
    durationSec: Number.isFinite(durationSec) ? durationSec : 0,
    width: video.width,
    height: video.height,
    fps: Math.min(fps, 60),
    hasAudio: streams.some(s => s.codec_type === 'audio'),
  }
}

/**
 * Bitrate budget for the clip's output size. Roughly "quality per pixel per
 * frame" with a hard ceiling, so a 4K phone clip lands around 3-4 Mbps instead
 * of the 40-60 Mbps it was recorded at.
 */
function bitrateFor(profile: VideoProfile, width: number, height: number, fps: number): number {
  const pixels = Math.min(width * height, profile.maxWidth * profile.maxHeight)
  const perPixel = profile.label === 'reel' ? 0.075 : 0.06
  const raw = Math.round(pixels * Math.min(fps, 30) * perPixel)
  const cap = profile.label === 'reel' ? 2_800_000 : 4_500_000
  const floor = 900_000
  return Math.max(floor, Math.min(raw, cap))
}

/**
 * Re-encode to H.264 + AAC MP4 that fits inside the profile box.
 * Returns what the published file actually is, for the audit trail.
 */
export async function transcodeVideo(
  input: string,
  output: string,
  profile: VideoProfile,
): Promise<VideoInfo> {
  const source = await probeVideo(input)

  if (source.durationSec > profile.maxSeconds + 1) {
    throw createError({
      statusCode: 400,
      statusMessage: `Video is too long (${Math.round(source.durationSec)}s). The limit is ${profile.maxSeconds}s.`,
    })
  }

  const scale = [
    `scale=w='min(${profile.maxWidth},iw)':h='min(${profile.maxHeight},ih)':force_original_aspect_ratio=decrease`,
    'scale=trunc(iw/2)*2:trunc(ih/2)*2',
  ].join(',')

  const kbps = Math.round(bitrateFor(profile, source.width, source.height, source.fps) / 1000)

  try {
    await exec(
      FFMPEG,
      [
        '-y',
        '-loglevel', 'error',
        '-i', input,
        '-map', '0:v:0',
        '-map', '0:a:0?',
        '-vf', scale,
        '-c:v', 'libx264',
        '-profile:v', 'high',
        '-preset', 'veryfast',
        '-crf', '23',
        '-maxrate', `${kbps}k`,
        '-bufsize', `${kbps * 2}k`,
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-ac', '2',
        '-movflags', '+faststart',
        '-f', 'mp4',
        output,
      ],
      { maxBuffer: 16 * 1024 * 1024, timeout: 300_000 },
    )
  }
  catch {
    throw createError({
      statusCode: 400,
      statusMessage: 'That video could not be converted. Try exporting it as an MP4 (H.264) and uploading again.',
    })
  }

  const result = await probeVideo(output)
  return result
}

/** Grab one frame from the published file to use as the poster. */
export async function extractPosterFrame(file: string): Promise<Buffer> {
  const { stdout } = await exec(
    FFMPEG,
    [
      '-v', 'error',
      '-ss', '0.4',
      '-i', file,
      '-frames:v', '1',
      '-f', 'image2pipe',
      '-vcodec', 'png',
      'pipe:1',
    ],
    { maxBuffer: 32 * 1024 * 1024, encoding: 'buffer', timeout: 60_000 },
  )
  const buffer = stdout as unknown as Buffer
  if (!buffer?.length) throw new Error('No poster frame could be extracted')
  return buffer
}

/** ffmpeg is installed in the image; this is for the health/debug surface. */
export async function ffmpegAvailable(): Promise<boolean> {
  try {
    await exec(FFMPEG, ['-version'], { timeout: 10_000 })
    return true
  }
  catch {
    return false
  }
}
