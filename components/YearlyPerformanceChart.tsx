import React, { useEffect, useRef } from 'react';

declare global {
    interface Window {
        Chart: any;
    }
}

interface YearlyPerformanceChartProps {
  data: { year: number, total: number }[];
}

const YearlyPerformanceChart: React.FC<YearlyPerformanceChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);

  useEffect(() => {
    if (chartRef.current && data) {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = chartRef.current.getContext('2d');
      if (!ctx || !window.Chart) return;
      
      const labels = data.map(d => d.year);
      const chartData = data.map(d => d.total);

      chartInstance.current = new window.Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Performance Annuelle (%)',
            data: chartData,
            fill: false,
            borderColor: 'rgb(34, 211, 238)',
            backgroundColor: 'rgba(34, 211, 238, 0.5)',
            tension: 0.1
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

export default YearlyPerformanceChart;