import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT) || 4000;

app.listen(PORT, () => {
  console.log(`ClubHub API listening on http://localhost:${PORT}`);
});
