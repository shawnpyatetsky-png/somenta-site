import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Clean shareable links — each forwards to the quiz with its source tag,
  // so DMs and bios carry joinsomenta.com/jake instead of ?src=... clutter
  async redirects() {
    return [
      // Warm links (after a conversation) — straight to the quiz
      { source: '/jake', destination: '/quiz?src=fb-jake', permanent: false },
      { source: '/reddit', destination: '/quiz?src=reddit-shawn', permanent: false },
      { source: '/coach', destination: '/quiz?src=coaches', permanent: false },
      // Cold links (bios, profiles) — homepage first; the tag carries into the quiz
      { source: '/jake-site', destination: '/?src=fb-jake', permanent: false },
      { source: '/coach-site', destination: '/?src=coaches', permanent: false },
      { source: '/reddit-site', destination: '/?src=reddit-profile', permanent: false },
      // Warm-lead links — straight to the Landing Pad, tagged by who shared it
      { source: '/pad-shawn', destination: '/landing-pad?src=lp-shawn', permanent: false },
      { source: '/pad-jake', destination: '/landing-pad?src=lp-jake', permanent: false },
      { source: '/pad-coach', destination: '/landing-pad?src=lp-coach', permanent: false },
      { source: '/pad-l', destination: '/landing-pad?src=lp-l', permanent: false },
      // Partner link — Sacred Vine Tribe (sacredvinetribe.org) → homepage, tagged
      { source: '/vine', destination: '/?src=sacredvine', permanent: false },
      // Booking links — both go to the shared 15 min booking page on hello@joinsomenta.com
      { source: '/call', destination: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ2xwZ4ctV3qjWVuVXgI-3sUMRvvEvY81IhkNibNzNpN89CSyE_BNn56fwRffPvSproLfZkpEg2C', permanent: false },
      { source: '/connect', destination: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ2xwZ4ctV3qjWVuVXgI-3sUMRvvEvY81IhkNibNzNpN89CSyE_BNn56fwRffPvSproLfZkpEg2C', permanent: false },
      // Join link — short, typeable alias for the long Circle invite URL.
      // Forwards straight to the community sign-up so new people create an account.
      { source: '/join', destination: 'https://community.joinsomenta.com/join?invitation_token=62db94618ed1ee9815bfd2323aa78bb89565f2ef-e4478c1a-4a2c-4dd5-b62b-e82e90cdbc7d', permanent: false },
    ]
  },
  images: {
    // Serve modern compressed formats, sized to the visitor's screen.
    // AVIF first (smallest), WebP fallback.
    formats: ['image/avif', 'image/webp'],
    // Quality values used across the site (hero uses 70, default is 75)
    qualities: [70, 75],
    // Cap the largest generated variant at 1920px. Retina screens would otherwise
    // request 3840px (678KB for the hero) — invisible gain through the fog veil,
    // very visible cost in load time.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    // Let browsers and the edge cache optimized images for 31 days. Without this,
    // /assets-sourced images ship with max-age=0 and every visit re-downloads them.
    minimumCacheTTL: 2678400,
  },
}

export default nextConfig
