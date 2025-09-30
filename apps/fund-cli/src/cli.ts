#!/usr/bin/env node

import { Command } from 'commander';
import { FundCli } from './fund-cli.js';

const program = new Command();

program.name('fund').description('基金收益查看 CLI 工具').version('1.0.0');

program
  .command('list')
  .description('查看基金收益列表')
  .action(async () => {
    const cli = new FundCli();
    await cli.showFundList();
  });

program
  .command('config')
  .description('配置账户信息')
  .option('-i, --id <accountId>', '设置账户 ID')
  .option('-t, --token <token>', '设置授权 token')
  .option('-s, --show', '显示当前配置')
  .option('-r, --reset', '重置所有配置')
  .action(async (options) => {
    const cli = new FundCli();
    await cli.configure(options);
  });

// 默认命令 - 直接显示基金列表（会自动引导配置）
program
  .description('查看基金收益列表（默认命令）')
  .action(async () => {
    const cli = new FundCli();
    await cli.showFundList();
  });

program.parse();
