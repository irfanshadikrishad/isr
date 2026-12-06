import { MetadataRoute } from 'next'

/**
 * AI crawler / AI-agent user-agent tokens to block entirely.
 * Add or remove tokens here; the robots rules below are generated from this list.
 */
const AI_CRAWLERS: readonly string[] = [
  // OpenAI
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  // Anthropic
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'Claude-Web',
  // Perplexity
  'PerplexityBot',
  'Perplexity-User',
  // Google / Apple AI-training opt-out tokens (do not affect Googlebot/Applebot search)
  'Google-Extended',
  'Google-CloudVertexBot',
  'Applebot-Extended',
  // Meta, ByteDance, Amazon, Cohere
  'meta-externalagent',
  'Bytespider',
  'Amazonbot',
  'cohere-ai',
  // Datasets / scrapers
  'CCBot',
  'Diffbot',
  'ImagesiftBot',
  'omgili',
]

export default async function robots(): Promise<MetadataRoute.Robots> {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/'],
        disallow: ['/api/', '/admin'],
      },
      {
        userAgent: [...AI_CRAWLERS],
        disallow: ['/'],
      },
    ],
    sitemap: 'https://www.irfanshadikrishad.dev/sitemap.xml',
  }
}
