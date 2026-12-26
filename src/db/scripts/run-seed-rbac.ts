import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import seed function after env is loaded
import { seedRBAC } from './seed-rbac';

async function runSeed() {
  try {
    console.log('Running RBAC seed...');
    await seedRBAC();
    console.log('RBAC seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error running RBAC seed:', error);
    process.exit(1);
  }
}

runSeed();

