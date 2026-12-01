# Product and user flows

PetWorld gives each companion a personal home, daily journal and private notebook. Its main task is to help a caregiver record what happened and see the date of the next appointment they entered. The service does not infer clinical advice.

| Journey | Entry | Completion |
| --- | --- | --- |
| First visit | / or /demo/home | Browse clearly marked fictional data or select login |
| Personal setup | /login → Google → /auth/callback → /app | Choose nickname/timezone, register first pet; returning account restores its selected pet |
| Remember a day | Diary or Albums | Write, attach an image, choose audience, save and reopen the same URL |
| Track a vaccination | Vaccinations → Record | Enter actual date, optional image certificate and vet-provided next date. Home, notifications and calendar read the same schedule |
| Find care | Nearby → allow location, submit region, or pan | Inspect tagged places, open a marker or list item and save the provider ID |
| Personalize | Mini room | Select room/cover, place furnishings, commit versioned layout |
| Share deliberately | Profile visibility + post visibility | Preview, share the slug, withdraw visibility, manage visitors or friends |
| Leave | Settings | Export media and records, confirm full deletion |

P0 contains authentication, onboarding, pet management, server records, reminders, facilities, room, privacy, tests and installation. P1 adds social relationships, guestbook, basic visitor counts, timeline, manual walks and calendars. P2 GPS logging, joint guardians, paid-like inventory, OCR, push/email and 3D are outside this delivery. Korean is the implemented UI language.

The landing experience exposes a real working example immediately. Navigation is shared across tabs and direct URLs. The page title, semantic labels, original pixel art, image credits, privacy controls and service attribution implement the user's clarity, credibility and accessibility requirements. Personal routes are excluded from crawler discovery.

