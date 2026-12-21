# Racetrack

A real-time race management application built with Node.js, Express, Socket.IO, and Redis.

Racetrack provides multiple interfaces for managing race sessions, registering drivers, controlling race flags, tracking lap-line crossings, and displaying race results.

## Features

- Race creation and driver registration.
- Race queue management.
- Real-time communication using Socket.IO.
- Race control and flag management.
- Lap-line crossing registration.
- Live leaderboard updates.
- Next race information display.
- Session-based authentication using Redis.
- Race state persistence.


## Getting Started

### 1. Clone the repository

```bash
git clone https://gitea.kood.tech/vsevolodbondar/info-screens
```

### 2. Configure environment variables

```
cd ./backend
```
Use .env example file and rename it to .env .

### 3. Install backend dependencies

```bash
cd backend
npm install
```

### 4. Start Redis and server using Docker

Redis runs in a Docker container and does not need to be installed locally.

Start the Redis service:

```bash
docker compose up -d redis

OR 

docker compose up -d to run both containers of backend and redis
```

### 5. Open the application

Open the frontend in your browser using the configured application routes.

For example:

```text
http://localhost:8080/front-desk
```

Other application interfaces include:
- Race Control : http://localhost:8080/race-control
- Lap Line Tracker : http://localhost:8080/lap-line-tracker
- Leaderboard : http://localhost:8080/leader-board
- Next Race : http://localhost:8080/next-race
- Race countdown : http://localhost:8080/race-countdown
- Race Flags : http://localhost:8080/race-flags

Leaderboard, Next Race, Race countdown and Race Flags are screens for the track. Each has a "Full screen" button in the top right corner, it hides once the page is in full screen mode.

Access to the interfaces is protected by session-based authentication.

---

## Interface availability

All project should be reachable with endpoint excposure using Ngrok CLI. For that:

1. Create a free account at [ngrok.com] (https://ngrok.com) if you don't have one.
2. Download ngrok CLI.
3. Open the [Your Authtoken] (https://dashboard.ngrok.com/get-started/your-authtoken) page of the dashboard.
4. Copy the token.
5. In CLI ngrok config add-authtoken [your token]
6. Expose the port with command: ngrok http 8080

## Project structure

```text
backend/            Node.js server (Express + Socket.IO)
  index.js          entry point, checks access keys and starts the server
  app.js            routes for the interfaces, static files
  socket/           Socket.IO events, one file per interface
  handler/          what to do on each event
  service/          race logic, countdown timer, saving state
  struct/           race state classes (race, driver, lap)
  data/             saved race state (racetrack.json)
frontend/           one HTML page per interface
  src/static/       scripts and styles for the pages
docs/               notes on authentication, races and socket events
simulator/          AI addition, separate program (see below)
docker-compose.yml  Redis and backend containers
```

## Bonuses

- System state is saved to `backend/data/racetrack.json`. After a server restart the race queue, the current race and its laps are back, and the timer keeps counting to the same end time.
- The receptionist picks a car (1 to 8) for each driver, only free cars are offered.
- After entering the access key the browser gets a session cookie (sessions are kept in Redis), so a page reload does not ask for the key again.
- The Lap-line Tracker shows if the server accepted each crossing, and after the Finish flag a car's button turns into "FINISHED" once it crosses the line.
- Race Control works on a phone, the Lap-line Tracker on a tablet in both orientations, Front Desk on small screens too.
- Leader Board, Next Race, Race countdown and Race Flags have a full screen button.
- The project can be started with Docker (`docker compose up -d`).
- Race simulator, see the AI addition section below.

---

## AI addition: race simulator

### What it is

A separate program in the `simulator/` folder. It shows a map of the track and the cars of the current race as colored dots moving around it. When a car crosses the start/finish line, the simulator sends the same Socket.IO event as the Lap-line Tracker (`lap_line_tracker:line_crossed`), so the Leader Board, timer and flags react exactly as in a real race.

Car speed depends on the race mode: Safe is full speed, Hazard is half speed, Danger is very slow. In Finish mode every car drives to the line once more and stops (shown faded).

### Who it is for and why

- For the team and reviewers: to test the whole system without 8 people pressing lap buttons on a tablet.
- For the Safety Official and guests during a demo: a live picture of where every car is on the track.

### How to run

1. Start the racetrack server as usual (`cd backend && npm run dev`, or with Docker).
2. In another terminal:

```bash
cd simulator
npm start
```

3. Open http://localhost:4000.
4. Press **Create test race** (adds a race with 8 drivers to the queue) and **Start race**, or start the race from Race Control.

By default the simulator looks for the racetrack server on the same host, port 8080. Another address can be set with `SERVER_URL`, and the simulator port with `PORT`:

```bash
SERVER_URL=http://localhost:3000 PORT=4000 npm start
```

The simulator has no dependencies and does not change any code of the base project. Without it the project works exactly the same.

Notes:
- Keep only one simulator tab open, otherwise every crossing is sent twice.
- Browsers pause animation in hidden tabs, so cars stop moving while the tab is in the background.
