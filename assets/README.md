# Motion Lab V0.5 hero assets
Original Blender render: polished emerald and silver orbital mark; graphite/emerald light title; porcelain/mint dark title. Silent VP9 alpha clips, each intro 2.5s at 24fps, loop 4s at 24fps. Actual decoded frame counts and alpha verified. Mark intro final and loop first raw RGBA frames match exactly; encoded codec compression differs fractionally. Static WebP fallback for reduced motion, paused or unsupported media. Electric Glacier presentation shifts authored hero colors via a constrained CSS hue transform of the hero artwork only, without changing geometry or affecting page controls. Editable Blender scenes retained separately. No music, external media, or published content.

V0.5 replaces only the monogram intro: 60 original Blender frames, completely transparent first frame, silver and mint rings form before the M rotates into view; collision-free geometry, at least 34 px framing margin, exact raw matching loop endpoint. The mark intro is 550,442 bytes.

## V0.6 functional widgets
The hourglass uses an original transparent Blender render of a lathed glass vessel and metallic frame. A clipped SVG sand volume and falling stream respond to monotonic countdown state, independent of media playback. The five-step tracker uses five original Blender-lit renders and a neutral completion state, at identical camera/framing so their transitions remain aligned. Both sets of compressed WebP artwork are embedded in their exported descriptors; no network or video decoding is required. The real Blender scenes and rendering scripts are retained separately for release preparation.

## V0.7 Timers & Focus artwork
Original Blender renders: curved strutless crystal vessel, polished orbital ring, and four gel sphere rest/inhale/exhale/squeeze shape-key states. Actual timer and breathing state drive the visual overlays and image transitions independently of media playback. Transparent WebP artwork is embedded in source descriptors and exported locally. The editable Blender scene/source archive is retained separately for release packaging.

## V1 calendar artwork
Original neutral month and week decorative assets and aligned role masks are in calendar-art/ and calendar-masks/. Runtime data is separate. Rebuild portable data with npm run build:calendar-media. Optional editable Blender sources are separate from the ready-to-open source ZIP.
