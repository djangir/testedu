import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Chart from 'chart.js/auto';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';

const Analytics = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('yearly');
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [selectedMetric, setSelectedMetric] = useState('performance');

  // Dashboard analytics data
  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/analytics/dashboard'],
  });

  // Chart references
  const attendanceChartRef = useRef<HTMLCanvasElement>(null);
  const performanceChartRef = useRef<HTMLCanvasElement>(null);
  const enrollmentChartRef = useRef<HTMLCanvasElement>(null);
  const gradeDistributionChartRef = useRef<HTMLCanvasElement>(null);

  // Render attendance trend chart
  useEffect(() => {
    if (attendanceChartRef.current) {
      const ctx = attendanceChartRef.current.getContext('2d');
      
      if (ctx) {
        const attendanceChart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
              label: 'Attendance Rate (%)',
              data: [89, 87, 90, 88, 92, 86, 85, 83, 87, 89, 90, 88],
              borderColor: '#4CAF50',
              backgroundColor: 'rgba(76, 175, 80, 0.1)',
              tension: 0.3,
              fill: true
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
                min: 80,
                max: 100,
                ticks: {
                  stepSize: 5
                }
              }
            }
          }
        });

        return () => {
          attendanceChart.destroy();
        };
      }
    }
  }, []);

  // Render performance comparison chart
  useEffect(() => {
    if (performanceChartRef.current) {
      const ctx = performanceChartRef.current.getContext('2d');
      
      if (ctx) {
        const performanceChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'],
            datasets: [{
              label: 'Average Score',
              data: [83, 79, 82, 78, 76, 75, 80],
              backgroundColor: '#1565C0',
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'top',
              },
            },
            scales: {
              y: {
                beginAtZero: false,
                min: 70,
                max: 100,
                ticks: {
                  stepSize: 5
                }
              }
            }
          }
        });

        return () => {
          performanceChart.destroy();
        };
      }
    }
  }, []);

  // Render enrollment trend chart
  useEffect(() => {
    if (enrollmentChartRef.current && data?.enrollmentTrends) {
      const ctx = enrollmentChartRef.current.getContext('2d');
      
      if (ctx) {
        const enrollmentChart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
              label: 'Current Year',
              data: data.enrollmentTrends.currentYear,
              borderColor: '#1565C0',
              backgroundColor: 'rgba(21, 101, 192, 0.1)',
              tension: 0.3,
              fill: true
            }, {
              label: 'Previous Year',
              data: data.enrollmentTrends.previousYear,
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

        return () => {
          enrollmentChart.destroy();
        };
      }
    }
  }, [data]);

  // Render grade distribution chart
  useEffect(() => {
    if (gradeDistributionChartRef.current && data?.performance) {
      const ctx = gradeDistributionChartRef.current.getContext('2d');
      
      if (ctx) {
        const gradeDistributionChart = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['Excellent', 'Good', 'Average', 'Needs Help'],
            datasets: [{
              data: [
                data.performance.excellent, 
                data.performance.good, 
                data.performance.average, 
                data.performance.needsHelp
              ],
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

        return () => {
          gradeDistributionChart.destroy();
        };
      }
    }
  }, [data]);

  // Loading state
  if (isLoading) {
    return <div className="p-8 text-center">Loading analytics data...</div>;
  }

  // Error state
  if (error) {
    return <div className="p-8 text-center text-red-500">Error loading analytics data</div>;
  }

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-roboto font-bold text-neutral-900">Analytics</h1>
          <p className="text-neutral-600">View performance metrics and trends</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <button className="px-4 py-2 bg-white border border-neutral-300 rounded-md text-neutral-700 hover:bg-neutral-50">
            <i className="fas fa-download mr-2"></i>
            <span>Export Report</span>
          </button>
          <button className="px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600">
            <i className="fas fa-print mr-2"></i>
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-4">
        <Select
          value={selectedTimeframe}
          onValueChange={setSelectedTimeframe}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select timeframe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="yearly">Yearly</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={selectedGrade}
          onValueChange={setSelectedGrade}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select grade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Grades</SelectItem>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((grade) => (
              <SelectItem key={grade} value={String(grade)}>
                Grade {grade}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedMetric}
          onValueChange={setSelectedMetric}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select metric" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="performance">Performance</SelectItem>
            <SelectItem value="attendance">Attendance</SelectItem>
            <SelectItem value="enrollment">Enrollment</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="academic">Academic</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="enrollment">Enrollment</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Stats Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-neutral-600 text-sm font-semibold">Total Students</p>
                    <p className="text-neutral-900 text-2xl font-roboto font-bold mt-2">{data?.counts?.students || "N/A"}</p>
                    <p className="text-secondary-500 text-sm font-medium mt-1">
                      <i className="fas fa-arrow-up mr-1"></i>
                      <span>4.5% from last month</span>
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-primary-50 rounded-full flex items-center justify-center">
                    <i className="fas fa-user-graduate text-xl text-primary-500"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-neutral-600 text-sm font-semibold">Average Attendance</p>
                    <p className="text-neutral-900 text-2xl font-roboto font-bold mt-2">{data?.attendance?.averagePercentage || "N/A"}%</p>
                    <p className={`text-sm font-medium mt-1 ${(data?.attendance?.trend || 0) >= 0 ? 'text-secondary-500' : 'text-accent-500'}`}>
                      <i className={`fas fa-arrow-${(data?.attendance?.trend || 0) >= 0 ? 'up' : 'down'} mr-1`}></i>
                      <span>{Math.abs(data?.attendance?.trend || 0)}% from last week</span>
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-accent-50 rounded-full flex items-center justify-center">
                    <i className="fas fa-clipboard-check text-xl text-accent-500"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-neutral-600 text-sm font-semibold">Average Performance</p>
                    <p className="text-neutral-900 text-2xl font-roboto font-bold mt-2">76.3%</p>
                    <p className="text-secondary-500 text-sm font-medium mt-1">
                      <i className="fas fa-arrow-up mr-1"></i>
                      <span>3.7% from last term</span>
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-neutral-200 rounded-full flex items-center justify-center">
                    <i className="fas fa-chart-line text-xl text-neutral-700"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-neutral-600 text-sm font-semibold">Total Courses</p>
                    <p className="text-neutral-900 text-2xl font-roboto font-bold mt-2">{data?.counts?.courses || "N/A"}</p>
                    <p className="text-secondary-500 text-sm font-medium mt-1">
                      <i className="fas fa-arrow-up mr-1"></i>
                      <span>2.1% from last month</span>
                    </p>
                  </div>
                  <div className="h-12 w-12 bg-secondary-50 rounded-full flex items-center justify-center">
                    <i className="fas fa-book text-xl text-secondary-500"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <canvas ref={gradeDistributionChartRef}></canvas>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Enrollment Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <canvas ref={enrollmentChartRef}></canvas>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Academic Tab */}
        <TabsContent value="academic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Academic Performance by Grade</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <canvas ref={performanceChartRef}></canvas>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Subjects</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { subject: 'Mathematics', score: 87 },
                    { subject: 'Science', score: 85 },
                    { subject: 'English', score: 83 },
                    { subject: 'Computer Science', score: 82 },
                    { subject: 'History', score: 79 }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="font-medium">{item.subject}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-primary-500 h-2.5 rounded-full" 
                            style={{ width: `${item.score}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">{item.score}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Most Improved Students</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: 'Emma Rodriguez', improvement: 18 },
                    { name: 'Daniel Kim', improvement: 15 },
                    { name: 'Sofia Patel', improvement: 14 },
                    { name: 'Michael Brown', improvement: 12 },
                    { name: 'Alexander Lee', improvement: 10 }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="font-medium">{item.name}</span>
                      <span className="text-secondary-500">+{item.improvement}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Assessment Completion</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { type: 'Quizzes', completion: 92 },
                    { type: 'Assignments', completion: 87 },
                    { type: 'Mid-term Exams', completion: 98 },
                    { type: 'Projects', completion: 78 },
                    { type: 'Final Exams', completion: 100 }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="font-medium">{item.type}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                          <div 
                            className={`${
                              item.completion >= 90 ? 'bg-secondary-500' : 
                              item.completion >= 75 ? 'bg-primary-500' : 'bg-accent-500'
                            } h-2.5 rounded-full`}
                            style={{ width: `${item.completion}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">{item.completion}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <canvas ref={attendanceChartRef}></canvas>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Attendance by Grade Level</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { grade: 'Grade 6', attendance: 93 },
                    { grade: 'Grade 7', attendance: 90 },
                    { grade: 'Grade 8', attendance: 88 },
                    { grade: 'Grade 9', attendance: 85 },
                    { grade: 'Grade 10', attendance: 82 },
                    { grade: 'Grade 11', attendance: 80 },
                    { grade: 'Grade 12', attendance: 78 }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="font-medium">{item.grade}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                          <div 
                            className={`${
                              item.attendance >= 90 ? 'bg-secondary-500' : 
                              item.attendance >= 80 ? 'bg-primary-500' : 'bg-accent-500'
                            } h-2.5 rounded-full`}
                            style={{ width: `${item.attendance}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">{item.attendance}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Absence Reasons</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <div className="space-y-4">
                    {[
                      { reason: 'Illness', percentage: 42 },
                      { reason: 'Family Emergency', percentage: 18 },
                      { reason: 'Transportation Issues', percentage: 15 },
                      { reason: 'Medical Appointments', percentage: 12 },
                      { reason: 'School Events', percentage: 8 },
                      { reason: 'Other', percentage: 5 }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="font-medium">{item.reason}</span>
                        <div className="flex items-center">
                          <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                            <div 
                              className="bg-accent-500 h-2.5 rounded-full"
                              style={{ width: `${item.percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm">{item.percentage}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Enrollment Tab */}
        <TabsContent value="enrollment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Enrollment Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <canvas ref={enrollmentChartRef}></canvas>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Enrollment by Grade</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { grade: 'Grade 6', count: 245 },
                    { grade: 'Grade 7', count: 263 },
                    { grade: 'Grade 8', count: 247 },
                    { grade: 'Grade 9', count: 236 },
                    { grade: 'Grade 10', count: 228 },
                    { grade: 'Grade 11', count: 214 },
                    { grade: 'Grade 12', count: 201 }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="font-medium">{item.grade}</span>
                      <span className="text-neutral-900">{item.count} students</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between">
                    <span className="font-bold">Total</span>
                    <span className="font-bold">1,634 students</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>New Enrollments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <p className="text-4xl font-bold text-primary-500">127</p>
                  <p className="text-neutral-600 mt-2">New students this semester</p>
                  <div className="mt-4 text-secondary-500">
                    <i className="fas fa-arrow-up mr-1"></i>
                    <span>12.4% from last semester</span>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Grade 6-8</span>
                    <span className="font-medium">54 students</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Grade 9-10</span>
                    <span className="font-medium">41 students</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">Grade 11-12</span>
                    <span className="font-medium">32 students</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Retention Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <p className="text-4xl font-bold text-secondary-500">94.2%</p>
                  <p className="text-neutral-600 mt-2">Overall retention rate</p>
                  <div className="mt-4 text-secondary-500">
                    <i className="fas fa-arrow-up mr-1"></i>
                    <span>1.8% from last year</span>
                  </div>
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-neutral-600">Grade 6-8</span>
                      <span className="text-sm font-medium">96.5%</span>
                    </div>
                    <div className="w-full bg-neutral-200 rounded-full h-2">
                      <div className="bg-secondary-500 h-2 rounded-full" style={{ width: '96.5%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-neutral-600">Grade 9-10</span>
                      <span className="text-sm font-medium">94.2%</span>
                    </div>
                    <div className="w-full bg-neutral-200 rounded-full h-2">
                      <div className="bg-secondary-500 h-2 rounded-full" style={{ width: '94.2%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-neutral-600">Grade 11-12</span>
                      <span className="text-sm font-medium">92.1%</span>
                    </div>
                    <div className="w-full bg-neutral-200 rounded-full h-2">
                      <div className="bg-secondary-500 h-2 rounded-full" style={{ width: '92.1%' }}></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default Analytics;
