const cron = require('node-cron');
const { exec } = require('child_process');
const path = require('path');

const scraperPath = path.join(__dirname, '../../../scraper/main.py');

const startScheduler = () => {
  cron.schedule('0 */6 * * *', () => {
    console.log('Running scraper job...');
    exec(`python ${scraperPath}`, (error, stdout, stderr) => {
      if (error) {
        console.error('Scraper error:', error.message);
        return;
      }
      console.log('Scraper output:', stdout);
    });
  });
  console.log('Scheduler started — scraping every 6 hours');
};

module.exports = { startScheduler };