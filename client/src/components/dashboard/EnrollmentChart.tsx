import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';

interface EnrollmentChartProps {
  data: {
    currentYear: (number | null)[];
    previousYear: number[];
  };
}

const EnrollmentChart = ({ data }: EnrollmentChartProps) => {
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
          type: 'line',
          data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
              label: 'Current Year',
              data: data.currentYear,
              borderColor: '#1565C0',
              backgroundColor: 'rgba(21, 101, 192, 0.1)',
              tension: 0.3,
              fill: true
            }, {
              label: 'Previous Year',
              data: data.previousYear,
              borderColor: '#9E9E9E',
              borderDash: [5, 5],
              backgroundColor: 'transparent',
              tension: 0.3,
              fill: false
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'top',
              },
              tooltip: {
                mode: 'index',
                intersect: false,
              }
            },
            scales: {
              y: {
                beginAtZero: false,
                min: 2300,
                ticks: {
                  stepSize: 100
                }
              }
            }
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
    <div className="lg:col-span-2 bg-white rounded-lg shadow-card p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-roboto font-bold text-neutral-900">Enrollment Trends</h3>
        <div className="flex space-x-2">
          <button className="px-3 py-1 bg-primary-500 text-white text-sm rounded">Year</button>
          <button className="px-3 py-1 bg-white text-neutral-700 text-sm border border-neutral-300 rounded">Month</button>
          <button className="px-3 py-1 bg-white text-neutral-700 text-sm border border-neutral-300 rounded">Week</button>
        </div>
      </div>
      <div className="chart-container">
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
};

export default EnrollmentChart;
