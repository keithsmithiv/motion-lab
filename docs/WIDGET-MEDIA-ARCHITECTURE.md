# Widget art and generated media
Original authored Blender render assets are stored individually under `assets/widget-art/` in WebP format. The readable experience descriptors import `widgetMedia` from the generated module, not inline base64 literals in the hand-authored source.
Run `npm run build:widget-media` after replacing an approved render, then `npm run build:preview`. The generated data module enables local, self-contained HTML exports without network access. Do not edit it by hand. Include the editable Blender documents and render scripts separately in the release package.
## Historical isolated refactor verification
Before expanded customization, compared all serialized experience descriptors to exact V0.7.1: deep-equal. The generated preview is byte-for-byte identical (SHA-256 e1b7a6e7778b359edcc7713eb34425c07d2cc9440585cbb19d2dab79006b0d1c). Full source/simulated tests passed. This proves the isolated refactor itself did not change any visible behavior or exported effect, not that later changes require no QA.

V0.8 also includes lossless RGB material-role masks under assets/widget-masks/ and a hash-verifying build-widget-masks.mjs generator. The current widget runtime tints named material surfaces and leaves unmasked shadows and source alpha intact. Do not merge old generated artwork into a changed source manifest.
