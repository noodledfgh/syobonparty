Syobon Party Online v1.5

Run:   npm install && npm start   (then open http://localhost:3000)

Flow (matches the reference screenshots)
  Title  : up/down + Enter, or click  -  MAKE a room / JOIN a room
  Join   : type the 4-digit room number (or up/down to pick an open room), Enter
  Lobby  : Space = Ready / Not ready, Enter = chat, Esc = leave.
           The match starts when every player in the room is Ready.
  Game   : Enter = chat (speech bubble over your cat), Esc twice = leave,
           host: Enter = restart after a win, C = toggle versus / co-op.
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
