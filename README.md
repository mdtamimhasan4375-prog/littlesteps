# LittleSteps Preschool

A complete, playful website for LittleSteps Preschool — a fictional kindergarten
and preschool for ages 2–6 in Sector 6, Uttara, Dhaka, Bangladesh. Prices in
Bangladeshi taka (৳). Static HTML/CSS/JS, ready for GitHub Pages.

## Pages

- `index.html` — hero (ages, location, tour CTA, stats), programs preview, why us, daily rhythm timeline, parent stories
- `programs.html` — 8 programs with search, age/category filters, fee sorting, favourites and detail modals (daily schedule + what's included)
- `teachers.html` — 8 teachers with bios and qualifications, search/filter, parent-meeting slot picker (next 7 days)
- `admissions.html` — admissions steps, date-of-birth age eligibility checker, application form with reference code
- `tour.html` — campus tour / Saturday open-house booking (next 14 days) with slot picker
- `tuition.html` — fee table, fee calculator (plan, sibling discount, transport/meal add-ons, promo code) and online payment with receipt
- `gallery.html` — photo gallery with category filters and lightbox
- `dashboard.html` — parent portal: applications, tours, meetings, payments, child profiles, favourites, notices
- `login.html`, `signup.html`, `forgot.html` — local accounts (salted SHA-256 hash only, never plain text)
- `about.html`, `contact.html`, `faq.html` — about, working contact form, searchable FAQ accordion

## Tech notes

- All data persists in the browser via `localStorage` with the `ls_` prefix.
- Passwords are stored only as salted SHA-256 hashes (Web Crypto); nothing is sent to a server.
- Dark/light theme toggle, phone-responsive layout, big touch targets.
- Photography is stored locally in `images/`; sources and licence are recorded in `images/SOURCES.md`.

Promo code: `FIRSTSTEP10` gives 10% off the admission fee in the tuition calculator.
