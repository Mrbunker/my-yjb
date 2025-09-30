import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { ConfigFile } from '@my-yjb/shared';
import chalk, { type ChalkInstance } from 'chalk';
import inquirer from 'inquirer';
import ora from 'ora';
import { createCliFundClient } from './client.js';

export interface ConfigOptions {
  id?: string;
  token?: string;
  show?: boolean;
  reset?: boolean;
}
const mkConfigDir = async (dirPath: string) => {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch (error) {
    throw new Error(
      `创建目录失败: ${error instanceof Error ? error.message : '未知错误'}`,
    );
  }
};

export class FundCli {
  private configPath: string;

  constructor() {
    this.configPath = path.join(os.homedir(), '.config/fund-cli/config.json');
  }

  private async loadConfig(): Promise<ConfigFile> {
    try {
      const data = await fs.readFile(this.configPath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      // 如果文件不存在，返回空配置
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return {};
      }
      throw new Error(
        `读取配置文件失败: ${error instanceof Error ? error.message : '未知错误'}`,
      );
    }
  }

  private async saveConfig(config: ConfigFile): Promise<void> {
    const dirPath = path.dirname(this.configPath);
    await mkConfigDir(dirPath);
    try {
      await fs.writeFile(this.configPath, JSON.stringify(config, null, 2));
    } catch (error) {
      throw new Error(
        `保存配置失败: ${error instanceof Error ? error.message : '未知错误'}`,
      );
    }
  }

  private async ensureConfig(): Promise<{ accountId: string; token: string }> {
    const config = await this.loadConfig();

    if (!config.accountId || !config.token) {
      console.log(chalk.yellow('🎯 首次使用，需要配置账户信息'));
      console.log();

      const answers = (await inquirer.prompt([
        {
          type: 'input',
          name: 'accountId',
          message: '请输入账户ID:',
          validate: (input) => input.trim() !== '' || '账户ID不能为空',
        },
        {
          type: 'input',
          name: 'token',
          message: '请输入授权token:',
          validate: (input) => input.trim() !== '' || 'token不能为空',
        },
        {
          type: 'list',
          name: 'colorMode',
          message: '请选择颜色模式:',
          choices: [
            { name: '红涨绿跌（传统模式）', value: 'redUp' },
            { name: '绿涨红跌（国际模式）', value: 'greenUp' },
          ],
          default: 'greenUp',
        },
      ])) as Required<ConfigFile>;

      const newConfig = { ...config, ...answers };
      await this.saveConfig(newConfig);
      console.log(chalk.green('✅ 配置已保存！'));
      console.log();

      return {
        accountId: newConfig.accountId,
        token: newConfig.token,
      };
    }

    return {
      accountId: config.accountId,
      token: config.token,
    };
  }

  private getColorByValue(
    value: number,
    colorMode?: 'redUp' | 'greenUp',
  ): ChalkInstance {
    const mode = colorMode || 'greenUp';
    if (mode === 'redUp') {
      return value >= 0 ? chalk.red : chalk.green;
    } else {
      return value >= 0 ? chalk.green : chalk.red;
    }
  }

  async showFundList(): Promise<void> {
    try {
      const config = await this.ensureConfig();

      const spinner = ora('正在获取基金数据...').start();

      try {
        const client = createCliFundClient({
          accountId: config.accountId,
          token: config.token,
        });

        const [funds, accountData] = await Promise.all([
          client.getSimpleFundInfo(),
          client.getAccountCollect().catch(() => null),
        ]);
        spinner.stop();

        if (funds.length === 0) {
          console.log(chalk.yellow('📭 暂无基金数据'));
          console.log(chalk.blue('💡 提示：请确认账户已购买基金'));
          return;
        }

        console.log(chalk.green.bold('\n📊 基金收益列表\n'));

        // 使用账户数据中的今日总收益
        const todayTotalIncome =
          accountData?.today_income ||
          funds.reduce((sum, fund) => sum + fund.todayIncome, 0);

        const appConfig = await this.loadConfig();
        const colorMode = appConfig.colorMode || 'greenUp';

        funds.forEach((fund, index) => {
          const incomeColor = this.getColorByValue(fund.todayIncome, colorMode);
          const sign = fund.todayIncome >= 0 ? '+' : '';

          console.log(`${index + 1}. ${chalk.bold(fund.name)} (${fund.code})`);
          console.log(
            `   今日收益: ${incomeColor(sign + fund.todayIncome.toFixed(2))} 元`,
          );
          console.log();
        });

        // 今日总收益汇总
        const totalColor = this.getColorByValue(todayTotalIncome, colorMode);
        const totalSign = todayTotalIncome >= 0 ? '+' : '';

        console.log(chalk.blue.bold('─'.repeat(40)));
        console.log(
          chalk.blue.bold(
            `📈 今日总收益: ${totalColor(totalSign + todayTotalIncome.toFixed(2))} 元`,
          ),
        );

        // 显示账户总体信息（如果有）
        if (accountData && accountData.total_assets !== undefined) {
          console.log();
          console.log(chalk.blue.bold('📋 账户概览'));
          console.log(
            `总资产: ${chalk.cyan(accountData.total_assets.toFixed(2))} 元`,
          );
          console.log(
            `累计收益: ${chalk.cyan(accountData.total_earn.toFixed(2))} 元`,
          );
          console.log(`持有基金数: ${chalk.cyan(accountData.total_hold)} 只`);
        }
      } catch (error) {
        spinner.stop();

        if (error instanceof Error) {
          if (error.message.includes('401') || error.message.includes('403')) {
            console.error(
              chalk.red('❌ 认证失败，请检查账户ID和token是否正确'),
            );
            console.log(chalk.blue('💡 使用 fund config --reset 重新配置'));
          } else if (error.message.includes('timeout')) {
            console.error(chalk.red('❌ 请求超时，请检查网络连接'));
          } else {
            console.error(chalk.red('❌ 获取数据失败:'), error.message);
          }
        } else {
          console.error(chalk.red('❌ 获取数据失败: 未知错误'));
        }
      }
    } catch (error) {
      console.error(
        chalk.red('❌ 操作失败:'),
        error instanceof Error ? error.message : '未知错误',
      );
    }
  }

  async configure(options: ConfigOptions): Promise<void> {
    try {
      const currentConfig = await this.loadConfig();

      // 显示当前配置
      if (options.show) {
        console.log(chalk.blue.bold('\n📋 当前配置信息'));
        console.log(
          `账户ID: ${currentConfig.accountId ? chalk.green('已配置') : chalk.red('未配置')}`,
        );
        console.log(
          `Token: ${currentConfig.token ? chalk.green('已配置') : chalk.red('未配置')}`,
        );
        console.log(
          `颜色模式: ${currentConfig.colorMode === 'redUp' ? chalk.red('红涨绿跌') : chalk.green('绿涨红跌')}`,
        );
        console.log();
        return;
      }

      // 重置配置
      if (options.reset) {
        const { confirm } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'confirm',
            message: '确定要重置所有配置吗？',
            default: false,
          },
        ]);

        if (confirm) {
          await this.saveConfig({});
          console.log(chalk.green('✅ 配置已重置'));
        }
        return;
      }

      const newConfig = { ...currentConfig };

      // 命令行参数配置
      if (options.id || options.token) {
        if (options.id) {
          newConfig.accountId = options.id;
        }
        if (options.token) {
          newConfig.token = options.token;
        }
      } else {
        // 交互式配置
        console.log(chalk.blue.bold('\n⚙️  配置账户信息'));
        if (currentConfig.accountId || currentConfig.token) {
          console.log(chalk.gray('(留空保持当前值)'));
        }
        console.log();

        const answers = await inquirer.prompt([
          {
            type: 'input',
            name: 'accountId',
            message: '请输入账户ID:',
            default: currentConfig.accountId || undefined,
            validate: (input) => {
              if (!input.trim() && !currentConfig.accountId) {
                return '账户ID不能为空';
              }
              return true;
            },
          },
          {
            type: 'input',
            name: 'token',
            message: '请输入授权token:',
            default: currentConfig.token || undefined,
            validate: (input) => {
              if (!input.trim() && !currentConfig.token) {
                return 'token不能为空';
              }
              return true;
            },
          },
          {
            type: 'list',
            name: 'colorMode',
            message: '请选择颜色模式:',
            choices: [
              { name: '红涨绿跌（传统模式）', value: 'redUp' },
              { name: '绿涨红跌（国际模式）', value: 'greenUp' },
            ],
            default: currentConfig.colorMode || 'greenUp',
          },
        ]);

        // 合并配置，只更新非空值
        if (answers.accountId?.trim()) {
          newConfig.accountId = answers.accountId.trim();
        }
        if (answers.token?.trim()) {
          newConfig.token = answers.token.trim();
        }
        newConfig.colorMode = answers.colorMode;
      }

      await this.saveConfig(newConfig);
      console.log(chalk.green('✅ 配置已保存！'));
    } catch (error) {
      console.error(
        chalk.red('❌ 配置失败:'),
        error instanceof Error ? error.message : '未知错误',
      );
    }
  }
}
