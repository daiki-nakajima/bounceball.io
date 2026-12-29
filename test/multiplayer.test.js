'use strict';

const assert = require('node:assert/strict');
const { once } = require('node:events');
const test = require('node:test');
const { io: connect } = require('socket.io-client');
const createGameServer = require('../src/server/server');

async function waitForBalls(socket, matches) {
  while (true) {
    const [balls] = await once(socket, 'update');
    if (matches(balls)) return balls;
  }
}

async function startServer(t) {
  const { server, io } = createGameServer();
  t.after(() => io.close());
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}`;
}

test('ゲーム画面とSocket.IOクライアントを配信する', async t => {
  const url = await startServer(t);
  const page = await fetch(url);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /src="\/socket\.io\/socket\.io\.js"/);
  const script = await fetch(url + '/socket.io/socket.io.js');
  assert.equal(script.status, 200);
  assert.match(script.headers.get('content-type'), /javascript/);
  assert.ok((await script.text()).length > 0);
});

test('参加・移動・切断がゲームに反映される', { timeout: 5000 }, async t => {
  const url = await startServer(t);
  const alice = connect(url, { reconnection: false });
  const bob = connect(url, { reconnection: false, transports: ['websocket'] });
  t.after(() => {
    alice.disconnect();
    bob.disconnect();
  });
  await Promise.all([once(alice, 'connect'), once(bob, 'connect')]);

  // ランダムな初期位置で他のボールと衝突しないよう、先に1人で移動する。
  alice.emit('enter-the-game', { strNickName: 'Alice' });
  const [start] = await waitForBalls(alice, balls => balls.length === 1);
  assert.equal(start.strSocketID, alice.id);
  alice.emit('change-my-movement', { right: true });
  await waitForBalls(alice, balls => balls[0].fX > start.fX);

  bob.emit('enter-the-game', { strNickName: 'Bob' });
  const both = balls => balls.length === 2;
  const views = await Promise.all([
    waitForBalls(alice, both),
    waitForBalls(bob, both)
  ]);
  for (const balls of views) {
    const players = Object.fromEntries(
      balls.map(ball => [ball.strSocketID, ball.strNickName])
    );
    assert.deepEqual(players, { [alice.id]: 'Alice', [bob.id]: 'Bob' });
  }

  bob.disconnect();
  const [remaining] = await waitForBalls(alice, balls => balls.length === 1);
  assert.equal(remaining.strSocketID, alice.id);
});
