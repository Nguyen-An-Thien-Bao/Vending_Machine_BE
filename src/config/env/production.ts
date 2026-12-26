import * as dotenv from 'dotenv';
dotenv.config();

export const config = {
  db: {
    synchronize: false,
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    autoLoadEntities: true,
  },
  jwtSecret: process.env.JWT_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESHSECRET,
  nodeEnv: 'production',
  thirdParty: {
    thingsboard: {
      apiUrl: process.env.TB_API_URL,
      TBUsername: process.env.TB_TENANT_USER,
      TBPassword: process.env.TB_TENANT_PASSWORD,
    }
  }
};