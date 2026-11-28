# Cartoon theme catalog

Everything in the `cartoon` theme is drawn in code (no images, no API), so each asset below is saved in the project
and every future video can use it. Previews: `catalog_places.png` (all 16 backgrounds) and
`catalog_icons_layouts.png` (all icons + the layouts).

Code lives in:
- `renderer/src/components/Cartoon.tsx`: how things are drawn (`Place`, `Glyph`, layouts in `CartoonScene`)
- `pipeline/models.py`: what a storyboard may contain (`PLACES`, `Item.kind`, `CartoonScene`); invalid values are rejected
- `renderer/src/types.ts`: the same lists for the renderer
- `pipeline/prompts/plan_scenes.md`: what the Gemini planner is told it can use

## Backgrounds (`place`), 16

| place | good for |
|---|---|
| room | personal, emotional, everyday money |
| office | work, income, business |
| city | markets, wealth, general money |
| outdoor | general, freedom, good luck |
| plain | bare cream, big statements, intros |
| desert | searching, digging, exploring |
| sunset | endings, calm conclusions |
| night | risk, crashes, secrets, danger |
| bank | banks, vaults, loans |
| park | calm, leisure |
| kitchen | everyday spending, food |
| school | learning, lessons, kids |
| mountain | goals, big challenges |
| beach | retirement, freedom |
| store | shopping, prices, retail |
| stage | speeches, a big reveal |

## Icons (`items[].kind`), 36
Money: coin, dollar, bag, piggy, card, receipt, calculator, scale, chart_up, chart_down.
Things: car, house, bank, laptop, clock, hourglass, shield, lock, key, doc, bulb, phone, cart, gift, umbrella, trophy, rocket, star, fire.
Ground props (drawn on the floor): campfire, rock, spear, crate, bone, bench, beach_chair.
`label` max 16 characters. `arrow` up/down adds a green or red arrow.

## Layouts (`layout`), 4
- **stage**: 1-2 stick figures, up to 4 icons, caption. Default.
- **versus**: split screen with a tick and a cross, for comparisons.
- **stat**: one huge number on a card (`stat`: value, label, sub, tone green/red/amber/blue).
- **list**: 2-4 ticked (or crossed) lines on a card (`listing`: title, items, mark).

## Characters
mood: happy, shocked, thinking, sad, angry, excited, worried.
pose (16): down, cheer, shrug, point, think, wide, kneel, bend, sit, plus the action poses
scratch (puzzled), hips (confident), jump (joy), run (hurry), palms (empty hands), slump (defeated), lounge (relaxed).
extras: hat (cap, explorer), hair (messy), outfit (fur, suit), shake, `say` (speech bubble, max 24 chars),
`think` (thought cloud, max 24 chars), `fx`: money_rain, hero (blue superhero shadow), sweat.
Sitting poses go with the ground items `bench` (slump) and `beach_chair` (lounge); the item is drawn under the character.
Preview: `catalog_poses.png`.

Not possible in this theme: photo-style or hand-painted characters, and real people's faces. Name the person in the caption or
a label instead (for example "Tyson" on a stick figure).

## When a video needs something that is not here
Build it, then it is saved for every later video:
1. Add the drawing to `Cartoon.tsx`: a new `if (place === "...")` block in `Place`, a new `case "...":` in `Glyph`,
   or a new layout branch in `CartoonScene`.
2. Add the name to `models.py` (`PLACES`, `Item.kind`, or the layout list) and to `renderer/src/types.ts`.
3. Add one line about it to the cartoon block in `pipeline/prompts/plan_scenes.md`.
4. Add it to this file, render a preview, and replace the two catalog PNGs.
5. Run `.venv/bin/python -m pytest tests` and `cd renderer && npx tsc --noEmit`.

Keep labels short (they are tiny on screen), use at most 4 icons per scene, and avoid the same place three scenes in a row.
