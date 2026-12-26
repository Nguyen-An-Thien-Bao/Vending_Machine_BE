import { config } from "../../config/env";

import { DataSource, DataSourceOptions } from 'typeorm';

export const db_config: DataSourceOptions = {
    type: 'postgres',
    host: config.db.host,
    port: config.db.port,
    username: config.db.username,
    password: config.db.password,
    database: config.db.database,
    synchronize: config.db.synchronize,
    entities: ['dist/db/entities/*.{ts,js}'],
    migrations: ['dist/db/migrations/*.{ts,js}'],
};

export default new DataSource(db_config);