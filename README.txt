Syobon Party Online v1.7.10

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
