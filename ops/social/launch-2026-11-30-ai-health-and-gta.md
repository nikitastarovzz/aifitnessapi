# Launch kit, 2026-11-30: the AI health-data tracker and the GTA 6 pages

Written in an interactive session at the owner's request. Not served (ops/).
Nothing here has been posted. Every claim below is on the linked page with its
source; re-read the page before posting, because the vendors change these
pages (the tracker is stamped 2026-11-24).

Why this file exists: the weekly distribution loop picks posts by Search
Console clicks (ops/WEEKLY-DISTRIBUTION.md), and none of these 13 pages had a
click in the 2026-11-28 pull, because Google has barely shown them (one of
thirteen, 14 impressions). So the loop will not offer them until search
does, and search is slow while the index governor is closed. These are the
posts to use instead.

## Request indexing first (Search Console → URL Inspection → Request indexing)

Google usually stops accepting manual requests after about ten a day per
property, so this is a three-day queue. Day 1 and 2 are the new pages and the
older pages with the most search demand behind them; day 3 is older pages
from ops/INDEX.md that have never been shown.

Day 1:
```
https://aifitnessapi.com/ai/which-ai-can-read-your-health-data
https://aifitnessapi.com/ai/chatgpt-health-apple-health
https://aifitnessapi.com/ai/claude-apple-health
https://aifitnessapi.com/ai/perplexity-health
https://aifitnessapi.com/ai/copilot-health
https://aifitnessapi.com/ai/google-health-coach
https://aifitnessapi.com/alternatives/rook-alternatives
https://aifitnessapi.com/pricing/terra-api-pricing
https://aifitnessapi.com/alternatives/polar-api-alternatives
https://aifitnessapi.com/pricing/rook-api-pricing
```

Day 2:
```
https://aifitnessapi.com/engagement/gta-6-fitness-system
https://aifitnessapi.com/devices/heart-rate-overlay-for-streaming
https://aifitnessapi.com/devices/heart-rate-api-for-games
https://aifitnessapi.com/motion/control-games-with-body-movement
https://aifitnessapi.com/motion/gta-6-gym-exercises-real-life
https://aifitnessapi.com/engagement/rpg-stats-from-health-data
https://aifitnessapi.com/alternatives/samsung-health-api-alternatives
https://aifitnessapi.com/integrate/samsung-health-api
https://aifitnessapi.com/integrate/withings-api
https://aifitnessapi.com/fitness-apis/smart-ring-apis
```

Day 3:
```
https://aifitnessapi.com/alternatives/mediapipe-alternatives
https://aifitnessapi.com/alternatives/spike-api-alternatives
https://aifitnessapi.com/alternatives/sahha-alternatives
https://aifitnessapi.com/alternatives/thryve-alternatives
https://aifitnessapi.com/alternatives/dexcom-api-alternatives
https://aifitnessapi.com/pricing/junction-api-pricing
https://aifitnessapi.com/compare/terra-vs-human-api
https://aifitnessapi.com/compare/mediapipe-vs-yolo-pose
https://aifitnessapi.com/compare/ml-kit-vs-mediapipe
https://aifitnessapi.com/fix/fitbit-api-410-gone
```

`/devices/track-gaming-session-apple-watch` is left out: Google first showed it
on 2026-11-25. After day 3, follow the daily list in ops/INDEX.md.

## 1. The OpenAI training wording (the strongest hook)

Page: https://aifitnessapi.com/ai/chatgpt-health-apple-health

**X / Bluesky**

> OpenAI's two pages on ChatGPT Health read differently on training.
>
> Launch post: connected health data, "and conversations that use it, are not used to train our foundation models … regardless of the model-training setting you choose".
>
> Health Privacy Notice (Nov 19): such conversations "may be used to improve our models depending on your ChatGPT settings".
>
> Both quoted, side by side: https://aifitnessapi.com/ai/chatgpt-health-apple-health

**LinkedIn**

> If you build a health app that writes to Apple Health or Health Connect, your users' data can now reach six consumer AI assistants once they grant access: Health in ChatGPT, Claude, Perplexity Health, Microsoft Copilot Health, Google Health Coach and Samsung's Health Assistant beta.
>
> We read each vendor's own pages and put the terms in one table: which stores each reads, whether it writes back, how it words model training, what disconnecting deletes, plans and regions. Where a vendor's pages are silent, the cell says so.
>
> One finding: OpenAI's launch post and its Health Privacy Notice (updated November 19) describe training on conversations that use connected health data in different words. We quote both and do not pick one.
>
> https://aifitnessapi.com/ai/which-ai-can-read-your-health-data

**Show HN** (one link per post; HN rewards the table, not the brand)

Title: `Show HN: Which AI assistants can read your health data, from their own docs`
URL: `https://aifitnessapi.com/ai/which-ai-can-read-your-health-data`
First comment:

> Six consumer assistants started reading Apple Health, Health Connect, wearables or medical records this year. I wanted one table of what each actually documents: what it reads, write-back, training wording, deletion after disconnect, plans, regions. Every cell is quoted from the vendor's own page (fetched Nov 24), and "not stated" where they are silent. The most interesting row is training: OpenAI's launch post and its privacy notice word it differently. Corrections welcome; the page lists its sources.

Check before posting: ops/LAUNCH-KIT.md for the Show HN rules, and that two Show HN drafts are already waiting (ops/social/week-2026-11-30.md). Post one, then wait a week.

**Press pitch** (a Gmail draft with no recipient was created on 2026-11-30; see ops/outreach-log.jsonl). For reporters who covered ChatGPT Health, Copilot Health or Perplexity Health. Offer the table, not an opinion.

## 2. The GTA 6 pages (time-limited: launch interest fades)

**For streamers** — https://aifitnessapi.com/devices/heart-rate-overlay-for-streaming

> Streaming GTA 6 with your heart rate on screen: how Pulsoid and HypeRate relay a strap or watch to an OBS browser source, HypeRate's native OBS plugin, and why the overlay lives on the PC that captures the console, never on the console.

**For developers** — https://aifitnessapi.com/engagement/gta-6-fitness-system

> GTA 6 ships a fitness system with workout windows, a daily cap and decay. We read four player guides (they disagree in two places, both shown) and then read it the way we read any fitness product: maintenance windows instead of streak resets, a visible daily cap, rest as part of the loop.

Communities: game subreddits generally restrict self-promotion; read each community's rules first and post only where links are allowed. Developer communities (r/gamedev showcase threads, r/healthIT) are the better fit for the RPG-stats and heart-rate API pages.
