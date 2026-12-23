# 10: Map and Location Display

**What to build:** Add a map component showing the crossing location (16.74136°N, 77.98225°E) using a static map image or embedded map — addresses user story #14 (verify this is the right crossing).

**Blocked by:** 08-pwa-icons-and-manifest (should have basic PWA working first)

**Status:** ready-for-agent

- [ ] Create `src/components/shared/CrossingMap.tsx` component
- [ ] Use static map image (OpenStreetMap static API or similar) or iframe embed
- [ ] Show marker at crossing coordinates (16.74136, 77.98225)
- [ ] Display crossing name and coordinates
- [ ] Add to StatusView or as separate section
- [ ] Responsive: full width on mobile, constrained on desktop
- [ ] Dark mode compatible (static map or CSS filter)
- [ ] Accessible: alt text, keyboard navigable if iframe
- [ ] Test: map loads and shows correct location