# A Small Surprise for My Pagli 💗

An interactive 3D handmade greeting card, pop-up paper garden, and vintage lily parchment letter experience built with React, TypeScript, Three.js, and GSAP.

## Experience Flow

1. **Welcome Invitation**: Floating pastel card with soft stars, hearts, and `"TAP TO OPEN ✨"`.
2. **Physical 3D Two-Cover Greeting Card**: Grab and drag the left and right covers around their own spine hinges with spring/damping physics (plus accessible cover toggle buttons and keyboard `ArrowLeft`/`ArrowRight` support).
3. **Flower Boy Paper Pop-Up**: Opening both covers unfolds a layered cut-paper character with fluffy dark hair, glasses, sage-green shirt, cream shoulder bag, and layered pink lotus bouquet rising from the centre crease.
4. **Tiny Garden**: Bees, delicate pink butterflies, drifting petals, and warm sunlit sparkles appear around the bouquet.
5. **Interactive Shoulder Bag**: Click the cream shoulder bag to open its flap and watch a folded miniature letter slide out and glide to centre stage.
6. **Vintage Lily Parchment Letter**: Paper flaps unfold in 3D to reveal an aged torn-edge parchment with white lower-left daisies, an attached 3D cut-paper stargazer lily, and smooth wheel/touch scrolling over the lily or parchment to read the Bengali letter down to the glowing heart ending and replay button.

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`) in a desktop or mobile browser.

## Build & Type-Check

```bash
npx tsc --noEmit
npm run build
npm run preview
```

## Customization

See [CUSTOMIZE.md](CUSTOMIZE.md) to edit any text, the Bengali letter, colours, particle counts, or animation speeds in [`src/config/experience.ts`](src/config/experience.ts).

## References

All original visual and motion reference files are preserved untouched inside [`references/`](references/).
