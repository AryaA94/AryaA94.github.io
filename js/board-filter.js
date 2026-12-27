// One main board and two four-slot expansion boards fit the machined tray.
// The complete searchable archive lives on the parent page.
const expansionProjects = new Set([
  "spi-master-verif","can-isotp-c","rf-test-harness","power-systems-toolkit",
  "dxf-takeoff","envi-daq","noise-floor","westerndle","arcadia"
]);
window.PROJECTS = (window.PROJECTS || []).filter(p =>
  !p.stub && (p.onBoard !== false || expansionProjects.has(p.slug)));
