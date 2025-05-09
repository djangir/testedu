import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';

const Finance = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPaymentType, setSelectedPaymentType] = useState('all');
  const { toast } = useToast();

  // Form schema for creating an invoice
  const formSchema = z.object({
    studentId: z.string().min(1, 'Student is required'),
    feeType: z.string().min(1, 'Fee type is required'),
    amount: z.string().min(1, 'Amount is required'),
    dueDate: z.string().min(1, 'Due date is required'),
    description: z.string().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      studentId: '',
      feeType: '',
      amount: '',
      dueDate: '',
      description: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // In a real app, this would create an invoice in the database
    toast({
      title: 'Invoice Created',
      description: `Invoice for ${values.feeType} has been created successfully.`,
    });
    form.reset();
  };

  // Mock payment data
  const paymentData = [
    { id: 1, student: 'Michael Brown', invoiceNo: 'INV-2023-001', type: 'Tuition Fee', amount: 1200, status: 'paid', date: '2023-11-05' },
    { id: 2, student: 'Emma Rodriguez', invoiceNo: 'INV-2023-002', type: 'Library Fee', amount: 150, status: 'paid', date: '2023-11-08' },
    { id: 3, student: 'Daniel Kim', invoiceNo: 'INV-2023-003', type: 'Tuition Fee', amount: 1200, status: 'pending', date: '2023-11-15' },
    { id: 4, student: 'Sofia Patel', invoiceNo: 'INV-2023-004', type: 'Lab Fee', amount: 250, status: 'paid', date: '2023-11-10' },
    { id: 5, student: 'Alexander Lee', invoiceNo: 'INV-2023-005', type: 'Tuition Fee', amount: 1200, status: 'overdue', date: '2023-10-30' },
    { id: 6, student: 'Isabella Martinez', invoiceNo: 'INV-2023-006', type: 'Activity Fee', amount: 300, status: 'paid', date: '2023-11-03' },
    { id: 7, student: 'Ethan Johnson', invoiceNo: 'INV-2023-007', type: 'Tuition Fee', amount: 1200, status: 'pending', date: '2023-11-20' },
  ];

  // Filter payments based on search query and type
  const filteredPayments = paymentData.filter(
    (payment) => {
      const matchesSearch = searchQuery === '' || 
        payment.student.toLowerCase().includes(searchQuery.toLowerCase()) || 
        payment.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = selectedPaymentType === 'all' || 
        payment.type.toLowerCase() === selectedPaymentType.toLowerCase();
      
      return matchesSearch && matchesType;
    }
  );

  // Mock expense data
  const expenseData = [
    { id: 1, category: 'Supplies', description: 'Office supplies for administration', amount: 450, date: '2023-11-02', approvedBy: 'Sarah Johnson' },
    { id: 2, category: 'Utilities', description: 'Electricity bill', amount: 1200, date: '2023-11-05', approvedBy: 'Sarah Johnson' },
    { id: 3, category: 'Maintenance', description: 'Plumbing repairs', amount: 350, date: '2023-11-08', approvedBy: 'Sarah Johnson' },
    { id: 4, category: 'Technology', description: 'Computer lab equipment', amount: 2500, date: '2023-11-10', approvedBy: 'Robert Chen' },
    { id: 5, category: 'Salaries', description: 'Staff salaries - November', amount: 15000, date: '2023-11-15', approvedBy: 'Sarah Johnson' },
  ];

  // Calculate financial summary
  const totalRevenue = paymentData.reduce((sum, payment) => payment.status === 'paid' ? sum + payment.amount : sum, 0);
  const totalExpenses = expenseData.reduce((sum, expense) => sum + expense.amount, 0);
  const pendingPayments = paymentData.filter(payment => payment.status === 'pending' || payment.status === 'overdue').reduce((sum, payment) => sum + payment.amount, 0);
  const balance = totalRevenue - totalExpenses;

  // Mock student data for the form
  const studentOptions = [
    { id: '1', name: 'Michael Brown' },
    { id: '2', name: 'Emma Rodriguez' },
    { id: '3', name: 'Daniel Kim' },
    { id: '4', name: 'Sofia Patel' },
    { id: '5', name: 'Alexander Lee' },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-roboto font-bold text-neutral-900">Finance</h1>
          <p className="text-neutral-600">Manage payments, invoices, and financial reports</p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Button className="bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50">
            <i className="fas fa-download mr-2"></i>
            <span>Export</span>
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-primary-500 hover:bg-primary-600">
                <i className="fas fa-plus mr-2"></i>
                <span>Generate Invoice</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px]">
              <DialogHeader>
                <DialogTitle>Generate New Invoice</DialogTitle>
                <DialogDescription>
                  Fill in the details to create a new invoice.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="studentId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select student" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {studentOptions.map((student) => (
                              <SelectItem key={student.id} value={student.id}>
                                {student.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="feeType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fee Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select fee type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Tuition Fee">Tuition Fee</SelectItem>
                            <SelectItem value="Library Fee">Library Fee</SelectItem>
                            <SelectItem value="Lab Fee">Lab Fee</SelectItem>
                            <SelectItem value="Activity Fee">Activity Fee</SelectItem>
                            <SelectItem value="Transport Fee">Transport Fee</SelectItem>
                            <SelectItem value="Hostel Fee">Hostel Fee</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="e.g. 1200" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Due Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter additional information" 
                            className="resize-none" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <DialogFooter>
                    <Button type="submit">Generate Invoice</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-primary-100 text-primary-500 p-3 rounded-full">
                <i className="fas fa-money-bill-wave text-xl"></i>
              </div>
              <div className="ml-4">
                <p className="text-sm text-neutral-600 font-medium">Total Revenue</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-bold text-neutral-900">${totalRevenue.toLocaleString()}</p>
                  <p className="text-sm text-secondary-500 ml-2">+5.2%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-accent-100 text-accent-500 p-3 rounded-full">
                <i className="fas fa-file-invoice-dollar text-xl"></i>
              </div>
              <div className="ml-4">
                <p className="text-sm text-neutral-600 font-medium">Expenses</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-bold text-neutral-900">${totalExpenses.toLocaleString()}</p>
                  <p className="text-sm text-accent-500 ml-2">+2.4%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-neutral-100 text-neutral-500 p-3 rounded-full">
                <i className="fas fa-hourglass-half text-xl"></i>
              </div>
              <div className="ml-4">
                <p className="text-sm text-neutral-600 font-medium">Pending Payments</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-bold text-neutral-900">${pendingPayments.toLocaleString()}</p>
                  <p className="text-sm text-accent-500 ml-2">+1.8%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="bg-secondary-100 text-secondary-500 p-3 rounded-full">
                <i className="fas fa-chart-pie text-xl"></i>
              </div>
              <div className="ml-4">
                <p className="text-sm text-neutral-600 font-medium">Balance</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-bold text-neutral-900">${balance.toLocaleString()}</p>
                  <p className="text-sm text-secondary-500 ml-2">+3.5%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Finance Tabs */}
      <Tabs defaultValue="payments" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto">
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Payments Tab */}
        <TabsContent value="payments">
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <i className="fas fa-search text-neutral-400"></i>
              </span>
              <Input
                className="pl-10"
                placeholder="Search payments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select
              value={selectedPaymentType}
              onValueChange={setSelectedPaymentType}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Tuition Fee">Tuition Fee</SelectItem>
                <SelectItem value="Library Fee">Library Fee</SelectItem>
                <SelectItem value="Lab Fee">Lab Fee</SelectItem>
                <SelectItem value="Activity Fee">Activity Fee</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Payment Records</CardTitle>
              <CardDescription>
                View and manage all student payments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice No.</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">{payment.invoiceNo}</TableCell>
                      <TableCell>{payment.student}</TableCell>
                      <TableCell>{payment.type}</TableCell>
                      <TableCell>${payment.amount.toLocaleString()}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs inline-flex items-center font-medium
                          ${payment.status === 'paid' ? 'bg-secondary-100 text-secondary-800' : 
                            payment.status === 'pending' ? 'bg-primary-100 text-primary-800' : 
                            'bg-accent-100 text-accent-800'}`}>
                          <span className={`mr-1 w-2 h-2 rounded-full
                            ${payment.status === 'paid' ? 'bg-secondary-500' : 
                              payment.status === 'pending' ? 'bg-primary-500' : 
                              'bg-accent-500'}`}></span>
                          {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                        </span>
                      </TableCell>
                      <TableCell>{new Date(payment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <i className="fas fa-eye mr-1"></i> View
                          </Button>
                          <Button variant="outline" size="sm">
                            <i className="fas fa-print mr-1"></i> Print
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { method: 'Online Banking', percentage: 45 },
                    { method: 'Credit/Debit Card', percentage: 30 },
                    { method: 'Cash', percentage: 15 },
                    { method: 'Mobile Wallet', percentage: 8 },
                    { method: 'Check', percentage: 2 }
                  ].map((item) => (
                    <div key={item.method} className="flex items-center justify-between">
                      <span className="font-medium">{item.method}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-primary-500 h-2.5 rounded-full"
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">{item.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Status Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { status: 'Paid', count: paymentData.filter(p => p.status === 'paid').length, percentage: (paymentData.filter(p => p.status === 'paid').length / paymentData.length) * 100 },
                    { status: 'Pending', count: paymentData.filter(p => p.status === 'pending').length, percentage: (paymentData.filter(p => p.status === 'pending').length / paymentData.length) * 100 },
                    { status: 'Overdue', count: paymentData.filter(p => p.status === 'overdue').length, percentage: (paymentData.filter(p => p.status === 'overdue').length / paymentData.length) * 100 }
                  ].map((item) => (
                    <div key={item.status} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full mr-2 text-xs font-medium
                          ${item.status === 'Paid' ? 'bg-secondary-100 text-secondary-800' : 
                            item.status === 'Pending' ? 'bg-primary-100 text-primary-800' : 
                            'bg-accent-100 text-accent-800'}`}>
                          {item.count}
                        </span>
                        <span className="font-medium">{item.status}</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                          <div 
                            className={`${
                              item.status === 'Paid' ? 'bg-secondary-500' : 
                              item.status === 'Pending' ? 'bg-primary-500' : 
                              'bg-accent-500'
                            } h-2.5 rounded-full`}
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">{item.percentage.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Expenses Tab */}
        <TabsContent value="expenses">
          <div className="flex justify-between mb-6">
            <div className="relative flex-1 max-w-md">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <i className="fas fa-search text-neutral-400"></i>
              </span>
              <Input
                className="pl-10"
                placeholder="Search expenses..."
              />
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-primary-500 hover:bg-primary-600">
                  <i className="fas fa-plus mr-2"></i>
                  <span>Add Expense</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[525px]">
                <DialogHeader>
                  <DialogTitle>Add New Expense</DialogTitle>
                  <DialogDescription>
                    Record a new expense with necessary details.
                  </DialogDescription>
                </DialogHeader>
                <form className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Category</label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="supplies">Supplies</SelectItem>
                          <SelectItem value="utilities">Utilities</SelectItem>
                          <SelectItem value="maintenance">Maintenance</SelectItem>
                          <SelectItem value="technology">Technology</SelectItem>
                          <SelectItem value="salaries">Salaries</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Amount</label>
                      <Input type="number" placeholder="e.g. 450" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Description</label>
                    <Textarea 
                      placeholder="Enter expense description" 
                      className="resize-none" 
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date</label>
                    <Input type="date" />
                  </div>
                  
                  <DialogFooter>
                    <Button type="submit">Add Expense</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Expense Records</CardTitle>
              <CardDescription>
                Track and manage all institutional expenses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Approved By</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenseData.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs inline-flex items-center font-medium
                          ${expense.category === 'Supplies' ? 'bg-neutral-100 text-neutral-800' : 
                            expense.category === 'Utilities' ? 'bg-primary-100 text-primary-800' : 
                            expense.category === 'Maintenance' ? 'bg-accent-100 text-accent-800' :
                            expense.category === 'Technology' ? 'bg-secondary-100 text-secondary-800' :
                            'bg-purple-100 text-purple-800'}`}>
                          {expense.category}
                        </span>
                      </TableCell>
                      <TableCell>{expense.description}</TableCell>
                      <TableCell>${expense.amount.toLocaleString()}</TableCell>
                      <TableCell>{new Date(expense.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</TableCell>
                      <TableCell>{expense.approvedBy}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            <i className="fas fa-eye mr-1"></i> View
                          </Button>
                          <Button variant="outline" size="sm">
                            <i className="fas fa-edit mr-1"></i> Edit
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Expense Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { category: 'Salaries', amount: 15000, percentage: 77 },
                    { category: 'Technology', amount: 2500, percentage: 13 },
                    { category: 'Utilities', amount: 1200, percentage: 6 },
                    { category: 'Supplies', amount: 450, percentage: 2 },
                    { category: 'Maintenance', amount: 350, percentage: 2 }
                  ].map((item) => (
                    <div key={item.category} className="flex items-center justify-between">
                      <span className="font-medium">{item.category}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                          <div 
                            className={`${
                              item.category === 'Salaries' ? 'bg-purple-500' : 
                              item.category === 'Technology' ? 'bg-secondary-500' : 
                              item.category === 'Utilities' ? 'bg-primary-500' :
                              item.category === 'Supplies' ? 'bg-neutral-500' :
                              'bg-accent-500'
                            } h-2.5 rounded-full`}
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">${item.amount.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Expense Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <i className="fas fa-chart-line text-4xl text-primary-300 mb-3"></i>
                  <p className="text-neutral-600">Monthly expense trends coming soon</p>
                  <p className="text-neutral-500 text-sm mt-1">Track expenses over time</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Budgets Tab */}
        <TabsContent value="budgets">
          <Card>
            <CardHeader>
              <CardTitle>Department Budgets</CardTitle>
              <CardDescription>
                Annual budget allocation and utilization by department
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Department</TableHead>
                    <TableHead>Annual Budget</TableHead>
                    <TableHead>Utilized</TableHead>
                    <TableHead>Remaining</TableHead>
                    <TableHead>Utilization</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { id: 1, department: 'Administration', budget: 50000, utilized: 28500, status: 'on-track' },
                    { id: 2, department: 'Academic Affairs', budget: 120000, utilized: 78000, status: 'on-track' },
                    { id: 3, department: 'Technology', budget: 80000, utilized: 65000, status: 'warning' },
                    { id: 4, department: 'Library', budget: 35000, utilized: 20000, status: 'on-track' },
                    { id: 5, department: 'Sports & Recreation', budget: 45000, utilized: 42000, status: 'critical' },
                    { id: 6, department: 'Maintenance', budget: 60000, utilized: 32000, status: 'on-track' },
                  ].map((item) => {
                    const remaining = item.budget - item.utilized;
                    const utilizationPercentage = (item.utilized / item.budget) * 100;
                    
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.department}</TableCell>
                        <TableCell>${item.budget.toLocaleString()}</TableCell>
                        <TableCell>${item.utilized.toLocaleString()}</TableCell>
                        <TableCell>${remaining.toLocaleString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Progress 
                              value={utilizationPercentage} 
                              className={`h-2 w-24 mr-2 ${
                                item.status === 'on-track' ? 'bg-neutral-200' :
                                item.status === 'warning' ? 'bg-primary-100' :
                                'bg-accent-100'
                              }`}
                            />
                            <span className="text-sm">{utilizationPercentage.toFixed(1)}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs inline-flex items-center font-medium
                            ${item.status === 'on-track' ? 'bg-secondary-100 text-secondary-800' : 
                              item.status === 'warning' ? 'bg-primary-100 text-primary-800' : 
                              'bg-accent-100 text-accent-800'}`}>
                            {item.status === 'on-track' ? 'On Track' : 
                              item.status === 'warning' ? 'Warning' : 
                              'Critical'}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Budget Allocation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { department: 'Academic Affairs', budget: 120000, percentage: 31 },
                    { department: 'Technology', budget: 80000, percentage: 21 },
                    { department: 'Administration', budget: 50000, percentage: 13 },
                    { department: 'Maintenance', budget: 60000, percentage: 15 },
                    { department: 'Sports & Recreation', budget: 45000, percentage: 12 },
                    { department: 'Library', budget: 35000, percentage: 9 },
                  ].map((item) => (
                    <div key={item.department} className="flex items-center justify-between">
                      <span className="font-medium">{item.department}</span>
                      <div className="flex items-center">
                        <div className="w-32 bg-neutral-200 rounded-full h-2.5 mr-2">
                          <div 
                            className="bg-primary-500 h-2.5 rounded-full"
                            style={{ width: `${item.percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm">{item.percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Budget vs Actual</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <i className="fas fa-chart-bar text-4xl text-primary-300 mb-3"></i>
                  <p className="text-neutral-600">Budget comparison visualization coming soon</p>
                  <p className="text-neutral-500 text-sm mt-1">Compare allocated vs actual spending</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-primary-100 text-primary-500 p-3 rounded-full mb-4">
                    <i className="fas fa-file-invoice text-xl"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-2">Income Statement</h3>
                  <p className="text-sm text-neutral-600 mb-4">Monthly summary of income and expenses</p>
                  <Button variant="outline">
                    <i className="fas fa-download mr-2"></i>
                    <span>Export</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-secondary-100 text-secondary-500 p-3 rounded-full mb-4">
                    <i className="fas fa-file-contract text-xl"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-2">Balance Sheet</h3>
                  <p className="text-sm text-neutral-600 mb-4">Overview of assets, liabilities, and equity</p>
                  <Button variant="outline">
                    <i className="fas fa-download mr-2"></i>
                    <span>Export</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-accent-100 text-accent-500 p-3 rounded-full mb-4">
                    <i className="fas fa-chart-pie text-xl"></i>
                  </div>
                  <h3 className="text-lg font-medium mb-2">Budget Report</h3>
                  <p className="text-sm text-neutral-600 mb-4">Analysis of budget allocation and utilization</p>
                  <Button variant="outline">
                    <i className="fas fa-download mr-2"></i>
                    <span>Export</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Available Financial Reports</CardTitle>
              <CardDescription>
                Access and download various financial reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Last Generated</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { id: 1, name: 'Monthly Revenue Report', description: 'Summary of all revenue sources', period: 'November 2023', date: '2023-11-05', status: 'completed' },
                    { id: 2, name: 'Quarterly Financial Statement', description: 'Comprehensive financial overview', period: 'Q3 2023', date: '2023-10-15', status: 'completed' },
                    { id: 3, name: 'Annual Budget Report', description: 'Budget allocation and utilization', period: 'FY 2023', date: '2023-01-10', status: 'completed' },
                    { id: 4, name: 'Fee Collection Report', description: 'Status of student fee collection', period: 'November 2023', date: '2023-11-10', status: 'completed' },
                    { id: 5, name: 'Expense Analysis', description: 'Detailed breakdown of expenses', period: 'November 2023', date: null, status: 'pending' },
                  ].map((report) => (
                    <TableRow key={report.id}>
                      <TableCell className="font-medium">{report.name}</TableCell>
                      <TableCell>{report.description}</TableCell>
                      <TableCell>{report.period}</TableCell>
                      <TableCell>
                        {report.date ? 
                          new Date(report.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 
                          '—'
                        }
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs inline-flex items-center font-medium
                          ${report.status === 'completed' ? 'bg-secondary-100 text-secondary-800' : 
                            'bg-primary-100 text-primary-800'}`}>
                          {report.status === 'completed' ? 'Completed' : 'Pending'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" disabled={report.status !== 'completed'}>
                            <i className="fas fa-download mr-1"></i> Download
                          </Button>
                          <Button variant="outline" size="sm">
                            <i className="fas fa-eye mr-1"></i> Preview
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Generate Custom Report</CardTitle>
                <CardDescription>
                  Create a customized financial report based on specific parameters
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Report Type</label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select report type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="revenue">Revenue Report</SelectItem>
                          <SelectItem value="expense">Expense Report</SelectItem>
                          <SelectItem value="budget">Budget Report</SelectItem>
                          <SelectItem value="collection">Fee Collection Report</SelectItem>
                          <SelectItem value="statement">Financial Statement</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Start Date</label>
                      <Input type="date" />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">End Date</label>
                      <Input type="date" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Format</label>
                      <Select defaultValue="pdf">
                        <SelectTrigger>
                          <SelectValue placeholder="Select format" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pdf">PDF</SelectItem>
                          <SelectItem value="excel">Excel</SelectItem>
                          <SelectItem value="csv">CSV</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Include Details</label>
                      <Select defaultValue="summary">
                        <SelectTrigger>
                          <SelectValue placeholder="Select detail level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="summary">Summary Only</SelectItem>
                          <SelectItem value="detailed">Detailed Report</SelectItem>
                          <SelectItem value="comprehensive">Comprehensive Analysis</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline">
                      Reset
                    </Button>
                    <Button>
                      <i className="fas fa-file-export mr-2"></i>
                      <span>Generate Report</span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default Finance;
