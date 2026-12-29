<p align="center">
  <img src="src/client/images/logo.png" width="380" alt="bounceball.io">
</p>

<p align="center">
  <strong>Keep bouncing. Line up a dive. Take the lead.</strong><br>
  A real-time multiplayer platform game built with Node.js, Socket.IO and HTML Canvas.
</p>

<p align="center">
  <img src="docs/gameplay.gif" width="440" alt="Three players bounce between brick platforms. Daiki dives onto Kai and takes the lead.">
  <br>
  <a href="docs/gameplay.mp4?raw=true">Download the 6-second clip (MP4, 683 KiB)</a>
</p>

## Play locally

With [Node.js 24 LTS](https://nodejs.org/) installed, run the following commands.

```sh
git clone https://github.com/daiki-nakajima/bounceball.io.git
cd bounceball.io
npm ci
npm start
```

Open [localhost:5000](http://localhost:5000/) in two tabs. Pick a different nickname in each and press **Play**. Both players join the same arena. The browser loads jQuery from a CDN, so keep your internet connection on.

## How to play

Your ball bounces automatically. Every landing adds one point and makes your next bounce a little higher. Dive onto another player to knock them out and gain a fifth of their bounce strength.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Steer left or right | Hold <kbd>←</kbd> or <kbd>→</kbd> | Drag left or right |
| Dive to attack | Press <kbd>↓</kbd> | Swipe down |

You keep drifting when you release a direction. Steer the other way to brake. If you cross an edge, you reappear on the opposite side.

## How a dive reaches the other players

In the clip, Daiki's score jumps from **3 to 83** in one frame. Kai had 403 bounce strength, including the starting 400. Daiki gains one fifth of 403, and the scoreboard shows only whole points.

I built bounceball.io so beginners could trace moments like this through a multiplayer game.

1. **Input.** [client.js](src/client/js/client.js) maps the down arrow and a downward swipe to the same `back` flag. It sends the movement state over Socket.IO as `change-my-movement`.
2. **Simulation.** [Game.js](src/server/libs/Game.js) applies the input on the server. At 30 ticks per second, [Ball.js](src/server/libs/Ball.js) updates velocity and position, and [World.js](src/server/libs/World.js) resolves collisions and awards points.
3. **Sync.** The server sends each active player an `update` with all the balls for the leaderboard, the platforms in that player's view and the active explosions.
4. **Rendering.** [Screen.js](src/client/js/Screen.js) keeps the local ball centered, draws the sprites on Canvas and ranks players by bounce strength.

## Testing and contributing

Run `npm test` after `npm ci`. The [integration tests](test/multiplayer.test.js) start a temporary server, check that the game page and Socket.IO client load, then use two clients to verify movement, joining and disconnecting.

To contribute, fork the repository, make your changes on a new branch and open a pull request with a short description of what you tested.

## Credits and license

Created by [Daiki Nakajima](https://github.com/daiki-nakajima). The code is available under the [MIT License](LICENSE). Game art comes from [OpenGameArt.org](https://opengameart.org/) and is subject to the individual artists' licenses.
