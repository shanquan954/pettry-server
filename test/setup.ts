// 测试环境设置
import { config } from 'dotenv';
import 'dotenv/config';
import { resolve } from 'path';

// 设置测试环境变量
process.env.NODE_ENV = 'development';

// 加载多个 .env 文件（后面的会覆盖前面的）
config({ path: resolve(process.cwd(), '.env') });
config({ path: resolve(process.cwd(), `.env.${process.env.NODE_ENV || 'development'}`) });
config({ path: resolve(process.cwd(), '.env.local') });

