# Family holiday planner: phone app, first version

An installable web app (PWA). One set of files runs on iPhone and Android: open the link, add it to the home screen, and it opens full screen like a normal app and works without signal.

## What's in v1

- Bottom tabs: Today, Waits, Plan, Eat, More (Calendar, Must-dos, Spend, Settings).
- Everything from the desktop prototype: historic wait estimates, Plan my day, Re-plan from here, must-dos, dining list with ratings, weather, Express, early park admission, food and whole-trip budget.
- Your own trip dates (Settings → Trip). Pick the first and last day, up to 30 days, and the app builds the days with a suggested park for each. Changing dates starts a fresh plan, so the app asks first. Reset in More goes back to the sample trip.
- Real Orlando time, on by default (More → Time). During the trip the app follows the date and time in Orlando. Before and after the trip it uses the demo clock.
- Live Orlando weather from Open-Meteo (free, no key). It covers about 16 days ahead; days further out say when their forecast will appear. The last download is kept for offline use and refreshed every 3 hours when there is signal. Live weather needs the app online at its own address: the Claude preview link blocks outside services, so it shows a message there instead.
- Plan my day with no must-dos picked uses the most popular rides for that park, which you can then change.
- Works offline. The service worker keeps the app on the phone. Spends logged with no signal are queued and marked synced when signal returns.
- Data is saved on each phone. More → Your data copies it to another phone. Family sync comes later.
- Waits, crowd levels and restaurant ratings are samples (restaurant prices are real, see below): waits are estimates, not live Universal data. Not affiliated with Universal.

## Top 3 day plan (added 1 Dec 2026)

- Ride planner → **Plan around my top 3** (also on the Plan page as **Top 3 plan**). Pick three rides for the day; each is placed at the time its historic queue is lowest.
- **Spread out** (default) keeps the three at least about 90 minutes apart, adds a break at the park's busiest hour, and fills each quiet spell with up to two short-queue rides. **Pack it in** fits in as many short-queue rides as possible.
- Works on park-hop days, respects meals and hops already in the day, and plans from the current time once rides are ticked off.
- Waits across the whole app now come from the logged Queue-Times.com data in Supabase (6 days per park, 23 Nov to 1 Dec 2026), treated as a Moderate day and scaled by crowd level. River Adventure uses the hand estimate; Rip Ride Rockit and Fast & Furious have no log yet and keep the sample curve. The data is built into `app.js`, so it works offline.
- To refresh the data: export `wait_profile_draft` into a new `source/queue_profile_*.json` (same shape), point `PROFILE` in `source/build3.py` at it, and run `python3 source/build3.py`. It patches `app.js`, `app.css` and `sw.js` and rebuilds the zip; it is safe to run again.

## Day ribbon (added 3 Dec 2026)

- **Today** opens with a ribbon of the whole day: park colours from opening to close (with the walk or bus between parks as a gap), every plan stop as a dot, a red now line, and faint bars above it for the usual crowd level through the day.
- Done stops fade, the next stop is larger, and a stop more than 20 minutes behind the clock turns red as a nudge to Re-plan. Tap a ride's dot to open it in Rides; tap a meal to open the plan.
- Every other tab shows a slim copy under the top bar; tap it to go back to Today.
- Built by `source/build4.py` (safe to run again). Run it after `build3.py` if you refresh the waits.

## Minimal look (added 6 Dec 2026)

- Calmer, cleaner interface: neutral background with one teal accent, flat cards without borders or shadows, lighter numbers, iOS-style segmented controls, a plain tab bar and a light sidebar on wide screens.
- Ride cards use a small round icon instead of the big colour block; on Eat, Add to plan, Log spend and Directions are text buttons.
- Today's subtitle is shorter (the ribbon already names the parks) and the repeated "historic estimate" note under Next up is gone; the EST tag still marks estimates.
- Nothing else changed. Built by `source/build5.py` (safe to run again); run it after `build4.py`.

## Real restaurant prices (added 6 Dec 2026)

- Eat now uses prices from current menus instead of sample figures. Each place shows a typical adult meal (a usual main plus a fountain drink) and a kids' meal with a drink.
- The all-in figure is for 2 adults and 2 kids, with 6.5% tax, plus a 20% tip at table service. Log spend starts from that figure.
- Each card says where its price comes from: Universal's own menu, a 2026 menu-price guide, or our estimate where no menu prices are published (Croissant Moon, Lard Lad, the Dockside food court and the chains outside the parks).
- The price filter is now per adult meal and goes up to $40. Ratings are still samples.
- Figures and sources are in `source/build6.py` (safe to run again; run it after `build5.py`).

## Eat is a list (added 6 Dec 2026)

- The map on Eat is gone. Eat is one list, nearest first, with walk or drive times from where you are (or your next ride).
- Directions opens Google Maps with directions to the place, walking or driving to match the time shown.
- Built by `source/build7.py` (safe to run again); run it after `build6.py`.

## Menu links (added 7 Dec 2026)

- Each place on Eat has a Menu link next to Directions. It opens Universal's own menu page where there is one, the chain's menu for places outside the parks, or a web search for the menu otherwise (Circus McGurkus, Louie's, Lard Lad, Pizza Moon, Bigfire, the Dockside food court).
- The links are in `source/build8.py` (safe to run again; run it after `build7.py`).

## Disney Springs (added 7 Dec 2026)

- Eat lists 17 Disney Springs restaurants and bars, with menu prices, Menu links and Google Maps directions. Pick Disney Springs in the Where filter, or Bars in the service filter.
- Disney Springs is about 25 minutes' drive from Universal, so it counts as a drive in the times and nearest-first order.
- A bar's adult price is a cocktail plus a small plate; a 20% tip is added as at table service.
- Built by `source/build9.py` (safe to run again; run it after `build8.py`).

## Near me (added 8 Dec 2026)

- On Eat, set **Distances from** to **Near me (GPS)**. The phone asks once for permission to use your location; the list then sorts nearest first by real distance, with a walk time (or a drive time beyond about 2 km) and the distance in miles.
- If location is blocked, there's no GPS fix, or you're not in Orlando yet, Eat says so (with how to allow location) and uses your plan position instead. **Update** gets a fresh fix.
- Your location stays on the phone: it isn't saved or sent anywhere.
- Each place has approximate coordinates (to within about 50 to 100 m). Chains outside the parks use one representative branch.
- Built by `source/build10.py` (safe to run again; run it after `build9.py`).

## Getting around (added 14 Dec 2026)

- **More → Getting around** (or the sidebar on wide screens) shows how to get from Dockside Inn and Suites to the parks and 12 nearby places.
- Free resort buses to CityWalk (for Studios and Islands), Epic Universe and Volcano Bay, with a "leave by" time for the day's first park, allowing for early entry.
- I-RIDE Trolley (Red and Green Lines) for ICON Park, Pointe Orlando and WonderWorks, SeaWorld and Aquatica and both Premium Outlets, with fares and passes worked out for the four of you.
- LYNX buses for the Florida Mall, downtown Orlando and the airport, plus SuperStar Shuttle, and taxi or rideshare for Disney Springs.
- Each place has **Directions**, which opens Google Maps public-transport directions from the hotel, and I-RIDE places link to the live trolley tracker.
- Facts were checked on 14 Dec 2026 (Universal, Orlando Informer, TouringPlans, I-RIDE, LYNX); holiday timetables can change. Built by `source/build11.py` (safe to run again; run it after `build10.py`).

## Fixes (16 Dec 2026)

- Getting around's "leave by" card follows the park on your plan; the calendar lines days up under the right weekday; Near me keeps your last position while it refreshes; new trip dates clear old Top 3 picks; Escape closes the Top 3 window.
- Eat: between the hotel and CityWalk or the parks it shows the free resort bus (CityWalk about 25 min, Studios and Islands about 35, Epic about 25), as there's no walking path from Dockside. Directions opens public-transport directions for those.

- 20 Dec: money over budget shows as -$130 instead of $-130, and Eat says "$175 over the $125 budget"; a park day changed to a rest day on Plan now says "No park (rest day)" instead of the old day note; the offline cache skips the browser's own cache when it updates, so a new version can't store old files.

## Version number (added 20 Dec 2026)

- **More → About** shows the version, e.g. **Version 23 · 21 Dec 2026**; the sidebar on wide screens shows it too. It's the same number as the offline cache in `sw.js` (`fhp-v23`).
- **Check for update** in About asks the server for a newer version. If there is one, it downloads and the app reloads itself; otherwise it says you have the latest. If a new version already downloaded in the background since the app opened, it reloads straight away (fixed 21 Dec).
- Built by `source/build12.py` (safe to run again; run it after `build11.py`).

## Park hours and reminders (added 22 Dec 2026, version 24)

- **Park hours for each day.** Plan → Day shape now has opening and closing times for each park that day. Type in the hours from the Universal app; plans, waits, the day ribbon, Getting around and reminders all use them. Each park says whether it's using your hours, published hours or usual hours (not checked). The calendar shows each day's hours too.
- New Year's Eve is filled in from Universal's published hours: Studios and Islands 9 am to 1 am, Epic 10 am to midnight. Other holiday days weren't published consistently when checked on 22 Dec, so they keep the usual hours until you type them in.
- **Reminders** (More → Reminders): when to leave the hotel, each ride, meal and hop on the plan, and 30 minutes before the park closes, 5 to 30 minutes ahead. They follow Orlando time during the trip and show in the app, plus as a notification if you allow them. Phones only let a web app alert you while it's open or recently used, so **Add to calendar** saves the day (or the whole trip) as a calendar file with an alert on each event. Those always arrive.
- 23 Dec (version 25): on a late night (New Year's Eve, parks open until 1 am) the app now stays on that day after midnight, with the clock running on, so the closing reminder and late plan stops still come; it moves to the next day 30 minutes after the last park closes. Calendar files now wrap long lines as the calendar format requires.
- Built by `source/build13.py` (safe to run again; run it after `build11.py`, then `build12.py`).

## Files

| File | What it is |
|---|---|
| `index.html` | Page shell and bottom tabs |
| `app.css` | Styles, including the phone layout |
| `app.js` | The app |
| `manifest.webmanifest` | Name, icon and colours for installing |
| `sw.js` | Offline support |
| `icons/` | Home-screen icons |

## Put it online (free, about 5 minutes)

It needs to be served over https so phones will install it. Pick one option:

1. **Netlify Drop (easiest).** Go to app.netlify.com/drop and drag the `phone-app` folder (or unzip `phone-app.zip` first) onto the page. You get a link like `https://something.netlify.app`. Make a free account to keep it.
2. **GitHub Pages.** Put these files in a repository, then go to Settings → Pages → Deploy from branch → main / root.
3. **Vercel or Cloudflare Pages.** Both work the same way: import the folder as a static site with no build step.

## Install on a phone

- **iPhone:** open the link in Safari, tap Share, then Add to Home Screen.
- **Android:** open the link in Chrome, tap ⋮, then Install app. Some phones show an Install banner instead.

## Updating

Change the files and upload them again. Phones get the new version the next time the app opens with signal. If you change `app.css` or `app.js`, also change `CACHE` in `sw.js` to the next number (it's `fhp-v25` now) so old copies are cleared. Also change `APP_VERSION` near the top of `app.js` to the same number, so More → About shows it (or change `VERSION` in `source/build12.py` and run it, which does both).

## Next steps

- Family sync and sign-in with Supabase, as the spec describes.
- Hotel, ticket and party size set-up (dates are done).
- Push reminders (iPhone supports these for home-screen apps from iOS 16.4).
- If you want app store listings later, wrap this same code with Capacitor.
