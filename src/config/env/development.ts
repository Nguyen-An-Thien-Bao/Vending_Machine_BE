import * as dotenv from 'dotenv';
dotenv.config();

export const config = {
  db: {
    synchronize: false,
    logging: true,
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || '123456',
    database: process.env.DB_NAME || 'db_test',
    extra: {
      connectionLimit: 10,
    },
    autoLoadEntities: false,
  },
  jwtSecret: process.env.JWT_SECRET || "secret123",
  jwtRefreshSecret: process.env.JWT_REFRESHSECRET || "refreshsecret123",
  nodeEnv: 'development',
  thirdParty: {
    thingsboard: {
      apiUrl: process.env.TB_API_URL,
      TBUsername: process.env.TB_TENANT_USER,
      TBPassword: process.env.TB_TENANT_PASSWORD,
    }
  }
};