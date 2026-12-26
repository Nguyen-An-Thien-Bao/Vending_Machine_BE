import { config as devConfig } from './development';
import { config as prodConfig } from './production';

const env = process.env.NODE_ENV || 'development';

export const config = env === 'production' ? prodConfig : devConfig;