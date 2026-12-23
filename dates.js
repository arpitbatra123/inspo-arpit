// Records when each image was added, for the RSS feed. File timestamps can't be
// used: a fresh clone (like Vercel's) resets them. Commit dates.json with new images.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const datesPath = path.resolve('dates.json');
const dates = fs.existsSync(datesPath) ? JSON.parse(fs.readFileSync(datesPath, 'utf8')) : {};

// The commit that added the image, or now if it isn't committed yet
const getDateAdded = (file) => {
  let committed = '';
  try {
    committed = execFileSync('git', ['log', '--diff-filter=A', '--format=%aI', '-1', '--', `inspo/${file}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
  } catch (e) {
    // git isn't available
  }
  return (committed ? new Date(committed) : new Date()).toISOString();
};

const images = fs.readdirSync(path.resolve('inspo')).filter((file) => file.endsWith('.png'));
const added = images.filter((file) => !dates[file]);

if (added.length) {
  added.forEach((file) => (dates[file] = getDateAdded(file)));
  const sorted = Object.fromEntries(Object.entries(dates).sort(([a], [b]) => parseInt(a) - parseInt(b)));
  fs.writeFileSync(datesPath, JSON.stringify(sorted, null, 4) + '\n');
}
console.log(`[dates] added ${added.length} entries to dates.json`);
