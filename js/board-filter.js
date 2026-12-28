// The 3D board only carries the finished projects; write-up stubs stay on the main site.
window.PROJECTS = (window.PROJECTS || []).filter((p) => p.onBoard !== false && !p.stub && !Object.prototype.hasOwnProperty.call(window.ARCHIVED_PROJECTS || {}, p.slug));

