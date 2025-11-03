import React, { useEffect, useRef } from 'react';
import { MONTHS } from '../constants';

// Make sure Chart.js is available on the window object
declare global {
    interface Window {
        Chart: any;
    }
}

interface MonthlyAverageChartProps {
  data: { [key: string]: number };
}

const MonthlyAverageChart: React.FC<MonthlyAverageChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);

  useEffect(() => {
    if (chartRef.current && data) {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = chartRef.current.getContext('2d');
      if (!ctx || !window.Chart) return;
      
      const chartData = MONTHS.map(month => data[month]);
      const backgroundColors = chartData.map(val => val >= 0 ? 'rgba(74, 222, 128, 0.6)' : 'rgba(248, 113, 113, 0.6)');
      const borderColors = chartData.map(val => val >= 0 ? 'rgb(74, 222, 128)' : 'rgb(248, 113, 113)');

      chartInstance.current = new window.Chart(ctx, {
        type: 'bar',
        data: {
          labels: MONTHS.map(m => m.charAt(0).toUpperCase() + m.slice(1, 3)),
          datasets: [{
            label: 'Moyenne Mensuelle (%)',
            data: chartData,
            backgroundColor: backgroundColors,
            borderColor: borderColors,
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
                callbacks: {
                    label: function(context: any) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += context.parsed.y.toFixed(2) + '%';
                        }
                        return label;
                    }
                }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                color: '#9ca3af',
                callback: function(value: any) {
                    return value + '%';
                }
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            },
            x: {
              ticks: {
                color: '#9ca3af'
              },
              grid: {
                display: false
              }
            }
          }
        }
      });
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data]);

  return <div style={{ height: '300px' }}><canvas ref={chartRef}></canvas></div>;
};

export default MonthlyAverageChart;