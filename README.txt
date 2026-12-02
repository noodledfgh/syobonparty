Syobon Party Online v1.12.3

Run:   npm install && npm start   (then open http://localhost:3000)

Flow (matches the reference screenshots)
  Title  : up/down + Enter, or click  -  MAKE a room / JOIN a room
  Join   : type the 4-digit room number (or up/down to pick an open room), Enter
  Lobby  : Space = Ready / Not ready, Enter = chat, Esc = leave.
           The match starts when every player in the room is Ready.
  Game   : Enter = chat (speech bubble over your cat), Esc twice = leave,
           host: Enter = next level after a win (1-1 -> 1-2 -> 1-1), restart after a wipe, C = toggle versus / co-op.
  Late joiners go straight into a running match.

Art
  All lettering, bubbles, labels and the logo are sliced from assets/syobon-party-sprites.png
  into assets/ui/*.png (font.png / font-2x.png are the bitmap alphabets; chat supports a-z 0-9 . - and space).
  No HTML/TTF text remains - every string is drawn on the canvas.

Camera / off-screen players (v1.5.1)
  Every player has their own camera and can roam freely - nobody gets pulled along by the others.
  A player who is off-screen is shown by their little cat icon at the screen edge, level with their feet
  (on the ground, or higher while they jump). Several players off the same side share one marker:
  a "+" followed by their mini icons, like the checkpoint display.

Level 1-1 traps (v1.6.0, ported from the original SyobonAction stage 1-1)
  Blocks : 1st "?" dodges upward when you jump at it | giant-mushroom "?" (touch it = huge cat, frozen, then dead;
           it also turns a kuribo into a giant one) | "?" that spawns a kuribo | hidden block that becomes a poison-mushroom
           factory | dud "?" | brick that is a coin factory | brick that releases an evil star
  Floor  : 3 falling bricks over the path | fake floor over the 5-wide pit | rocket pipe (press Down/S while standing on it)
  Zones  : spike pillar from the first pipe, falling spikes at the 3-wide pit and at the goal, kuribo rain on the stairs,
           ceiling laser above the stair top, killer cloud before the stairs
  All trap state lives in the host's snapshot (state.trap) so every player sees the same thing.

Level 1-2, underground (v1.7.0, ported from the original SyobonAction stage 1-2-1)
  Win 1-1, then the host presses Enter to start 1-2. Win 1-2 and Enter goes back to 1-1.
  Goal: walk right into the sideways exit pipe at the far end (no flag pole).
  Traps: floor tiles that drop, pit monsters, the 3-part falling ceiling, a fake "?" block that
  drops a crusher, a green "?" ball (makes the fire pipe go crazy), fireball pipe, rising/falling
  lifts, a collapsing bridge and an invisible spike under the ceiling gap.
  Fixed in v1.7.1: big-mushroom blocks and the hidden coin block are where they belong, the spiked "?" troll block
  is back, the checkpoint stands on the ground, the pit-pipe monster no longer glitches, and hidden blocks only
  trigger when you hit them from below.
  Left out: the entry room, the surface/castle parts of 1-2, and the warp pipes (the two pipes
  you can enter in the original are decorative here).

v1.7.2: the big mushroom now uses the muscle-cat code from v1.6.3 (the cat flexes, then smashes through the floor
and falls out of the level), in both 1-1 and 1-2. Giant kuribos still appear when it touches a kuribo.

v1.7.3: things that pop out of blocks (mushrooms, stars, kuribos) now rise out of the block with no collisions and
then drop onto it, instead of jumping out sideways. Items never collide with each other. A giant enemy smashes
through the floor instantly, like the muscle cat, and any contact with it is deadly.

v1.7.4: koopas work. Stomp one and it becomes a shell that stays put. Touch it from the side (or stomp it)
and it is kicked away. A sliding shell kills kuribos and koopas and hurts you, bounces off walls, and
stomping it stops it. Walkers now face the way they are going instead of flipping back and forth.

v1.7.5 (1-2 fixes, on top of v1.7.4)
  - The spiked troll block now looks like the hard teal blocks around it until you touch it (as in the original).
  - The kaizo block (the hidden block above the 2nd pit) is revealed by hitting it from below, and now crumbles into
    four pieces as soon as you stand on it.
  - The crowned pit kuribo jumps out of the middle of the pit instead of the wall edge, so it lands on the ledge
    and no longer turns around and falls back in.
  - The koopa now starts on the ground just after the stair blocks instead of on top of a 1-wide block
    (it used to fall into the trench between the blocks and get stuck).
  - 1-2 now plays the original underground music ("dungeon" from SyobonAction); 1-1 keeps the field music.

v1.7.6: giant mushrooms, stars and poison mushrooms now come out to the right. A sliding koopa shell bounces off walls,
breaks bricks it hits, hits "?" and trap blocks it runs into, reveals hidden/kaizo blocks it touches and triggers the
ground traps (fake floors, collapsing bridge, falling bricks, crumbling kaizo block) like a player does.
The 1-2 checkpoint now stands on the ground instead of floating.

v1.7.7: the goal pole is drawn behind the base block (its foot no longer pokes over the crate); everything that comes out of a
block or pipe (mushrooms, stars, the seal, fireballs, the crusher, the cat-bear) is drawn behind the tiles while it emerges;
giant kuribos have no terrain hitbox any more - they just plough through and smash every block and floor tile they touch;
the crowned (spiked) walker can no longer be stomped; a shell that reveals a hidden "kaizo" block bounces off its side
instead of being lifted on top of it.

v1.7.8: giant enemies and the muscle cat now smash the hard beveled blocks too (the "X" blocks and the big fake-bridge blocks, in 1-1 and 1-2),
not only bricks and ground; the crumbs use the right tile set. The big fake bridge only drops the blocks that are still there.
The 1-2 exit now looks like the original: a tall green pipe from the ceiling to the floor, a sideways pipe body that overlaps it, and the mouth
you walk into (it used to be a short block next to a column of hard blocks and a wide black gap). Walking into the mouth still ends the level.

v1.7.9: the 1-2 lifts are yellow like the original (they were orange).

v1.7.10: online, every player uses the same keys no matter which slot they are in: A/D or Left/Right to move, W or Up to jump,
S or Down to grab/pipe. (Slots used to have different key sets, which only made sense for local play.)

v1.7.12
  Hitting a "?" block, a hidden (kaizo) block or a coin brick pops the original coin sprite out of it.
  Hidden blocks now use the same hit sound as a "?" block.
  Bricks can be broken from below (not the ceiling bricks of 1-2). They shatter into the original round shards
  (brown in 1-1, teal underground). Shell hits and the big mushroom use the same shards.
  All music stops while any player is dead or in a bubble and comes back once everybody is alive again.

v1.7.12: brick shards are twice as large (14px) with a 1px outline.

v1.8.0 - template level
  The host presses L in a match to cycle 1-1 -> 1-2 -> template level. The template level shows every object that can be
  placed freely, labelled: all block letters, a pipe, stairs, and every enemy/item (kuribo, koopa, shell, crowned walker,
  bear, cloud, crusher, invisible spike, spiked troll, giant mushroom, star, poison mushroom).
  The object catalog (tile letters, enemy types and their options) is the comment block above `const LVL3` in index.html.
  Not placeable yet because the code is tied to fixed coordinates: rocket pipe, falling bricks, fake floors, zones,
  lifts, the falling ceiling, the exit pipe, the fire pipe.

v1.8.1 - template level: added 3 more original enemies (ghost that can't be stomped, gun kuribo, caped dancer).
v1.8.2 - template level: added defrag robot and small cat (harmless 1-3/1-4 props that flash when touched).
v1.9.0 - template level: ported the real original enemy behavior: salmon (3), cannon jien (7), super boon (8), fire ball (9), flying fire (10), defrag-san grab+throw (6), morara (30), big cat (31), fire bars (87/88).
v1.9.1 - fire bar balls drawn at 2x size (16px) with a 1px outline, hitbox matches.
v1.9.2 - new block types from SyobonAction 1-3/1-4, all shown (and labelled) in the template level (host: press L until the template level):
         o note block (bouncy: land on it), j jump pad (launches far higher than a jump), c shatter block (115: breaks into shards when stood on),
         w P-block (116: hit it, a P-switch appears on top), Q P-switch (stand on it: bricks/blocks turn into collectable coins),
         a fire-bar block (124: hit it and every fire bar grows 4 balls), i hint sign (300: hit from below for a message box).
         Sprites cut from Syobon Action 2 (brock2.png/item.png), Pswitch sound added.
v1.9.3 - block-hit pieces are the original 7x7 ovals; neighbouring tiles share one outline pixel (no more double 2px lines, no gaps); camera follows faster.
v1.9.4 - level 1-3 added (real stage layout ported from the original: pit gaps, wall + P-block, note blocks in the pit, shatter blocks over a gap,
         hint signs, hidden blocks, jump pad, lifts, enemies, checkpoints, goal). Host: L cycles 1-1 -> 1-2 -> 1-3 -> template level; after a win Enter
         goes 1-1 -> 1-2 -> 1-3 -> 1-1. Not ported yet: the ground traps (falling walls / pole cannon), enemy-spawn blocks (101), the "block mimic".
v1.9.5 - host can press R in a match to send everybody back to the room screen. In the room screen the host picks the stage with the left/right arrows
         (arrow keys / A D / click the arrows next to the stage name: 1-1, 1-2, 1-3, TEST); everybody sees the chosen stage. Ready flags reset on return.
v1.9.6 - new lettering sheet: digits, symbols (. , : ; ( ) { } [ ] # ^ > ~ < * / ? + -) and capital letters in the outlined, black and big-digit fonts.
         Chat accepts the new symbols; hint boxes keep capitals. Glyph tables live in assets/ui/meta.json (font1/font2) and the embedded UIM/UIDATA.
v1.9.7 - room code and stage name in the room/join screens use the outlined big digits/letters from the new sheet.
v1.9.8 - level 1-3 reworked from screenshots of the original: the "?" block at the start gives a deadly fire flower, the green "?" orb drops the floor, rains stars and sinks a brick;
         lift 1 snaps in half, lift 2 falls, the green lift launches you left into a block with hidden spikes; P-switch turns EVERYTHING (ground included) into coins;
         standing on the kaizo block at x74 makes the hint sign shoot a laser and fly left; the pipe at x65 (stand on it + down) leads to a room of spike enemies (exit pipe at its right end);
         the crowned enemy jumps when you jump; the jump pad throws you into space (death); shatter blocks look like bricks; tall green-capped pillar; trees in the background.
         Hint 1 now reads "? are essential".
v1.9.9 - the slanted glyph in the lettering sheet is '!' (not '/'): chat and hint boxes now use ! ; '/' is no longer available.
v1.9.10 - fixed broken ground (muscle cat) and the 1-3 orb's dropping floor just sitting there: falling pieces were never stepped in 1-3/template; added the missing yellow platform at x95 (width 180) from the original 1-3.
v1.9.11 - 1-3: ground under/around the green '?' orb restored (cols 9-11); it drops with the rest when you grab the orb.
v1.9.12 - 1-3: only the 3 ground tiles under the orb fall when you grab it (rest of the ground stays).
v1.9.13 - removed the light-cyan background from the fire flower, P-switch, spring and note blocks (and the fire flower's grey base line).
v1.10.0 - template slot (stage 3) now supports platforms (lifts) and hint signs from level data, used by the new standalone level editor (see ../level-editor/).
v1.11.0 - NEW stage 1-4 (castle): your editor level with grey castle blocks, dark sky, animated lava that kills (original message included). Order: 1-1 -> 1-2 -> 1-3 -> 1-4 -> 1-1 (host Enter after a win); L key cycles 1-1,1-2,1-3,1-4,template.
v1.11.1 - 1-4 added to the room stage selector (client list + server accepts stage 5).
v1.11.2 - 1-4: castle blocks re-cut with the original 33px sheet grid, lava now the original red wave sprite (90x40 tiles, behind blocks, kills when you reach y380).
v1.12.0 - troll batch 1: trigger zones (salmon/fire balls/zien/fake cat/kuribo rain) + falling castle-block strips + fake cat enemy (type 5). In the template level and in the editor (Zones tool).
v1.12.1 - troll batch 2, ported from the real stage 1-4 (SyobonAction ProgramStage.cs). Level 1-4 now has:
         ground 105: the two stepping blocks over the first long pit slide apart (one tile each) when you land on them;
         ground 51 (xtype 3): 3 castle blocks fall on you at x 2010 (only when you are down at floor level);
         ground 102 (xtype 12, "3 stars"): 3 fire balls jump out of the pit at x 3030 when you reach x 3010;
         ground 51 (xtype 10): 6 castle blocks fall when you ride the lift under them (x 3660);
         enemy 86 "Nyassun" x2 (new type 86, sprite from omake.png): hangs there, drops straight down when you walk under it, kills on touch.
         The 9 placeholder crushers in the level data were removed (they fell and vanished at level start). Zones can now take mx / minY (drop) and k:'squeeze' (mv:[[col,row,dir],..]).
         Not ported: ground 52 (a hidden floor tile that falls), the ON-OFF blocks (130/114), ground 102 xtype 20/30 (camera reset / clear trigger; the goal already covers it).
v1.12.2 - Nyassun (enemy 86) now breaks every block it falls through (bricks, ?, hard/castle blocks, trap blocks; the bottom two floor rows stay) with the usual shards and sound.
         The fire-bar block ('a') now uses the original ON-OFF block art (ON before you hit it, OFF afterwards) instead of a plain block / used block; the OFF state is a new solid tile 'D'.
v1.12.3 - 1-4: the killer cloud is invisible now (still deadly, like the original); the 3 static fire balls near x 3060-3120 are gone; the jump pad launches you higher (-30 instead of -24) so you land on top of the roof blocks (x 3330+) instead of falling short.
