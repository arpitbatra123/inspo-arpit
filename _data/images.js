const fs = require('fs');
const path = require('path');
const background = require('../background.json');
const dates = require('../dates.json');

module.exports = async function getImages() {
  const files = await fs.promises.readdir(path.resolve('inspo'));

  return files
    .filter((file) => file.endsWith('.png'))
    .map((file) => ({
      image: file.split('.')[0],
      background: background[file],
      // RFC 822 date, as RSS requires
      pubDate: new Date(dates[file]).toUTCString()
    }))
    .sort((a, b) => parseInt(b.image) - parseInt(a.image));
};
