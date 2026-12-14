# Math Made Easy

Animated mental math and Vedic calculation tricks in nine languages, with timed practice and a shared leaderboard.

    npm install
    npm run dev     # http://localhost:3000
    npm test
    npm run build && npm start

- `lib/engine.js`: math and SVG drawing (ported from the original single HTML file).
- `lib/i18n/<lang>.json`: all text.
- `lib/scores.js`: what the leaderboard accepts. `lib/store.js`: where it is kept.

## Leaderboard (Cloud Firestore, free Spark plan)

1. In the Firebase console create a Firestore database (Standard edition, the default database).
2. Publish `firestore.rules` in the Rules tab. It blocks all direct browser access.
3. Project settings > Service accounts > Generate new private key. Keep that file secret: never commit it
   or paste it into a chat.

Without a key, `npm run dev` keeps scores in `.data/scores.json`.

## Sign-in (optional)

Players can sign in with Google to keep their stats across devices. Guests can still play.

1. Firebase console > Authentication > Sign-in method: enable Google.
2. Authentication > Settings > Authorized domains: add your subdomain.
3. Project settings > Your apps: add a Web app, then copy its values into `.env.local` as shown in
   `.env.example`. They are built into the pages, so set them before `npm run build`.

Stats are stored in `users/{uid}` (streak, solved, attempts, leaderboard name; no email), saved at most
once every 20 seconds of play. To delete a player, remove that document and their Authentication user.

Sign-in needs the service account key on the server too (also in local dev), from the same project as
`NEXT_PUBLIC_FIREBASE_PROJECT_ID`. If it is missing or wrong, the line "Your stats are saved to your
account" never appears on the practice page.

Quota use per signed-in player: 1 read each time Practice opens, and at most about 3 writes a minute
while playing. That is over 100 hours of continuous play a day, across all players, within 20,000 writes.

Stay on standard Firebase Authentication. If you upgrade the project to "Identity Platform", Spark
limits it to [3,000 daily active users](https://firebase.google.com/docs/auth/limits).

## Deploy with Docker (what the live site uses)

    git clone https://github.com/ali-d-coded/math-made-easy && cd math-made-easy
    # .env: the three NEXT_PUBLIC_FIREBASE_* values, plus
    #   FIREBASE_KEY_FILE=/path/outside/the/project/key.json
    #   RUN_AS=1001:1001      # uid:gid that owns the key file
    docker compose up -d --build

Put a reverse proxy in front of 127.0.0.1:3002. To update: `git pull && docker compose up -d --build`.

## Deploy without Docker (Node 22 or newer)

Copy the project (without `node_modules`, `.next`, `.data`) and put the key file outside it.

    npm ci
    npm run build
    GOOGLE_APPLICATION_CREDENTIALS=/etc/math-made-easy/key.json PORT=3000 npm start -- -H 127.0.0.1

Listening on 127.0.0.1 keeps the port private, so the only way in is your proxy. If Cloudflare or another CDN
sits in front, configure the proxy to pass the visitor's real address, or all players share one rate limit.

Run it under your process manager (systemd, pm2 or similar), and point your subdomain at it with a
reverse proxy that sets `X-Forwarded-For`. With Caddy, which also handles HTTPS:

    math.example.com {
        reverse_proxy localhost:3000
    }

With nginx, inside the server block for the subdomain (add HTTPS with certbot):

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

Quota use: all boards are one document. It is read at most once a minute and
written only when a time makes a board. Spark cannot bill you; if a daily quota did run out, the
leaderboard would stop saving until it resets.

`npm run test:firestore` checks the storage against the local Firestore emulator (needs Java).

Times are measured in the browser and player names are not accounts. The server checks the problem and
answer, but someone determined can still submit a fake time or use another person's name.
To remove a name, edit the `leaderboard/boards` document.
