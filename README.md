# Motion Lab

<img src="assets/v04-mark-poster.webp" width="180" alt="Original sculptural Motion Lab mark, rendered in Blender">

**Make something move. Make it yours.**

Motion Lab is a free, MIT-licensed collection of 41 interactive web effects and three AI design skills. Explore original 3D scenes, design systems, typography and useful controls. Customize what you like, take the working source, and build something distinctly your own.

No installer. No account. No API key. Just extract the files and open the gallery.

## Get started

1. **Discover:** download the named ready-to-open release ZIP, extract it, and open `preview.html` in your browser. Select **Walk me through it** for a five-step interactive introduction.
2. **Choose:** try an effect, change its available colors, wording or behavior, then choose **Add to my collection**. Repeat across collections.
3. **Build:** choose **Use my collection**, copy your AI instructions and paste them into a coding assistant that can read your project and the extracted Motion Lab folder.

Prefer to work directly with code? Select **Download ↓** or **Copy HTML**. Each export is an independent, working HTML document with your chosen settings.

[Detailed quickstart →](START-HERE.md)

## What's inside

| Collection | Explore |
| --- | --- |
| Interactions | Tactile buttons, switches and feedback |
| Navigation | Menus, tabs and directional motion |
| Cinematic 3D | Procedural sculptures and dimensional studies |
| Page transitions | Reversible changes between scenes |
| Storytelling | Scroll-driven narrative and reveal |
| Typography | Six editable lettering studies, four using Blender glyph meshes |
| Interface systems | Visual controls and a dimensional step tracker |
| Dashboards | Six interfaces using fictional sample data |
| Timers & Focus | Liquid Hourglass, Orbital Timer and Breathe |
| Calendars | Interactive dimensional month and spatial week |

The gallery has two art directions, each in light and dark. Effect palettes are independent of the gallery theme. Every effect exposes supported configuration, including relevant copy, colors and behavior. Temporary interactions aren't saved as settings.

Dashboards and calendars use fictional local data. Blender glyph studies render supported Latin text in WebGL and provide a text fallback for unsupported characters or unavailable graphics.

## Three optional AI skills

| Skill | Purpose |
| --- | --- |
| [Cinematic UI](skills/cinematic-ui/SKILL.md) | Distinctive, dimensional websites |
| [Dashboard Designer](skills/dashboard-designer/SKILL.md) | Clear, useful software interfaces |
| [Motion Director](skills/motion-director/SKILL.md) | Precise, purposeful interaction design |

The assistant requires actual access to the extracted source. The prompt alone does not transfer files, create a site, or authorize publication. Skill installation and usage limits depend on your coding assistant. [Codex guidance](https://developers.openai.com/blog/eval-skills) · [Claude Code guidance](https://code.claude.com/docs/en/skills)

## Develop locally

The standalone gallery opens directly in a browser. For source development, serve the extracted folder locally:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080/`. With Node.js available:

```sh
npm test
npm run build:preview
```

No npm dependency installation is required. The repository includes a CI workflow for these deterministic tests and preview reproducibility; hosted CI status must be verified after publication. Use the generated preview as a build artifact; edit the source descriptors instead. For a multi-effect app, scope each component's CSS, element IDs and runtime or isolate it in a frame.

- [Architecture](docs/ARCHITECTURE.md)
- [Customization contract](docs/CUSTOMIZATION.md)
- [Composition recipes](docs/COMPOSITION-RECIPES.md)
- [Verification and limits](docs/VERIFICATION.md)
- [Changelog](docs/CHANGELOG.md)

## Contribute

A useful issue includes the Motion Lab version, effect name or ID, browser, steps to reproduce, and expected versus actual behavior. Use the repository issue tracker once published. Keep personal data, credentials and proprietary source out of reports.

Before proposing a component, read [Reference intake](docs/REFERENCE-INTAKE.md) and run the relevant tests. Original visual work and useful interaction are the goal.

## License

Original Motion Lab code, documentation and artwork are provided under the [MIT License](LICENSE). Third-party font material retains its own [SIL OFL 1.1 notice](licenses/Space-Grotesk-OFL.txt). Promotional videos and their music are not part of this source license.

Keith R. Smith IV · [Portfolio](https://keithsmithiv.com/)
