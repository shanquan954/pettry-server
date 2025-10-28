import Entities from '#/entities/index.entity';
import { config } from 'dotenv';
import { resolve } from 'path';
import { DataSource } from 'typeorm';

// 加载多个 .env 文件（后面的会覆盖前面的）
config({ path: resolve(process.cwd(), '.env') });
config({ path: resolve(process.cwd(), `.env.${process.env.NODE_ENV || 'development'}`) });
config({ path: resolve(process.cwd(), '.env.local') });


export default new DataSource({
    type: 'postgres',
    host: process.env.POSTGRES_HOST || 'localhost',
    port: Number.parseInt(process.env.POSTGRES_PORT, 10) || 5432,
    username: process.env.POSTGRES_USERNAME,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DATABASE,
    entities: Entities,
    migrations: process.env.NODE_ENV === 'production' ? [
        'dist/migrations/**/*.js'
    ] : [
        'src/migrations/**/*.ts'
    ],
});