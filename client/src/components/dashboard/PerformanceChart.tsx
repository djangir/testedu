import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

interface PerformanceChartProps {
  data: {
    excellent: number;
    good: number;
    average: number;
    needsHelp: number;
  };
}

const PerformanceChart = ({ data }: PerformanceChartProps) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  
  useEffect(() => {
    if (chartRef.current) {
      const ctx = chartRef.current.getContext('2d');
      
      if (ctx) {
        // Destroy previous chart instance if it exists
        if (chartInstance.current) {
          chartInstance.current.destroy();
        }
        
        // Create new chart
        chartInstance.current = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['Excellent', 'Good', 'Average', 'Needs Help'],
            datasets: [{
              data: [data.excellent, data.good, data.average, data.needsHelp],
              backgroundColor: [
                '#4CAF50', // Secondary
                '#1565C0', // Primary
                '#FF7043', // Accent
                '#9E9E9E'  // Neutral
              ],
              borderWidth: 0
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  padding: 20
                }
              }
            },
            cutout: '70%'
          }
        });
      }
    }
    
    // Cleanup
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data]);
  
  return (
    <div className="bg-white rounded-lg shadow-card p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-roboto font-bold text-neutral-900">Performance Distribution</h3>
        <button className="text-primary-500 hover:text-primary-700">
          <i className="fas fa-ellipsis-v"></i>
        </button>
      </div>
      <div className="chart-container">
        <canvas ref={chartRef}></canvas>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="text-center p-2 bg-neutral-50 rounded">
          <p className="text-neutral-600 text-sm">Excellent</p>
          <p className="text-neutral-900 font-bold">{data.excellent}%</p>
        </div>
        <div className="text-center p-2 bg-neutral-50 rounded">
          <p className="text-neutral-600 text-sm">Good</p>
          <p className="text-neutral-900 font-bold">{data.good}%</p>
        </div>
        <div className="text-center p-2 bg-neutral-50 rounded">
          <p className="text-neutral-600 text-sm">Average</p>
          <p className="text-neutral-900 font-bold">{data.average}%</p>
        </div>
        <div className="text-center p-2 bg-neutral-50 rounded">
          <p className="text-neutral-600 text-sm">Needs Help</p>
          <p className="text-neutral-900 font-bold">{data.needsHelp}%</p>
        </div>
      </div>
    </div>
  );
};

export default PerformanceChart;
