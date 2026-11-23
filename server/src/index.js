import { createApp } from './app.js';
import { config } from './lib/config.js';

const app = createApp();

app.listen(config.port, () => {
  console.log(`RoverLviv API listening on http://localhost:${config.port}/api (${config.nodeEnv})`);
});
