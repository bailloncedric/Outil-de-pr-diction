import React, { useEffect, useRef } from 'react';
import { PredictionResult, YearData } from '../types';

declare global {
    interface Window {
        Chart: any;
    }
}

interface PredictionAnalysisChartProps {
  result: PredictionResult;
  data: YearData[];
}

const PredictionAnalysisChart: React.FC<PredictionAnalysisChartProps> = ({ result, data }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);

  useEffect(() => {
    if (chartRef.current && result && data) {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = chartRef.current.getContext('2d');
      if (!ctx || !window.Chart) return;
      
      const historicalDataForMonth = data
        .map(d => ({ year: d.year, value: d.months[result.month] }))
        .filter(d => d.value !== null)
        .sort((a, b) => a.year - b.year);
        
      const labels = historicalDataForMonth.map(d => d.year);
      labels.push(result.year);

      const historicalValues = historicalDataForMonth.map(d => d.value);

      const predictionRangeData = new Array(historicalValues.length).fill(null);
      predictionRangeData.push(result.range);

      const centralPredictionData = new Array(historicalValues.length).fill(null);
      centralPredictionData.push(result.central);

      chartInstance.current = new window.Chart(ctx, {
        data: {
          labels: labels,
          datasets: [
            {
              type: 'bar',
              label: `Historique (${result.month})`,
              data: historicalValues,
              backgroundColor: 'rgba(107, 114, 128, 0.5)',
              borderColor: 'rgb(107, 114, 128)',
              borderWidth: 1,
            },
            {
                type: 'bar',
                label: 'Fourchette de Prédiction',
                data: predictionRangeData,
                backgroundColor: 'rgba(34, 211, 238, 0.2)',
                borderColor: 'rgb(34, 211, 238)',
                borderWidth: 1,
                borderSkipped: false,
            },
            {
                type: 'line',
                label: 'Prédiction Centrale',
                data: centralPredictionData,
                borderColor: 'rgb(255, 255, 255)',
                backgroundColor: 'rgb(255, 255, 255)',
                pointRadius: 5,
                pointHoverRadius: 7,
                showLine: false,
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
                callbacks: {
                    label: function(context: any) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += context.parsed.y.toFixed(2) + '%';
                        }
                        if (Array.isArray(context.raw)) {
                             label += `${context.raw[0].toFixed(2)}% à ${context.raw[1].toFixed(2)}%`;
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
  }, [result, data]);

  return <div style={{ height: '350px' }}><canvas ref={chartRef}></canvas></div>;
};

export default PredictionAnalysisChart;
