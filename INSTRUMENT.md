# Instrument Exhibit

The grouped index, keyboard navigation and changing accent take inspiration from Eeshan Agarwal. The case-study sequence, skills inventory and experience timeline draw on Sri Krishna Venugopal. The four instruments use Arya's own PCB geometry. All views read projects.js.

## Still to add

- Official graduation year, job and team list with organisations, dates, titles and responsibilities. The CNC employer and dates, Formula Racing and Baja roles and dates are missing.
- For mini-spice, cnc-tool-wear, led-matrix, epaper-display, gcode-sim and purple-plow, confirm the problem wording, personal decisions and reasons, dates, team split, limitations, test conditions, results with units, next iteration, captioned images and demo links where absent. The e-paper role needs confirmation.
- For arcadia, noise-floor, can-isotp-c, westerndle, dxf-takeoff, rf-test-harness, spi-master-verif, model-opt-bench, power-systems-toolkit, asset-reliability-dashboard and envi-daq, add precise dates and personal motivation. Review the technical summaries against your intent.
- For wfr-swan-mount, buck-converter and line-follower, supply the problem, role and team, approach, build, validation, decision and reason, measurements, limitations and images. Pending tiles stand in for missing data.
- Results fields still need measurements for the CNC monitor, fan, LED cube, e-paper, G-code simulator, Purple Plow, envi-daq, noise-floor, Westerndle and the three early write-ups. The fan is CAD only. Leave physical measurements and photos out until a prototype exists.
- Add a first-person next iteration and reason for each project except the fan. The current decision summaries explain technical effects inferred from the published descriptions.
- The bench uses procedural geometry. A real GLB fan export, licensed equipment meshes, PBR maps, HDRI, Blender lightmaps, compression and credits remain outstanding.
- To enable optional page-load counting on vercel.app set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel only. Counts are requests, not unique people.

## Verification

1. Serve the root with python3 -m http.server 8000. Tab through the PCB modes and activate with Space. Check touch and mouse over traces. Try Ctrl+K, Escape, filters and search.
2. Select Exhibit, Tab to the index. Use arrows, Home and End. Verify the title, motif, tiles and link change. Open a case, follow its contents and Next, then return to Grid.
3. At 390 by 844 CSS pixels reload. Check Grid default, all four probe buttons, stacked Exhibit, long titles, the lab and horizontal overflow. Add an LED frame, release Delete early, then hold to completion.
4. Emulate reduced motion and transparency and reload. Confirm no idle scan, manual probing, readable motifs, solid navigation and visible keyboard focus.
5. Test board.html in a fresh profile, then revisit. Check Board, X-ray, Schematic and the explicit intro replay. Compare desktop ?fixed with mobile. Check WebGL errors and the adaptive tier on slow devices.
6. Run Chrome DevTools Lighthouse in Mobile navigation mode with a cold cache three times. Record the median performance score against the target of 85, layout shift and contrast findings. Repeat on a case page.
