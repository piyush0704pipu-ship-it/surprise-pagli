# Customizing Your Surprise Website

Every personal message, Bengali letter line, animation speed, particle count, and colour in this website lives in **one file**:

- [`src/config/experience.ts`](src/config/experience.ts)

You do **not** need to touch any 3D or animation components to update text or styling.

## 1. Edit Text & Prompts

Open `src/config/experience.ts` and modify the fields inside `EXPERIENCE_CONFIG`:

- `welcomeHeading`: Main greeting on the welcome screen (`"A small surprise for my pagliiiiiiiii 💗"`).
- `welcomeSubheading`: Subtle line below the welcome heading.
- `invitationButtonText`: Button label (`"TAP TO OPEN ✨"`).
- `cardHint` / `cardOpenProgressHint`: Prompts shown while dragging the 3D card covers.
- `bagHint`: Prompt floating beside the boy's cream shoulder bag (`"Click the bag for more surprises 💌"`).
- `scrollHint`: Prompt beside the paper lily flower (`"Scroll over the flower to read ↓"`).
- `finalMessage`: Closing message at the bottom of the parchment (`"Forever your pagol ❤️"`).
- `replayButtonText`: Discreet replay button text at the end.

## 2. Edit the Bengali Letter

Inside `EXPERIENCE_CONFIG.bengaliLetter`:

- `salutation`: Opening line (`"প্রিয় লক্ষ্মী আমার ❤️"`).
- `paragraphs`: Array of paragraphs. Use `\n` inside a string for multi-line stanzas. Keep UTF-8 encoding when saving.
- `closingWord`: Closing word (`"ইতি"`).
- `signature`: Closing signature (`"তোর বোকা পাগল "`).

The site uses `Noto Serif Bengali` and `Tiro Bangla` (loaded in `index.html`) so Bengali conjuncts (`যুক্তাক্ষর`) and vowel marks (`কার`) stay crisp across desktop and mobile.

## 3. Adjust Particle Counts & Animation Speed

Inside `EXPERIENCE_CONFIG.particles`:

- `beeCount`, `butterflyCount`, `petalCount`, `sparkleCount`, `welcomeHeartCount`: Adjust density.
- `mobileScaleFactor`: Fraction used on screens narrower than `768px` (default `0.55`).

Inside `EXPERIENCE_CONFIG.animationSpeed`:

- `cardSpringStiffness` / `cardSpringDamping`: Feel of the 3D cover hinges when dragged and released.
- `popUpDuration`: Duration in seconds for the flower boy V-fold rise.
- `bagDuration`: Duration in seconds for the bag flap opening and miniature letter emergence.
- `letterUnfoldDuration`: Duration in seconds for the 3D paper-flap unfolding sequence.
- `scrollSmoothing`: Smoothness (`0.05` slower/silkier – `0.3` snappier) for parchment wheel/touch scrolling.

## 4. Change the Colour Palette

Edit any hex value inside `EXPERIENCE_CONFIG.palette` (`blushPink`, `warmIvory`, `cream`, `palePeach`, `mutedLavender`, `sageGreen`, `parchmentBg`, `inkSepia`, `lotusPink`, etc.).

## 5. Swap In Optional Custom Artwork

Put custom PNG/JPG files inside `public/custom/` and set their paths in `EXPERIENCE_CONFIG.assets`:

- `welcomeIllustration`: Replaces the procedural lotus emblem on the welcome card.
- `characterTexture`: Replaces the procedural flower boy cut-paper illustration.
- `parchmentTexture`: Replaces the aged parchment background texture.
