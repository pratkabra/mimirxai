# Author ring: everyone orbits, the chosen one takes the centre

Right now Warren Buffett is pinned in the middle and only the other four circle him. Change it so all five authors travel the ring, and whoever you pick glides into the centre.

## Behaviour

- On load, all five authors (Buffett, Graham, Altman, Andreessen, Ravikant) move around the ring at the same steady pace. No one is fixed.
- The centre starts empty except for a quiet line of text inviting you to choose an author.
- Click an author: the ring pauses, that author animates from its place on the ring into the centre, grows to the larger centre size, and turns terracotta. Their corpus line sits under the monogram, and the detail card appears below as it does today.
- The other four keep their ring positions, dim slightly, and each shows the thin dashed line back to the centre; the chosen author's line disappears since they are the centre.
- Click the chosen author again, or the empty space in the ring, and they travel back to their spot on the ring and rotation resumes.
- Pick a different author while one is centred: the current one returns to the ring and the new one moves in, in a single smooth swap.
- Buffett keeps being the author the rest of the page leads with; he is simply no longer hard-wired to the centre.
- Hovering the ring still pauses rotation. Reduced motion keeps every state reachable with no travel animation.

## Technical notes

- `AuthorOrbit.tsx`: drop the `primary` split. Build the node list from all five authors, each with its own angle offset (360/5).
- Each author's position becomes an interpolated value between its ring point and the centre, driven by a per-author progress value (0 = ring, 1 = centre) that eases over ~450ms; that keeps the travel-in/travel-out smooth and lets a swap animate both authors at once.
- Scale, opacity and z-index interpolate along the same progress: ring node size to centre size, dimmed to full, above the rings when centred.
- Rotation angle freezes while any author is centred (existing `paused` logic) so the returning author lands back on its original point.
- The fixed centre block is removed; the corpus line under the centred monogram comes from the author's own data (add a short corpus/range field per author in `data.ts` if one is missing, using only values already on the page).
- The existing dashed-line SVG keeps the same coordinates, skipping the centred author's line.
