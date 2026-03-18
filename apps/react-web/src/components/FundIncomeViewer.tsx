import type { FundItem } from '@my-yjb/shared';
import { useState } from 'react';
import { fetchFundHold } from '../api/fund';

const FundIncomeViewer: React.FC = () => {
  const [authorization, setAuthorization] = useState(
    localStorage.getItem('authorization') || '',
  );
  const [fundData, setFundData] = useState<FundItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [colorMode, setColorMode] = useState<'redUp' | 'greenUp'>(
    (localStorage.getItem('colorMode') as 'redUp' | 'greenUp') || 'redUp',
  );

  const handleFetchData = async () => {
    if (!authorization) {
      setError('请输入Authorization');
      return;
    }

    localStorage.setItem('authorization', authorization);

    setLoading(true);
    setError(null);

    try {
      const response = await fetchFundHold();

      if (response.code === 200 && response.data) {
        setFundData(response.data);
      } else {
        setError(response.message || '获取数据失败');
        setFundData([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : '获取数据失败，请检查网络连接和参数',
      );
      setFundData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearCredentials = () => {
    localStorage.removeItem('authorization');
    setAuthorization('');
    setFundData([]);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getIncomeColor = (value: number) => {
    if (colorMode === 'redUp') {
      return value >= 0 ? 'text-red-500' : 'text-green-500';
    } else {
      return value >= 0 ? 'text-green-500' : 'text-red-500';
    }
  };

  const getPercentageColor = (value: string) => {
    const num = parseFloat(value);
    if (colorMode === 'redUp') {
      return num >= 0 ? 'text-red-500' : 'text-green-500';
    } else {
      return num >= 0 ? 'text-green-500' : 'text-red-500';
    }
  };

  const toggleVisibility = () => {
    setVisible(!visible);
  };

  const toggleColorMode = () => {
    const newMode = colorMode === 'redUp' ? 'greenUp' : 'redUp';
    setColorMode(newMode);
    localStorage.setItem('colorMode', newMode);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          基金收益查看器
        </h1>

        <div className="mb-6">
          <label
            htmlFor="authorization"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Authorization
          </label>
          <input
            type="text"
            value={authorization}
            onChange={(e) => setAuthorization(e.target.value)}
            placeholder="请输入Authorization"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          type="button"
          onClick={handleFetchData}
          disabled={loading || !authorization}
          className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? '加载中...' : '获取基金数据'}
        </button>

        {error && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleClearCredentials}
          className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
        >
          清除保存的登录信息
        </button>
      </div>

      {fundData.length > 0 && (
        <div className="bg-white rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">基金持仓信息</h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={toggleColorMode}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded text-gray-600 transition-colors"
              >
                {colorMode === 'redUp' ? '红涨绿跌' : '绿涨红跌'}
              </button>
              <button
                type="button"
                onClick={toggleVisibility}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded text-gray-600 transition-colors"
              >
                {visible ? '隐藏金额' : '显示金额'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    基金名称
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    关联板块
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    持仓收益
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    持仓金额
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    当前净值
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {fundData.map((fund) => (
                  <tr key={fund.code} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {fund.short_name}
                        </div>
                        <div className="text-sm text-gray-500">{fund.code}</div>
                      </div>
                    </td>
                    <td
                      className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${getPercentageColor(
                        fund.nv_info?.vgszzl || '0',
                      )}`}
                    >
                      {parseFloat(fund.nv_info?.vgszzl || '0').toFixed(2)}%
                    </td>
                    <td
                      className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                        visible
                          ? getIncomeColor(fund.hold_earn)
                          : 'text-gray-900'
                      }`}
                    >
                      {visible ? formatCurrency(fund.hold_earn) : '****'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {visible ? formatCurrency(fund.money) : '****'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatNumber(
                        parseFloat(
                          fund.nv_info?.zsgz || fund.nv_info?.dwjz || '0',
                        ),
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FundIncomeViewer;
