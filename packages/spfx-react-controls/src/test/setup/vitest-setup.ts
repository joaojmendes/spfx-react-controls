// Vitest setupFiles entry for the unit and smoke projects (wired in
// vite.config.mts). Runs before every test file's module graph is
// evaluated, which matters for @iconify/react: its remote-icon loader
// captures the global `fetch` at module evaluation time, so the deterministic
// Iconify interceptor must already be installed when the first component
// module loads. See iconify-test-fixture.ts for the full rationale.

import { installIconifyTestFixture } from './iconify-test-fixture';

installIconifyTestFixture();