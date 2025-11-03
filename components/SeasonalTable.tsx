import React, { useMemo } from 'react';
import { YearData, MonthlyData } from '../types';
import { MONTHS } from '../constants';
import EditableCell from './EditableCell';

interface SeasonalTableProps {
  data: YearData[];
  monthlyAverages: { [key: string]: number };
  onDataUpdate: (year: number, month: string, value: number | null) => void;
  yearRange: [number, number];
  onAddYear: () => void;
}

const SeasonalTable: React.FC<SeasonalTableProps> = ({ data, monthlyAverages, onDataUpdate, yearRange, onAddYear }) => {

  const yearsToRender = useMemo(() => {
    const years = [];
    for (let y = yearRange[1]; y >= yearRange[0]; y--) {
      years.push(y);
    }
    return years;
  }, [yearRange]);

  const dataMap = useMemo(() => {
    return data.reduce((acc, yearData) => {
      acc[yearData.year] = yearData.months;
      return acc;
    }, {} as { [key: number]: MonthlyData });
  }, [data]);

  const calculateYearlyTotal = (months: { [key: string]: number | null }) => {
    return Object.values(months).reduce((acc, val) => acc + (val || 0), 0);
  };

  const totalAverage = Object.values(monthlyAverages).reduce((a, b) => a + b, 0);

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button
          onClick={onAddYear}
          className="flex items-center space-x-2 px-4 py-2 bg-neutral-800 border border-neutral-700 text-sm font-semibold text-white rounded-lg hover:bg-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-[#161B22]"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Ajouter une année</span>
        </button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-neutral-800">
        <table className="w-full text-sm text-center text-gray-300">
          <thead className="text-xs text-gray-400 uppercase bg-[#161B22]">
            <tr>
              <th className="px-4 py-3 whitespace-nowrap sticky left-0 bg-[#161B22] z-20">Année</th>
              {MONTHS.map(month => (
                <th key={month} className="px-4 py-3 capitalize whitespace-nowrap">{month}</th>
              ))}
              <th className="px-4 py-3 whitespace-nowrap sticky right-0 bg-[#161B22] z-20">Total Annuel</th>
            </tr>
          </thead>
          <tbody className="bg-[#0D1117]">
            {yearsToRender.map(year => {
              const months = dataMap[year] || {};
              const yearlyTotal = calculateYearlyTotal(months);
              return (
                <tr key={year} className="border-b border-neutral-800">
                  <td className="px-4 py-3 font-medium text-white whitespace-nowrap sticky left-0 bg-[#0D1117] z-10">{year}</td>
                  {MONTHS.map(month => (
                    <td key={month} className="p-0">
                      <EditableCell
                        value={months[month] ?? null}
                        onSave={(newValue) => onDataUpdate(year, month, newValue)}
                      />
                    </td>
                  ))}
                  <td className={`px-4 py-3 font-bold sticky right-0 z-10 ${yearlyTotal >= 0 ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
                    {yearlyTotal.toFixed(2).replace('.', ',')}%
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-[#161B22]">
              <tr className="border-t-2 border-neutral-700 font-bold">
                  <td className="px-4 py-3 whitespace-nowrap sticky left-0 bg-[#161B22] z-20">Moyenne</td>
                  {MONTHS.map(month => {
                      const avg = monthlyAverages[month];
                      return (
                          <td key={month} className={`px-4 py-3 whitespace-nowrap ${avg >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {avg.toFixed(2).replace('.', ',')}%
                          </td>
                      )
                  })}
                  <td className={`px-4 py-3 whitespace-nowrap sticky right-0 bg-[#161B22] z-20 ${totalAverage >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {totalAverage.toFixed(2).replace('.', ',')}%
                  </td>
              </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default SeasonalTable;