import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fetch from "node-fetch";
import { Innertube, UniversalCache } from 'youtubei.js';
import { JSDOM } from "jsdom";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let yt: Innertube | null = null;

async function getYT() {
  if (!yt) {
    yt = await Innertube.create({
      cache: new UniversalCache(true),
      generate_session_locally: true,
      fetch: (input, init) => {
        // Use a generic user agent to avoid some blocks
        if (init && init.headers) {
          (init.headers as any)['User-Agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36';
        }
        return fetch(input as any, init as any) as any;
      }
    });
  }
  return yt;
}

async function fetchFromInvidious(id: string) {
  const instances = [
    'https://invidious.flokinet.to',
    'https://invidious.privacydev.net',
    'https://yewtu.be',
    'https://vid.puffyan.us',
    'https://invidious.nerdvpn.de'
  ];
  
  for (const instance of instances) {
    try {
      console.log(`Trying Invidious instance: ${instance} for ID: ${id}`);
      const res = await fetch(`${instance}/api/v1/videos/${id}`, { timeout: 10000 });
      if (res.ok) {
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          console.warn(`Invidious instance ${instance} returned non-JSON response`);
          continue;
        }
        const data = await res.json();
        const formats = data.formatStreams || [];
        const format = formats.find(s => s.type.includes('video/mp4')) || formats[0];
        if (format && format.url) {
          console.log(`Found video from Invidious: ${instance}`);
          return format.url;
        }
      }
    } catch (e) {
      console.error(`Invidious instance ${instance} failed:`, e);
    }
  }
  return null;
}

async function startServer() {
  const app = express();
  const PORT = 3001;

  app.use(express.json());

  // API Route for fetching content from URL
  app.get("/api/fetch-content", async (req, res) => {
    const { url } = req.query;

    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      // Check if it's a YouTube URL
      const isYouTube = url.includes("youtube.com") || url.includes("youtu.be");
      let videoId = "";
      
      if (isYouTube) {
        if (url.includes("v=")) {
          videoId = new URL(url).searchParams.get("v") || "";
        } else if (url.includes("shorts/")) {
          videoId = url.split("shorts/")[1]?.split("?")[0] || "";
        } else if (url.includes("youtu.be/")) {
          videoId = url.split("youtu.be/")[1]?.split("?")[0] || "";
        }
      }

      if (videoId) {
        console.log("Detected YouTube ID:", videoId);
        try {
          const youtube = await getYT();
          const info = await youtube.getInfo(videoId);
          
          // Try to get a playable stream
          try {
            // Prefer combined formats first
            let format = info.chooseFormat({ type: 'video+audio', quality: 'best', format: 'mp4' });
            
            if (!format || !format.url) {
              // Fallback to any video format if combined fails
              format = info.chooseFormat({ type: 'video', quality: 'best', format: 'mp4' });
            }

            if (format && format.url) {
              console.log("Found YouTube stream:", format.mime_type);
              const response = await fetch(format.url, {
                headers: { 
                  "User-Agent": "Mozilla/5.0",
                  "Referer": "https://www.youtube.com/"
                },
                timeout: 30000
              });
              if (response.ok) {
                const buffer = await response.buffer();
                res.setHeader("Content-Type", "video/mp4");
                return res.send(buffer);
              }
            }
          } catch (streamError) {
            console.error("youtubei.js stream selection failed:", streamError);
          }

          // Fallback to Invidious if youtubei.js stream fails or is blocked
          const invidiousUrl = await fetchFromInvidious(videoId);
          if (invidiousUrl) {
            const response = await fetch(invidiousUrl, { timeout: 30000 });
            if (response.ok) {
              const buffer = await response.buffer();
              res.setHeader("Content-Type", "video/mp4");
              return res.send(buffer);
            }
          }

        } catch (ytError: any) {
          console.error("YouTube Logic Failed:", ytError.message);
          // Try Invidious as absolute last resort
          const invidiousUrl = await fetchFromInvidious(videoId);
          if (invidiousUrl) {
            const response = await fetch(invidiousUrl, { timeout: 30000 });
            if (response.ok) {
              const buffer = await response.buffer();
              res.setHeader("Content-Type", "video/mp4");
              return res.send(buffer);
            }
          }
        }
      }

      // Default behavior for direct links
      console.log("Attempting direct fetch for:", url);
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,video/*,image/*,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9"
        },
        redirect: 'follow',
        follow: 20,
        timeout: 20000
      });

      if (!response.ok) {
        return res.status(response.status).json({ error: `Source returned ${response.status}: ${response.statusText}` });
      }

      const originalBuffer = await response.buffer();
      const contentType = (response.headers.get("content-type") || "").toLowerCase();
      
      // If it's a direct media file, send it
      if (contentType.startsWith("video/") || contentType.startsWith("image/")) {
        res.setHeader("Content-Type", contentType);
        return res.send(originalBuffer);
      }

      // If it's an HTML page, try to extract the video source
      if (contentType.includes("text/html")) {
        console.log("HTML detected, searching for media...");
        const html = originalBuffer.toString('utf-8');
        const dom = new JSDOM(html);
        const doc = dom.window.document;

        // Try OpenGraph and Twitter video meta tags (more exhaustive)
        let videoUrl = doc.querySelector('meta[property="og:video:secure_url"]')?.getAttribute('content') ||
                       doc.querySelector('meta[property="og:video"]')?.getAttribute('content') ||
                       doc.querySelector('meta[property="og:video:url"]')?.getAttribute('content') ||
                       doc.querySelector('meta[property="twitter:player:stream"]')?.getAttribute('content') ||
                       doc.querySelector('meta[name="twitter:player:stream"]')?.getAttribute('content') ||
                       doc.querySelector('meta[property="twitter:video"]')?.getAttribute('content');

        // Look for common social media video source classes or attributes
        if (!videoUrl) {
          const videoElement = doc.querySelector('video');
          if (videoElement) {
            videoUrl = videoElement.getAttribute('src') || 
                       videoElement.querySelector('source')?.getAttribute('src');
          }
        }

        // Try searching for video patterns in scripts (common for Instagram/TikTok/Shorts)
        if (!videoUrl) {
          const scripts = Array.from(doc.querySelectorAll('script'));
          for (const script of scripts) {
            const content = script.textContent || "";
            
            // Look for mp4/webm urls - more aggressive regex for encoded/escaped URLs
            const mp4Match = content.match(/"(https:\/\/[^"]+\.(mp4|m4v|webm|mov|m3u8)[^"]*)"/i) || 
                             content.match(/'(https:[^']+\.(mp4|m4v|webm|mov|m3u8)[^']*)'/i) ||
                             content.match(/https%3A%2F%2F[^"]+\.mp4[^"]*/i); // Encoded URLs
            
            if (mp4Match) {
              videoUrl = mp4Match[0].replace(/^["']|["']$/g, '').replace(/\\/g, ''); 
              if (videoUrl.includes('%3A')) videoUrl = decodeURIComponent(videoUrl);
              break;
            }

            // Specific JSON field matches
            const jsonMatches = [
              /"video_url":"([^"]+)"/,
              /"browser_native_url":"([^"]+)"/,
              /"contentUrl":"([^"]+)"/,
              /"download_url":"([^"]+)"/
            ];
            
            for (const regex of jsonMatches) {
              const match = content.match(regex);
              if (match) {
                videoUrl = match[1].replace(/\\/g, '');
                break;
              }
            }
            if (videoUrl) break;
          }
        }

        // Try source tags
        if (!videoUrl) {
          const source = doc.querySelector('video source');
          if (source) videoUrl = source.getAttribute('src');
        }

        // Try video tag
        if (!videoUrl) {
          const video = doc.querySelector('video');
          if (video) videoUrl = video.getAttribute('src');
        }

        if (videoUrl) {
          // Resolve relative URL
          if (videoUrl.startsWith('//')) {
            videoUrl = `https:${videoUrl}`;
          } else if (videoUrl.startsWith('/')) {
            const parsedUrl = new URL(url);
            videoUrl = `${parsedUrl.protocol}//${parsedUrl.host}${videoUrl}`;
          }

          console.log("Found extracted media URL:", videoUrl);
          const mediaResponse = await fetch(videoUrl, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
              "Referer": url,
              "Accept": "video/*,image/*,*/*"
            },
            timeout: 15000
          });

          if (mediaResponse.ok) {
            const mBuffer = await mediaResponse.buffer();
            res.setHeader("Content-Type", mediaResponse.headers.get("content-type") || "video/mp4");
            return res.send(mBuffer);
          }
        }
      }

      // Final fallback
      res.setHeader("Content-Type", contentType || "application/octet-stream");
      res.send(originalBuffer);

    } catch (error: any) {
      console.error("Critical error in fetch-content:", error);
      res.status(500).json({ error: `Proxy failed: ${error.message}` });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
