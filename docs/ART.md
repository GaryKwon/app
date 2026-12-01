# Original pixel illustrations

PetWorld's room, portraits, pets, furniture and three example album illustrations were drawn for this project with hand-plotted coordinates and palettes. The PNGs contain no photographs or third-party sprites. The user-supplied Cyworld reference image informed the two-wall room, left-hand doorway and window, patterned blue wall, framed picture, lamp and bed. The reference file is not distributed.

Three 372 × 194 backdrops share the same floor projection and placement coordinates.

| File | Room |
|---|---|
| `room.png` | Sunny cottage with a curtained window, green sofa, books, reading lamp and quilted pet bed |
| `room-garden.png` | Glass conservatory with hills visible through the panes, tiled floor, flowering potting bench, hanging ferns, reed chair and watering can |
| `room-study.png` | Evening reading room with a moonlit village window, oak desk, open folio, bookcases, padded chair and medallion rug |

A separate 60 × 62 transparent seated corgi or tabby can be positioned on any of the floors. With the image fitted proportionally, a natural default is to center the pet's feet at 52% of the width and 69% of the height, using a sprite width of 9% of the scene. For larger screens, nearest-neighbor scaling preserves the square pixels.

The furniture atlas has four columns and three rows of 32 × 32 transparent cells, in this order.

| Row | Column 1 | Column 2 | Column 3 | Column 4 |
|---|---|---|---|---|
| Top | Plant | Water bowl | Ball | Cushion |
| Middle | Lamp | Teddy bear | Basket | Books |
| Bottom | Flowers | Stool | Clock | Wrapped gift |

The garden, picnic and window scenes are fictional illustrations intended for the explicitly labeled demo album. The square corgi portrait is also an illustration.

Generated assets are included and run without additional tooling or network requests. Regenerate them from the repository root with `python scripts/draw_art.py` in a Python environment with Pillow installed. The renderer was exercised with Pillow 12.3.0.
