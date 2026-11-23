import { getAuthStatus } from '@/lib/auth/auth';
import { AUTH_QUERY_KEY } from '@/lib/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { useExpenses } from '../hooks/useExpenses';
import {
  calculateNetBalance,
  categorizedExpenses,
  formatIDR,
  formatMonth,
} from '../utils';
import { AlertCenter } from '@/app/components/AlertCenter';
import { useIncome } from '@/lib/hooks/useIncome';

export function ExpenseList() {
  const { data, isLoading, isError, error } = useExpenses();
  const { data: dataIncome } = useIncome();
  const authQuery = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: getAuthStatus,
  });
  const authStatus = authQuery.data?.authenticated;
  const monthlyIncome = dataIncome?.income ?? '';

  if (!authStatus) return <AlertCenter text="unauthorized!" />;
  if (isLoading) return <AlertCenter text="loading..." />;
  if (isError && !data) return <p>{error.message}</p>;
  if (!data || !dataIncome) {
    return <p>No data available</p>;
  }

  // TIMING
  const now = new Date();
  const currentDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const currentMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1,
  ).padStart(2, '0')}`;

  const currentDateExpensesData = data.filter((v) => v.Date == currentDate);
  const currentMonthExpensesData = data.filter((v) =>
    v.Date.startsWith(currentMonth),
  );

  const totalExpenses =
    data.reduce((total, expense) => total + expense.IDR, 0) ?? 0;
  const totalExpensesThisMonth =
    currentMonthExpensesData.reduce(
      (total, expense) => total + expense.IDR,
      0,
    ) ?? 0;
  const totalExpensesToday =
    currentDateExpensesData.reduce(
      (total, expense) => total + expense.IDR,
      0,
    ) ?? 0;
  const categorizedData = categorizedExpenses(data);

  const MONTH = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  return (
    <div className="flex flex-col justify-center w-full gap-3 h-full">
      <div className="shrink p-2 px-3 rounded-md shadow-md w-full flex flex-row justify-between bg-gray-100 border">
        <div className="w-full flex justify-center items-center">
          <p className="text-sm md:text-base">
            Today,{' '}
            {new Intl.DateTimeFormat('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              timeZone: 'Asia/Jakarta',
            }).format(new Date())}
          </p>
        </div>
        <table className="text-right border-collapse tabular-nums w-fit text-sm">
          <thead>
            <tr>
              <td colSpan={2} className="text-center"></td>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="pr-3 text-sm uppercase">All time</td>
              <td className="flex flex-row justify-between text-right">
                <span>Rp</span>
                <span>{totalExpenses.toLocaleString('id-ID')}</span>
              </td>
            </tr>

            <tr>
              <td className="pr-3 text-sm uppercase">
                {MONTH[new Date().getMonth()]}
              </td>
              <td className="flex flex-row justify-between text-right">
                <span>Rp</span>
                <span>{totalExpensesThisMonth.toLocaleString('id-ID')}</span>
              </td>
            </tr>

            <tr>
              <td className="pr-3 text-sm uppercase ">
                {new Date().toLocaleDateString('id-ID', {
                  weekday: 'long',
                })}
              </td>
              <td className="flex flex-row justify-between ">
                <span>Rp</span>
                <span>{totalExpensesToday.toLocaleString('id-ID')}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex-1 flex flex-col border rounded-md min-h-0 shadow-md">
        <div className="bg-gray-200 rounded-se-md rounded-ss-md p-2 border-b shadow-md">
          <p>Latest expenses</p>
        </div>
        <div className="h-full overflow-y-auto">
          {Object.entries(categorizedData).map(([month, expenses]) => {
            const totalExpenses = expenses.reduce(
              (total, expense) => total + expense.IDR,
              0,
            );
            const { value, status } = calculateNetBalance(
              totalExpenses,
              Number(monthlyIncome),
            );

            return (
              <div key={month} className="w-full">
                <div className="sticky top-0 z-10 flex flex-row justify-between bg-gray-300 px-1 shadow-sm">
                  <h2 className="font-semibold text-sm md:text-base uppercase flex flex-row items-center gap-1">
                    {formatMonth(month)}
                    <span
                      className={`md:text-sm text-xs normal-case ${status === 'surplus' ? 'text-green-800' : status === 'balanced' ? 'text-foreground' : 'text-red-600'}`}
                    >
                      [{formatIDR(value)}]
                    </span>
                  </h2>
                  <p className="text-sm md:text-base">
                    {formatIDR(totalExpenses)}
                  </p>
                </div>
                <ul className="flex flex-col rounded-b-md">
                  {expenses?.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-md w-full bg-gray-100 p-1 px-2 cursor-pointer hover:bg-amber-50 flex justify-between"
                    >
                      <span className="flex-1 truncate text-sm md:text-base">
                        {item.Product}
                      </span>
                      <div className="flex flex-row justify-between gap-1 flex-1 text-sm md:text-base">
                        <span className="text-xs md:text-sm">{item.Date}</span>
                        <span className="text-sm md:text-base">
                          {new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            minimumFractionDigits: 0,
                          }).format(item.IDR)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
