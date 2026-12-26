# Release checklist

1. Freeze the exact source and generated preview. Run all automated tests and verify file hashes.
2. Test changed components in the browser: desktop, narrow layout, keyboard, reduced motion, failure fallback and exact download.
3. Verify a fresh extracted ZIP opens offline. Keep actual browser results separate from simulation and physical-device testing.
4. Audit code, docs and assets for credentials, personal data, unlicensed media or private paths. Retain third-party notices.
5. Check every README, quickstart and release link. Ensure documented behavior matches source.
6. Obtain the author's approval for the exact release and destinations.
7. Publish only the specified artifacts. Download the named asset independently, compare its SHA-256 and smoke-test it locally.
8. Record the actual release version, URLs and results. Preserve the previous release.
