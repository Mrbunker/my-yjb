import { useState } from 'react';
import { type FundItem, fetchFundHold } from '../api/fund';

const FundIncomeViewer: React.FC = () => {
  const [authorization, setAuthorization] = useState(
    localStorage.getItem('authorization') || '',
  );
  const [accountId, setAccountId] = useState(
    localStorage.getItem('accountId') || '',
  );
  const [fundData, setFundData] = useState<FundItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchData = async () => {
    if (!authorization || !accountId) {
      setError('请输入Authorization和账户ID');
      return;
    }

    localStorage.setItem('authorization', authorization);
    localStorage.setItem('accountId', accountId);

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
    localStorage.removeItem('accountId');
    setAuthorization('');
    setAccountId('');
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
    return value >= 0 ? 'text-red-500' : 'text-green-500';
  };

  const getPercentageColor = (value: string) => {
    const num = parseFloat(value);
    return num >= 0 ? 'text-red-500' : 'text-green-500';
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          基金收益查看器
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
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

          <div>
            <label
              htmlFor="accountId"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              账户ID
            </label>
            <input
              type="text"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              placeholder="请输入账户ID"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleFetchData}
          disabled={loading || !authorization || !accountId}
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
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">基金持仓信息</h2>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    基金名称
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    持仓收益
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    今日涨跌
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
                      className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${getIncomeColor(
                        fund.hold_earn,
                      )}`}
                    >
                      {formatCurrency(fund.hold_earn)}
                    </td>
                    <td
                      className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${getPercentageColor(
                        fund.nv_info?.zsgzzl || '0',
                      )}`}
                    >
                      {parseFloat(fund.nv_info?.zsgzzl || '0').toFixed(2)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(fund.money)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatNumber(
                        parseFloat(
                          fund.nv_info?.zsgz || fund.last_net.toString(),
                        ),
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">总持仓收益：</span>
                <span
                  className={`font-bold ${getIncomeColor(fundData.reduce((sum, fund) => sum + fund.hold_earn, 0))}`}
                >
                  {formatCurrency(
                    fundData.reduce((sum, fund) => sum + fund.hold_earn, 0),
                  )}
                </span>
              </div>
              <div>
                <span className="text-gray-600">总持仓金额：</span>
                <span className="font-bold">
                  {formatCurrency(
                    fundData.reduce((sum, fund) => sum + fund.money, 0),
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FundIncomeViewer;
