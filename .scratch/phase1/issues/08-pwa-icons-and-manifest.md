# 08: PWA Icons and Manifest

**What to build:** Generate and add PWA icons (192x192 and 512x512 PNG) referenced in vite.config.ts manifest, ensure manifest is complete and icons are properly linked.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Generate pwa-192x192.png (192x192) — train icon on blue background matching theme_color #1e40af
- [ ] Generate pwa-512x512.png (512x512) — same design, higher resolution
- [ ] Place both in `public/` directory
- [ ] Verify manifest in vite.config.ts references these correctly
- [ ] Test: `npm run build` → check dist/ has icons
- [ ] Test: PWA install prompt works in browser
- [ ] Test: Icons display correctly on home screen after install