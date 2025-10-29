// scripts/migration-cli.js
import { execSync } from 'child_process';
import fs from 'fs';
import inquirer from 'inquirer';
import path from 'path';

class MigrationCLI {
    migrationsDir: string;
    dataSourcePath: string;

    constructor() {
        this.migrationsDir = path.join(process.cwd(), 'src/migrations');
        this.dataSourcePath = 'scripts/data-source.ts';
    }

    async start() {
        console.log('TypeORM 迁移工具\n');

        while (true) {
            const { action } = await inquirer.prompt([
                {
                    type: 'list',
                    name: 'action',
                    message: '请选择迁移操作:',
                    choices: [
                        { name: 'generate - 自动生成', value: 'generate' },
                        { name: 'create - 创建空的迁移文件', value: 'create' },
                        { name: 'run - 运行待执行的迁移', value: 'run' },
                        { name: 'revert - 回滚上一个迁移', value: 'revert' },
                        { name: 'show - 显示迁移状态', value: 'show' },
                        { name: 'exit - 退出', value: 'exit' },
                    ],
                    default: 'generate',
                },
            ]);

            if (action === 'exit') {
                console.log('\n退出程序');
                process.exit(0);
            }

            await this.handleAction(action);
            console.log('\n');
        }
    }

    async handleAction(action: string) {
        switch (action) {
            case 'generate':
                await this.handleGenerate();
                break;
            case 'create':
                await this.handleCreate();
                break;
            case 'run':
                await this.runMigrations();
                break;
            case 'revert':
                await this.revertMigration();
                break;
            case 'show':
                await this.showMigrations();
                break;
        }
    }

    async handleGenerate() {
        const { migrationName } = await inquirer.prompt([
            {
                type: 'input',
                name: 'migrationName',
                message: '请输入迁移名称:',
                validate: (input) => !!input.trim() || '迁移名称不能为空',
            },
        ]);
        const cleanName = this.sanitizeName(migrationName);
        const fullPath = `./src/migrations/${cleanName}`;
        console.log(`\n生成迁移: ${cleanName}`);
        console.log(`目录: ${fullPath}`);
        this.ensureDirectoryExists(this.migrationsDir);
        const command = `npx ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli migration:generate -d ${this.dataSourcePath} ${fullPath}`;
        this.executeCommand(command, `迁移生成成功: ${cleanName}`);

        // 询问是否立即执行迁移
        const { runNow } = await inquirer.prompt([
            {
                type: 'confirm',
                name: 'runNow',
                message: '是否立即执行迁移？',
                default: false,
            },
        ]);
        if (runNow) {
            await this.runMigrations();
        }
    }

    async handleCreate() {
        const { migrationName } = await inquirer.prompt([
            {
                type: 'input',
                name: 'migrationName',
                message: '请输入迁移名称:',
                validate: (input) => !!input.trim() || '迁移名称不能为空',
            },
        ]);
        const cleanName = this.sanitizeName(migrationName);
        const fullPath = `./src/migrations/${cleanName}`;
        console.log(`\n创建迁移: ${cleanName}`);
        console.log(`目录: ${fullPath}`);
        this.ensureDirectoryExists(this.migrationsDir);
        const command = `npm run typeorm -- migration:create "${fullPath}"`;
        this.executeCommand(command, `迁移创建成功: ${cleanName}`);
    }

    async runMigrations() {
        console.log('\n运行待执行的迁移...');
        const command = `npm run typeorm -- migration:run -d ${this.dataSourcePath}`;
        this.executeCommand(command, '迁移执行完成');
    }

    async revertMigration() {
        console.log('\n回滚上一个迁移...');
        const command = `npm run typeorm -- migration:revert -d ${this.dataSourcePath}`;
        this.executeCommand(command, '迁移回滚完成');
    }

    async showMigrations() {
        console.log('\n显示迁移状态...');
        const command = `npm run typeorm -- migration:show -d ${this.dataSourcePath}`;
        this.executeCommand(command, '');
    }

    executeCommand(command: string, successMessage: string) {
        try {
            console.log(`\n执行命令: ${command}\n`);
            execSync(command, { stdio: 'inherit' });
            if (successMessage) console.log(`\n${successMessage}\n`);
        } catch (error: any) {
            console.log(`\n命令执行失败: ${error.message}\n`);
        }
    }

    sanitizeName(name: string) {
        return name.replace(/[^a-zA-Z0-9_-]/g, '');
    }

    ensureDirectoryExists(dirPath: string) {
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
            console.log(`创建目录: ${dirPath}`);
        }
    }
}

// 运行 CLI
new MigrationCLI().start();