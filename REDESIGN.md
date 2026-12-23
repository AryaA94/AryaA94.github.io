# Precision engineering portfolio — review notes

This draft aims for a restrained editorial/engineering portfolio, while preserving the interactive PCB workbench as a signature experience. It keeps the existing static GitHub Pages architecture and all 21 project records.

## Design and interaction principles
- Recruiters should find role, availability, projects, experience, source links and contact information without entering a 3D scene.
- Use real hardware photographs, CAD captures, oscilloscope traces and application screenshots wherever possible. Label illustrations rather than presenting them as proof.
- Use the experimental workbench as a deliberate opt-in experience: `board.html?explore` opens the lab and `board.html?intro` replays the cinematic sequence.
- Favor responsive typography, generous whitespace, one accent palette, native scrolling, keyboard focus, and subtle 150–250ms transitions. Avoid gratuitous cursor effects, scroll hijacking and heavy blur.
- Keep the quality adaptation, pause on hidden tabs, reduced-motion handling and WebGL fallback. Do not make advanced effects mandatory.

## Before merging
- Review desktop and mobile in actual browsers, including a low-powered laptop and touch device.
- Test every navigation and filter, project case study, source and demo link, no-JavaScript fallback, keyboard focus and reduced motion.
- Check direct workbench entry, replay, camera controls, picking, schematic, X-ray and layout modes, resize and background/foreground transitions.
- Profile startup, frame pacing and GPU memory on real devices (use the existing `?stats` mode). Target responsive 60fps on capable desktops, with an adaptive lower-quality path on weaker devices; do not claim a measured performance gain until measured.
- Replace generic project copy with owner-verified information and add approved media.
- Verify résumé link, experience dates and roles, contact links, contrast and screen-reader behavior.
- Verify GitHub Pages deployment only after the owner approves the draft.

## Project information to collect
For each selected project: what it solves, your personal contribution, dates/status, technologies and components, major engineering challenge, architecture or design choices, test method, truthful results, photos/screenshots, links, and permission to publish any team/co-op materials. Clearly distinguish working features from planned features. For the four-month co-op and racing teams, confirm organization, role, dates, personal responsibilities and shareable results.

## Next visual pass
Use references like Linear (hierarchy and restraint), Rauno Freiberg (microinteractions), Bruno Simon (opt-in interactive experience), Codrops and the GSAP showcase (motion studies). Draw principles from them, not their layouts or assets. Keep this portfolio distinct.
