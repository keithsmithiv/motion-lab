# Verification

Motion Lab is a tested local toolkit, not a claim that every browser, device or possible integration is flawless.

| Evidence | Result | Scope |
| --- | --- | --- |
| V1 source automated suites | 11 suites passed | 41 descriptors, configuration, gallery, exact HTML and brief export, runtime and materials |
| Approved V0.9 RC2 | 50/50 actual Chrome checks passed | Catalog, walkthrough, calendars, custom export, keyboard and narrow-layout behavior; no captured JS exceptions or external requests |
| Exact private V1 baseline audience ZIP | 19/19 actual offline Chrome checks passed | Unzip/open, actual download, prompt, independent fictional project integration, keyboard and 390px mobile emulation |
| V1 readability revision | 41 descriptors, 779 exact exports, 464 identical parsed CSS rules, 41 actual iframe sources | Local Chrome parity; desktop/phone screenshot and layout matches, onboarding, save, brief, no browser exceptions/HTTP requests |

The approved private V1 baseline changed only two visible version labels from RC2. A subsequent readability-only source pass reformats authored JavaScript and CSS while preserving the approved effect behavior. Independent parity checks confirmed all 41 descriptors and 779 standalone HTML exports remained byte-identical. Real local Chrome checks found identical 464 parsed CSS rules, desktop and phone screenshot hashes, layout rectangles and all 41 actual iframe HTML sources. The onboarding guide, saved palette/accent/duration and generated AI brief worked identically, with zero captured browser exceptions or HTTP requests. The MIT license and release documentation are separate from the runtime. Hosted CI has not been run.

The independent V1 trial integrated Precision tabs into a fictional site from actual component source, retained unrelated header/footer markup, and tested keyboard navigation, active state, 390px layout and reduced motion. It was not a full physical-device or cross-browser test.

## Reproduce

```sh
npm test
npm run build:preview
```

The automated tests exercise descriptor contracts and simulated runtime behavior. Browser QA scripts are included for deeper checks. A fresh source change requires new evidence. Check package files with `sha256sum -c SHA256SUMS.txt` where available.

## Known limits

- Physical phone hardware and exhaustive cross-browser/device performance were not tested.
- Offline and targeted browser checks do not establish every possible user interaction or all accessibility needs.
- Standalone effects are independent HTML documents, not arbitrary raw scripts safe to concatenate.
- Deployment, integration with live services and coding-assistant skill installation need their own verification.

The named release ZIP's SHA-256 must be read from the actual approved release asset, not GitHub's generated source snapshots.
