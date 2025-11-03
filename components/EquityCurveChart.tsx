import React, { useEffect, useRef } from 'react';
import { EquityDataPoint } from '../types';

declare global {
    interface Window {
        Chart: any;
    }
}

interface EquityCurveChartProps {
  data: EquityDataPoint[];
}

const EquityCurveChart: React.FC<EquityCurveChartProps> = ({ data }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);

  useEffect(() => {
    if (chartRef.current && data) {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = chartRef.current.getContext('2d');
      if (!ctx || !window.Chart) return;
      
      const labels = data.map(d => d.period);
      const modelData = data.map(d => d.modelReturn);
      const buyAndHoldData = data.map(d => d.buyAndHoldReturn);

      chartInstance.current = new window.Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Stratégie du Modèle',
              data: modelData,
              borderColor: 'rgb(34, 211, 238)',
              backgroundColor: 'rgba(34, 211, 238, 0.1)',
              tension: 0.1,
              fill: true,
              pointRadius: 0,
              pointHitRadius: 10,
            },
            {
              label: 'Buy & Hold',
              data: buyAndHoldData,
              borderColor: 'rgb(107, 114, 128)',
              backgroundColor: 'rgba(107, 114, 128, 0.1)',
              tension: 0.1,
              fill: true,
              pointRadius: 0,
              pointHitRadius: 10,
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: {
                color: '#9ca3af'
              }
            },
            tooltip: {
                mode: 'index',
                intersect: false,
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
                color: '#9ca3af',
                autoSkip: true,
                maxTicksLimit: 15,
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

  return <div style={{ height: '400px' }}><canvas ref={chartRef}></canvas></div>;
};

export default EquityCurveChart;
