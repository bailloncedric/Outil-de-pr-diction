import React, { useEffect, useRef } from 'react';
import { PredictionResult, Asset } from '../types';

declare global {
    interface Window {
        Chart: any;
    }
}

interface PricePredictionChartProps {
  result: PredictionResult;
  asset: Asset;
}

const PricePredictionChart: React.FC<PricePredictionChartProps> = ({ result, asset }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);

  useEffect(() => {
    if (chartRef.current && result && asset.currentPrice) {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = chartRef.current.getContext('2d');
      if (!ctx || !window.Chart) return;
      
      const currentPrice = asset.currentPrice;
      const lowPrice = currentPrice * (1 + result.range[0] / 100);
      const centralPrice = currentPrice * (1 + result.central / 100);
      const highPrice = currentPrice * (1 + result.range[1] / 100);

      const chartData = [lowPrice, centralPrice, highPrice];
      const labels = ['Prix Bas', 'Prix Prédit', 'Prix Haut'];

      chartInstance.current = new window.Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Prix Prédit ($)',
            data: chartData,
            backgroundColor: [
              'rgba(248, 113, 113, 0.6)',
              'rgba(34, 211, 238, 0.6)',
              'rgba(74, 222, 128, 0.6)',
            ],
            borderColor: [
              'rgb(248, 113, 113)',
              'rgb(34, 211, 238)',
              'rgb(74, 222, 128)',
            ],
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
           indexAxis: 'y',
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
                        if (context.parsed.x !== null) {
                            label += '$' + context.parsed.x.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                        }
                        return label;
                    }
                }
            }
          },
          scales: {
            x: {
              ticks: {
                color: '#9ca3af',
                callback: function(value: any) {
                    return '$' + Number(value).toLocaleString();
                }
              },
              grid: {
                color: 'rgba(255, 255, 255, 0.1)'
              }
            },
            y: {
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
  }, [result, asset]);

  return <div style={{ height: '350px' }}><canvas ref={chartRef}></canvas></div>;
};

export default PricePredictionChart;