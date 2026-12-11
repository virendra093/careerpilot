import dotenv from 'dotenv';
import { createApiApp } from './app.js';
import { checkDbHealth } from './config/db.js';

dotenv.config();

const PORT = Number(process.env.PORT || 5000);
const app = createApiApp();

app.listen(PORT, '0.0.0.0', async () => {
  const dbStatus = await checkDbHealth();
  console.log(`CareerPilot standalone API running on http://localhost:${PORT}`);
  console.log(`MySQL status: ${dbStatus.message}`);
});
