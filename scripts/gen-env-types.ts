import * as path from 'path';
import dotenv from 'dotenv';
import * as fs from 'fs';

const genPath = path.join(__dirname, '..', 'types', 'env.d.ts');

const targets = [
  '.env',
  '.env.local',
  `.env.${process.env.NODE_ENV || 'development'}`,
];

const envs = targets.reduce((acc, target) => {
  try {
    const env = dotenv.parse(
      fs.readFileSync(path.join(__dirname, '..', target)),
    );
    if (env) {
      acc = { ...acc, ...env };
    }
  } catch {}
  return acc;
}, {});

const envTypes = Object.entries<string>(envs)
  .reduce((prev, [key, value]) => {
    return `${prev}
      ${key}: '${value}';`;
  }, '')
  .trim();

fs.promises
  .writeFile(
    genPath,
    `// generate by ./scripts/gen-env-types.ts
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      ${envTypes}
    }
  }
}
export {};
`,
  )
  .then(() => {
    console.log('成功生成 env.d.ts 文件');
  })
  .catch(() => {
    console.log('生成 env.d.ts 文件失败');
  });
