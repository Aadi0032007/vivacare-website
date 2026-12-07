# Vivacare by Dr Niraj

The website for Vivacare, Dr Niraj Prasad's specialist clinic in Bariatu, Ranchi. It covers cardiology, pulmonology, orthopaedics and dermatology under one roof. Patients book through WhatsApp. The site is in English (`/`) and Hindi (`/hi/`).

## Run it

```sh
npm install
npm run dev        # local development with live reload
npm run build      # production build into dist/
npm run preview    # serve the build at http://127.0.0.1:4173
```

The output is a static site. Deploy the `dist/` folder to any static host (Netlify, Vercel, Cloudflare Pages, S3 and so on). It needs no server code.

## How the page is built

At build time, `vite.config.js` renders both pages to HTML from `src/render.js`: `index.html` in English and `hi/index.html` in Hindi. Search engines, link previews and visitors without JavaScript therefore get the complete content in their language. JavaScript then adds the motion on top.

| File | What it does |
| --- | --- |
| `src/data.js` | **All clinic facts.** Doctors, the two clinic managers, phone numbers, address, hours, slots, FAQs, the founder timeline and photo credits, in English. |
| `src/i18n/` | **Every word on the page.** `en.js` and `hi.js` hold the same keys; `hi.js` also holds the Hindi versions of the content in `data.js`. `index.js` merges them. |
| `src/render.js` | Page markup for every section in either language, the `<head>` (title, description, language links) and the JSON-LD structured data (`MedicalClinic`). |
| `src/brand/` | The logo, traced into SVG paths from the original artwork, with colours sampled from it. Also helpers that draw the lockup, the anatomy mark and the wordmark. |
| `src/modules/intro.js` | Opening logo build, the reveal through the logo mask, and the closing sequence where the photo shrinks back into the mark. |
| `src/modules/scenes.js` | Scroll scenes: text reveals, the manifesto, the logo anatomy, the founder story, the horizontal promises ride, the cursor lens, card tilt and the footer spotlight. |
| `src/modules/flow.js` | The first screen's background: a ribbon of strands that continues the logo's gold swoosh, with a heartbeat that travels along it and makes the figure's head beat. |
| `src/modules/scrollhint.js` | The "Keep scrolling" prompt that appears if a visitor pauses partway through a pinned scene (the logo reveal or the closing). |
| `src/modules/cursor.js` | Custom cursor and magnetic buttons, only with a mouse or trackpad. The ring wraps around buttons, takes the colour of the specialty underneath, stretches with speed and ripples like a heartbeat on click. |
| `src/modules/lang.js` | Remembers the chosen language and keeps your place when you switch. |
| `src/modules/booking.js` | The WhatsApp booking form, writing its message in the page's language. |
| `src/modules/ui.js` | Menu, in-page navigation, dialogs, toasts and the floating WhatsApp button. |
| `src/styles/` | `base.css` (tokens, buttons, header, cursor, dialogs), `sections.css` (every section, plus the responsive rules) and `lang.css` (the language switch, the first-visit choice and Hindi typography). |

Libraries: GSAP with ScrollTrigger and SplitText, Lenis for smooth scrolling, and fonts served locally through Fontsource: Fraunces and Plus Jakarta Sans, with Noto Serif and Noto Sans Devanagari for Hindi. Browsers download the Devanagari fonts only for pages that contain Hindi.

Visitors who choose reduced motion in their system settings get a calm, static version of the page. If the motion code fails for any reason, the page falls back to the same static version.

## Languages

- **First visit:** the opening screen asks "Choose your language · अपनी भाषा चुनें". The choice is remembered on the visitor's device. Nothing else is stored.
- **Afterwards:** the header has a switch (अ हिन्दी on the English page, A English on the Hindi page). On phones it is in the menu, so the phone header stays Book plus menu. The footer has it too.
- Switching opens the other page at the same section. Visitors who chose Hindi and open the English home page are sent straight to `/hi/`.
- **To change any wording,** edit the same key in `src/i18n/en.js` and `src/i18n/hi.js`. **To add text,** add the key to both files.
- **Hindi typography** (`lang.css`): no letter-spacing, because it breaks the line that joins Devanagari letters. Emphasis stays upright instead of using fake italics. Lines are taller to make room for vowel signs.

## Booking over WhatsApp

The form never sends anything itself. It collects the doctor, day, time of day, patient name, visit type and an optional note. It turns these into a clear message with a reference code such as `VC-7K2Q`, then opens `https://wa.me/<number>?text=…`. The patient presses send in WhatsApp, and the clinic's front desk replies there to confirm a slot.

- **Change the number:** edit `clinic.whatsapp` in `src/data.js`. Use the country code and digits only, for example `919334701626`. Also update `whatsappDisplay` and `phone`.
- **Change the message wording:** edit `message` in `src/i18n/en.js` and `src/i18n/hi.js`. A request from the Hindi page arrives in Hindi, with Hindi day and month names. The layout of the message is in `buildMessage()` in `src/modules/booking.js`.
- **Change the hours or slots:** edit `clinic.slots` and `clinic.days` in `src/data.js`. The form skips Sundays and only allows dates up to 90 days ahead.

A later phase could move to the WhatsApp Business API, with automatic confirmations and an admin view. The message format already carries a reference code to make that easier.

## Map

The "Find us" section at the end of the page embeds Google Maps at the clinic's exact pin (23.401322, 85.359815, Plus Code C925+GWG Ranchi), taken from the clinic's own map link. It needs no API key. The links and coordinates live in `clinic` in `src/data.js`:

- `maps` is the clinic's own Google Maps link, used for "Open in Google Maps".
- `directions` opens turn-by-turn directions to the pin.
- `mapEmbed` is the embedded map.
- `geo` holds the coordinates used in the structured data for search engines.

If the clinic ever moves, update all four.

## Images

Brand files are in `public/brand/`. Photos are in `public/images/photos/` and doctor photos in `public/images/doctors/`. Every image is a WebP file served at several widths, named `<name>-<width>.webp`.

**To replace a photo,** export WebP files at the same widths under the same names. If the shape of the image changes, update `w`, `h` and `position` in the `photo` map at the top of `src/render.js`. Descriptions of the photos (alt text) are under `photos` in `src/i18n/en.js` and `hi.js`.

**To add a doctor's portrait,** add `public/images/doctors/<name>-600.webp` and `-1080.webp`. Then set the `photo` field for that doctor in `src/data.js`, copying Dr Niraj's entry as a model. Until a doctor has a photo, their card shows their initials.

**To add a manager's portrait,** add `public/images/team/<name>-480.webp` and `-960.webp`, cropped to 4:5 (head to hands works best in the arch-shaped frame). Then set `photo` for her in `managers` in `src/data.js`, copying Bindu Prasad's entry as a model. Gayatri's card shows her initials until then.

The stock photographs are placeholders from Pexels, Unsplash and Wikimedia Commons. They do not show the clinic, its doctors or its patients. Each one is credited in `credits` in `src/data.js` and shown under "Photo credits" in the footer. Remove a photo's credit when you replace it.

The doctors' photographs come from the clinic's own Google listings. Confirm the clinic is happy to use them, or swap in proper portraits.

## Check before launch

These facts came from public listings, the signboard and press coverage. Please confirm them with the clinic:

- The WhatsApp number (+91 93347 01626) is on WhatsApp and someone checks it during clinic hours.
- The hours: the site says 10 am to 2 pm and 3 pm to 5 pm, Monday to Saturday. Google listings show different start times.
- The address line "Shreya Enclave Lane, behind Malabar Building".
- The phone numbers shown. 76683 73741 is on the signboard but not on the site.
- "35,000+ cases in interventional cardiology" and "turned down opportunities overseas" come from a press feature.
- Each doctor's title, qualifications and focus areas, especially for orthopaedics and dermatology.
- **The Hindi text.** It is written in everyday Hindi with the English words patients actually use (WhatsApp, अपॉइंटमेंट, फ़ॉलो-अप). Ask a native speaker at the clinic to read `src/i18n/hi.js`, especially the doctors' titles and the medical terms.
- **The managers.** "The pillars of Vivacare" shows Bindu Prasad Ridhima (wife of Dr Niraj Prasad) and Gayatri Saini (wife of Dr Kumar Nishant) as clinic managers. Confirm how each wants her name written in English and Hindi (`managers` in `src/data.js`, `content.managers` in `src/i18n/hi.js`). A one- or two-line `bio` can be added to either once she has approved it.
- **The domain.** Once it is known, put it in front of the language links in `renderAlternates()` (`src/render.js`) and the `og:image` path. Search engines prefer full addresses there.
