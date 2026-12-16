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
