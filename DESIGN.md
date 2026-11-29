# TECH LITERACY DAY — Website Design Specification

**Document type:** Website design and experience specification  
**Project:** TECH LITERACY DAY  
**Event date:** 2 December *(confirm the year before publication)*  
**Design direction:** Cinematic, bold, modern, dark-violet, GSAP-heavy

---

## 1. Design Vision

The website should feel like a major technology festival, not a conventional college event-registration website. Its visual identity should be independent of the college brand and built specifically for **TECH LITERACY DAY**.

The experience should combine:

- Bold editorial typography and oversized headlines.
- Cinematic 3D artwork and technology imagery.
- Dark surfaces with electric-violet accents.
- Scroll-driven storytelling and expressive GSAP transitions.
- Immersive event showcases, supported by clear event information.
- A practical player dashboard that shares the visual identity without sacrificing usability.

**Design principle:** Make the public landing page memorable and expressive; make registration, the dashboard and event operations clear, quick and dependable.

## 2. Brand Identity and Visual System

### Brand direction

- Independent TECH LITERACY DAY identity.
- Custom event wordmark, separate from college branding.
- Bold, futuristic, creative and competitive personality.
- Suggested short brand mark: `TLD.`

### Colour palette

| Purpose | Colour | Hex |
|---|---|---|
| Main background | Near-black | `#0D0B12` |
| Secondary background | Deep charcoal-violet | `#17131F` |
| Primary accent | Electric violet | `#7357FF` |
| Highlight accent | Light violet | `#A78BFA` |
| Primary text | White | `#FFFFFF` |
| Secondary text | Muted lavender-grey | `#A9A2B8` |

Violet remains the dominant brand colour. Individual events may use controlled accent colours and distinct artwork, but should still look like parts of the same event identity.

### Typography

- Use oversized, bold geometric display typography for hero headlines and event titles.
- Use a clean, highly legible sans-serif for descriptions, labels, forms and dashboard content.
- Use uppercase display text selectively for impact; avoid making long body copy difficult to read.
- Use clear type scale, spacing and contrast across desktop and mobile.

### Artwork and imagery

Use a hybrid visual approach:

- Abstract 3D forms, digital sculptures, chrome/glass materials, particles and light effects for the main hero and transitions.
- Authentic technology, coding, design and event imagery in supporting sections.
- Distinct artwork for each competition.
- Avoid generic stock imagery where a bespoke abstract visual can create a stronger identity.

---

## 3. Global Navigation

The site uses a **minimal navigation bar** with a separate **full-screen animated menu**.

### Minimal navigation bar

Suggested elements:

- TLD wordmark.
- Events.
- Schedule.
- Register button.
- Menu trigger.

The primary navbar should remain visually light and unobtrusive so it does not compete with the hero.

### Full-screen menu

The menu opens as a full-screen animated overlay with large navigation links:

- Home
- Events
- Schedule
- About
- Results
- Contact
- Login / Player Dashboard

The overlay can use staggered text reveals, animated background treatments and a clear close control. Navigation must remain easy to use with keyboard and touch input.

---

## 4. Homepage Structure

The homepage uses a **hybrid event showcase**: selected events receive large cinematic showcase sections, followed by a complete event grid so visitors can quickly compare all competitions.

### Section 1 — Full-screen hero

**Purpose:** Establish the event identity immediately and encourage visitors to explore or register.

Content:

- TLD wordmark.
- Large `TECH LITERACY DAY` headline.
- Event date: `2 DECEMBER`.
- Short festival tagline, such as `EXPLORE. BUILD. COMPETE.`
- Primary CTA: **Register Now**.
- Secondary CTA: **Explore Events**.
- Central abstract 3D object combined with oversized typography.
- Scroll indicator.

#### Hero animation sequence

1. Background and lighting treatment appear.
2. Main typography reveals in staggered groups.
3. The central 3D object enters with scale, rotation or depth movement.
4. Date and tagline appear.
5. Register Now and Explore Events buttons reveal.
6. Scroll indicator invites visitors to continue.

The object and typography should work together as one composition rather than competing for attention.

### Section 2 — Festival introduction

Introduce the event with a short statement and a bold typographic treatment.

Suggested headline:

> ONE DAY. SIX CHALLENGES. ENDLESS POSSIBILITIES.

Keep the supporting copy short and explain that the festival includes programming, debugging, technical knowledge, typing, design and innovation competitions.

### Section 3 — Featured event showcases

Present selected competitions in large, cinematic sections.

Each showcase should include:

- Event number and category.
- Large event title.
- Distinctive artwork.
- Short description.
- Participation type.
- Duration or preparation format.
- Digital or offline label.
- View Details link.

Use pinned scroll transitions on desktop where they improve the story. Do not force pinned scrolling on smaller devices.

### Section 4 — Complete event grid

After the featured showcases, display all six events in a visually distinctive grid.

The grid should make it easy to compare event names, participation formats and whether an event takes place in the Digital Arena or offline.

### Section 5 — Event schedule

Use an animated vertical timeline.

Each entry can display:

- Event name.
- Start time.
- Duration.
- Venue or Digital Arena information.
- Participation type.

Actual times and venue details must come from the finalized event schedule; do not use placeholder times as real information.

### Section 6 — Final registration CTA

Use a strong closing composition with a headline such as:

> YOUR NEXT CHALLENGE STARTS HERE.

Buttons:

- Register Now.
- Explore Events.

### Section 7 — Footer

Include:

- TLD wordmark.
- Event date.
- Main navigation links.
- About and contact information.
- Organizer details.
- Social links, if provided.

---

## 5. Event Line-up and Showcase Content

The website presents six events. Four have digital competition interfaces; two are conducted and evaluated offline.

| No. | Event | Format | Duration | Mode |
|---:|---|---|---|---|
| 01 | Code Rush | Individual | 30 minutes | Digital Arena |
| 02 | Bug Hunt | Individual | 30 minutes | Digital Arena |
| 03 | Tech Quiz Arena | Individual | 30 minutes | Digital Arena |
| 04 | Keyboard Ninjas | Individual | 30 minutes | Digital Arena |
| 05 | UI Battle | Individual | 30 minutes | Offline |
| 06 | Lackathon | Individual or team of 2–4 | 1-day preparation + 30-minute presentation | Offline |

### Suggested event showcase copy

**Code Rush**  
Think fast. Write code. Beat the clock.

**Bug Hunt**  
Find the problem. Fix the code. Prove your skills.

**Tech Quiz Arena**  
Test your technical knowledge under pressure.

**Keyboard Ninjas**  
Speed, precision and accuracy. Every keystroke counts.

**UI Battle**  
Turn creativity into an interface.

**Lackathon**  
Build an idea. Create a solution. Present your innovation.

Use violet as the shared visual anchor, with controlled accent colours and bespoke artwork to differentiate the events.

---

## 6. Individual Event Detail Pages

Each event has its own dedicated detail page and URL. The selected layout is a **cinematic hero followed by structured event information**.

### Event page hero

Include:

- Event category and number.
- Large event title.
- Short tagline.
- Large event-specific artwork.
- Participation type.
- Duration or preparation format.
- Digital Arena / Offline label.
- Registration status.
- Register or Unregister action, depending on the player's state.

### Information sections

1. About the event.
2. How it works.
3. Rules and instructions.
4. Duration and participation details.
5. Important announcements.
6. Schedule and venue information, once confirmed.
7. Registration action.
8. Related events.

For digital competitions, clearly explain that participation takes place inside the Digital Arena. For UI Battle and Lackathon, clearly identify the offline format.

### Registration states

The event page should present the appropriate action and status:

- Registration Open — Register.
- Already Registered — Registered / Unregister.
- Registration Closed — Registration Closed.
- Event Completed — View Results, when results have been published.

---

## 7. Registration and Authentication Pages

Login and registration use a **split-screen layout** on dedicated routes.

### Layout

- One side: event artwork, TLD branding and short promotional copy.
- Other side: focused authentication form.
- Dark-violet visual identity consistent with the public site.
- Restrained animation around the form; usability takes priority.

### Registration form fields

| Field | Type |
|---|---|
| Full Name | Text |
| Player Name | Text |
| Year | FY / SY / TY selection |
| Roll Number | Text |
| Personal Email | Email |
| Password | Password |
| Confirm Password | Password |

### Authentication flow

1. Student completes the registration form.
2. Account is created through Better Auth.
3. Email verification is sent.
4. Student verifies the email.
5. Student enters the player dashboard.

Login uses personal email and password. The registration experience must communicate errors clearly and preserve entered information where safe and appropriate.

---

## 8. Player Dashboard

The player dashboard uses the same dark-violet identity, but is calmer and more functional than the public landing page.

### Navigation pattern

- Desktop: collapsible left sidebar.
- Mobile: bottom navigation for the most-used sections, with secondary links available through an additional menu.

### Main navigation sections

- Overview
- My Events
- My Teams
- Announcements
- Results
- Profile

### Dashboard landing view

The dashboard uses an **overview-first** layout.

Suggested content hierarchy:

1. Welcome message using the player's name.
2. Player profile summary.
3. Upcoming and registered events.
4. Active session or waiting-room access, when applicable.
5. Discover Events section for additional registrations.
6. Team invitations and Lackathon team information.
7. Announcements.
8. Recent results and participation history.

If a player has an active session, waiting-room or arena access should be promoted prominently near the top of the dashboard.

### Dashboard visual treatment

- Dark surfaces and violet highlights.
- Clear event cards and status labels.
- Strong hierarchy between active, upcoming and completed events.
- Subtle hover and entrance animations.
- Fast navigation and low visual noise.
- Avoid cinematic scroll effects inside task-oriented dashboard flows.

---

## 9. Admin Panel Visual Direction

The admin panel should share the dark-violet brand identity but prioritize information density and operational clarity.

Recommended design approach:

- Persistent desktop sidebar.
- Clear page titles and action areas.
- Tables for players, registrations, teams, sessions and submissions.
- Search and filtering controls near the data they affect.
- Distinct status indicators for session and registration states.
- Confirmation dialogs for destructive or high-impact actions.
- Restrained transitions rather than large cinematic animations.

The admin interface should make event-day operations predictable and fast. It should not imitate the public landing page's level of animation.

---

## 10. GSAP Animation Direction

The public-facing website uses a heavy GSAP motion language. Animation should be purposeful and connected to the content.

### Recommended animation techniques

- Staggered headline reveals.
- Character or word-based typography animation.
- Scroll-triggered section reveals.
- Pinned event showcase sequences on desktop.
- Parallax movement for artwork and decorative elements.
- Clip-path and mask transitions.
- Layered image reveals.
- Animated navigation overlay.
- Smooth transitions between visual sections.
- Subtle hover interactions on event cards and CTAs.

### Animation principles

- Animation should communicate hierarchy and guide attention.
- Important content must remain understandable without animation.
- Avoid motion that delays access to registration or event information.
- Avoid excessive simultaneous effects that make the page feel chaotic.
- Provide clear focus and active states for keyboard users.

### Mobile and reduced-motion behaviour

The mobile experience follows the **responsive cinematic** approach:

- Preserve the visual identity and major hero moments.
- Simplify or remove complex pinned sections.
- Prefer natural vertical scrolling.
- Reduce large parallax distances and heavy 3D movement.
- Shorten or simplify transitions where needed for performance.
- Respect the user's reduced-motion preference.
- Keep navigation, registration and event information immediately usable.

---

## 11. Responsive Design

### Desktop

- Full cinematic hero composition.
- Pinned featured-event storytelling where appropriate.
- Large typography and layered artwork.
- Full-screen animated navigation.
- Collapsible player/admin sidebars.

### Tablet

- Reduced visual layering where space is constrained.
- Adapted event grid.
- Simplified pinned sections.
- Touch-friendly navigation and controls.

### Mobile

- Natural vertical page flow.
- Simplified hero artwork and motion.
- Stacked event showcases and cards.
- Touch-friendly buttons and forms.
- Bottom player-dashboard navigation.
- No interaction should depend on hover.
- Avoid horizontal overflow and unnecessary scroll locking.

---

## 12. Suggested Page and Route Structure

The following is a proposed information architecture; route names can be adjusted during implementation.

### Public routes

- `/` — Homepage.
- `/events` — All events.
- `/events/code-rush` — Code Rush details.
- `/events/bug-hunt` — Bug Hunt details.
- `/events/tech-quiz-arena` — Tech Quiz Arena details.
- `/events/keyboard-ninjas` — Keyboard Ninjas details.
- `/events/ui-battle` — UI Battle details.
- `/events/lackathon` — Lackathon details.
- `/schedule` — Event timeline.
- `/about` — About the event.
- `/results` — Published results.
- `/contact` — Contact information.

### Authentication routes

- `/login` — Login.
- `/register` — Account registration.
- `/verify-email` — Email verification status and guidance.

### Player routes

- `/dashboard` — Player overview.
- `/dashboard/events` — Registered events.
- `/dashboard/teams` — Teams and invitations.
- `/dashboard/announcements` — Announcements.
- `/dashboard/results` — Published results.
- `/dashboard/profile` — Player profile.

### Admin routes

- `/admin` — Admin overview.
- Additional player, event, registration, team, challenge, session, submission, judging, results and announcement management routes.

---

## 13. Website Experience Priorities

The website should meet these priorities:

1. Visitors understand what TECH LITERACY DAY is within the first screen.
2. Visitors can discover all six events without struggling with navigation.
3. Each event's format, duration and participation type are easy to identify.
4. Registration is easy to find and straightforward to complete.
5. Authentication and dashboard flows remain usable despite the expressive visual theme.
6. Players can quickly find their registrations, teams, announcements and results.
7. The website remains responsive and performant on mobile devices.
8. Motion enhances the experience without blocking access to important functionality.

---

## 14. Final Design Decisions

| Design area | Agreed direction |
|---|---|
| Brand | Independent TECH LITERACY DAY identity |
| Theme | Dark violet |
| Main colours | Near-black, charcoal, electric violet, white |
| Artwork | Hybrid abstract 3D and real technology/event imagery |
| Hero | Large typography combined with a central 3D object |
| Animation | Heavy GSAP cinematic storytelling |
| Main navigation | Minimal navbar plus full-screen animated menu |
| Homepage event layout | Featured cinematic showcases plus complete event grid |
| Event colour system | Violet-dominant with controlled individual accents |
| Event detail pages | Cinematic hero plus structured information |
| Authentication | Split-screen login and registration pages |
| Schedule | Animated vertical timeline |
| Player dashboard | Dark, overview-first dashboard |
| Dashboard navigation | Collapsible desktop sidebar and mobile bottom navigation |
| Primary homepage CTA | Register Now |
| Secondary homepage CTA | Explore Events |
| Mobile motion | Responsive cinematic experience with simplified effects |

## 15. Items Needed Before Final Visual Production

These are content/assets to collect, not unresolved design-direction decisions:

- Confirm the event year associated with 2 December.
- Final event descriptions and approved rules.
- Final event schedule and venue details.
- Organizer contact information.
- Any official social links.
- Final event wordmark/logo artwork.
- Event-specific 3D artwork or approved imagery.
- Final registration availability and announcement content.

---

**End of specification.**
