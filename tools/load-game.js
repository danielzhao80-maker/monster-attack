// The game as ONE text, for the tests: index.html with every <script src="events/…"> replaced by that file's code.
// (The events live in their own files — events/*.js — and the game can't start without them.)
//   const html = require('./load-game')(process.argv[2] || 'index.html');
const fs = require('fs'), path = require('path');
module.exports = function loadGame(file) {
  const dir = path.dirname(path.resolve(file));
  return fs.readFileSync(file, 'utf8').replace(/<script src="(events\/[\w-]+\.js)"><\/script>/g,
    (all, src) => '<script>\n' + fs.readFileSync(path.join(dir, src), 'utf8') + '\n</script>');
};
