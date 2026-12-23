const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const background = require('../background.json');
const dates = require('../dates.json');

module.exports = async function getImages() {
  const files = await fs.promises.readdir(path.resolve('inspo'));

  const images = await Promise.all(
    files
      .filter((file) => file.endsWith('.png'))
      .map(async (file) => {
        // Reserves space for each image, so only the visible ones load
        const { width, height } = await sharp(path.resolve('inspo', file)).metadata();
        return {
          image: file.split('.')[0],
          background: background[file],
          width,
          height,
          // RFC 822 date, as RSS requires
          pubDate: new Date(dates[file]).toUTCString()
        };
      })
  );

  return images.sort((a, b) => parseInt(b.image) - parseInt(a.image));
};
