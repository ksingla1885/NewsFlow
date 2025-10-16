import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  CreditCard, 
  Download, 
  Calendar, 
  DollarSign, 
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Trash2
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import toast from 'react-hot-toast';
import Button from '../components/UI/Button';
import DataTable from '../components/UI/DataTable';
import Modal from '../components/UI/Modal';
import Input from '../components/UI/Input';
import Card from '../components/UI/Card';
import { billingAPI } from '../services/api';

const Billing = () => {
  const [bills, setBills] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Load bills from API
  useEffect(() => {
    loadBills();
  }, []);

  const loadBills = async () => {
    try {
      if (!initialLoading) setLoading(true);
      const response = await billingAPI.getAll();
      const billsData = response.data.map(bill => {
        // Calculate due date (last day of billing month)
        const dueDate = bill.billingMonth ? new Date(bill.billingMonth + '-01') : null;
        if (dueDate) {
          dueDate.setMonth(dueDate.getMonth() + 1);
          dueDate.setDate(0); // Last day of the month
        }
        
        // Determine status with overdue logic
        let status = 'Pending';
        if (bill.status === 'PAID') {
          status = 'Paid';
        } else if (bill.status === 'UNPAID') {
          const today = new Date();
          if (dueDate && today > dueDate) {
            status = 'Overdue';
          } else {
            status = 'Pending';
          }
        }
        
        return {
          id: bill.id,
          customerId: bill.customer?.id,
          customerName: bill.customer?.name || 'Unknown Customer',
          month: bill.billingMonth,
          amount: parseFloat(bill.amount),
          status: status,
          paymentDate: bill.paidDate,
          paymentMode: bill.paymentMode,
          dueDate: dueDate ? dueDate.toISOString().split('T')[0] : null
        };
      });
      setBills(billsData);
    } catch (error) {
      console.error('Error loading bills:', error);
      toast.error('Failed to load bills');
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  const columns = [
    {
      key: 'customerName',
      label: 'Customer',
      sortable: true,
      render: (value, item) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">{value}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Bill #{item.id}</div>
          </div>
        </div>
      )
    },
    {
      key: 'month',
      label: 'Billing Month',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900 dark:text-white">
            {new Date(value + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
          </span>
        </div>
      )
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <DollarSign className="w-4 h-4 text-green-500" />
          <span className="font-medium text-gray-900 dark:text-white">₹{value.toFixed(2)}</span>
        </div>
      )
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      sortable: true,
      render: (value) => (
        <span className="text-gray-900 dark:text-white">
          {new Date(value).toLocaleDateString()}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value, item) => {
        const statusConfig = {
          'Paid': { 
            color: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
            icon: CheckCircle
          },
          'Pending': { 
            color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400',
            icon: Clock
          },
          'Overdue': { 
            color: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400',
            icon: AlertTriangle
          }
        };
        
        const config = statusConfig[value];
        const Icon = config.icon;
        
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
            <Icon className="w-3 h-3 mr-1" />
            {value}
          </span>
        );
      }
    },
    {
      key: 'paymentMode',
      label: 'Payment Mode',
      sortable: true,
      render: (value) => (
        <span className="text-gray-900 dark:text-white">
          {value || '-'}
        </span>
      )
    }
  ];

  const handleGenerateBills = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await billingAPI.generateMonthlyBills(selectedMonth);
      const generatedBills = response.data;
      
      toast.success(`Generated ${generatedBills.length} bills for ${new Date(selectedMonth + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}`);
      
      // Reload bills to show updated data
      await loadBills();
      
      setIsGenerateModalOpen(false);
      setSelectedMonth('');
    } catch (error) {
      console.error('Error generating bills:', error);
      toast.error('Failed to generate bills!');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (bill) => {
    try {
      const paymentMode = prompt('Enter payment mode (CASH/UPI/CARD):');
      if (!paymentMode) return;

      await billingAPI.markPaid(bill.id, paymentMode.toUpperCase());
      
      // Reload bills to show updated data
      await loadBills();
      
      toast.success('Payment marked successfully!');
    } catch (error) {
      console.error('Error marking payment:', error);
      toast.error('Failed to mark payment!');
    }
  };

  const handleDeleteBill = async (bill) => {
    if (window.confirm(`Are you sure you want to delete the bill for ${bill.customerName} (${bill.month})?`)) {
      try {
        console.log('Attempting to delete bill:', bill.id);
        await billingAPI.delete(bill.id);
        await loadBills();
        toast.success('Bill deleted successfully!');
      } catch (error) {
        console.error('Error deleting bill:', error);
        console.error('Error response:', error.response);
        toast.error('Failed to delete bill!');
      }
    }
  };

  const handleClearAllBills = async () => {
    if (window.confirm('Are you sure you want to delete ALL bills? This action cannot be undone!')) {
      try {
        setLoading(true);
        await billingAPI.clearAll();
        await loadBills();
        toast.success('All bills cleared successfully!');
      } catch (error) {
        console.error('Error clearing bills:', error);
        toast.error('Failed to clear bills!');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleExportCSV = () => {
    const csvContent = [
      ['Customer', 'Month', 'Amount', 'Status', 'Due Date', 'Payment Date', 'Payment Mode'],
      ...bills.map(bill => [
        bill.customerName,
        bill.month,
        bill.amount,
        bill.status,
        bill.dueDate,
        bill.paymentDate || '',
        bill.paymentMode || ''
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'billing_report.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Report exported successfully!');
  };

  // Calculate chart data from actual bills
  const monthlyData = React.useMemo(() => {
    const monthlyStats = {};
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    bills.forEach(bill => {
      if (bill.month) {
        const [year, month] = bill.month.split('-');
        const monthKey = monthNames[parseInt(month) - 1];

        if (!monthlyStats[monthKey]) {
          monthlyStats[monthKey] = { month: monthKey, revenue: 0, bills: 0 };
        }

        monthlyStats[monthKey].bills += 1;
        if (bill.status === 'Paid') {
          monthlyStats[monthKey].revenue += bill.amount;
        }
      }
    });

    // Sort months in chronological order
    const sortedData = Object.values(monthlyStats).sort((a, b) => {
      return monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month);
    });

    return sortedData;
  }, [bills]);

  const statusData = React.useMemo(() => {
    const paid = bills.filter(b => b.status === 'Paid').length;
    const pending = bills.filter(b => b.status === 'Pending').length;
    const overdue = bills.filter(b => b.status === 'Overdue').length;

    return [
      { name: 'Paid', value: paid, color: '#10b981' },
      { name: 'Pending', value: pending, color: '#f59e0b' },
      { name: 'Overdue', value: overdue, color: '#ef4444' },
    ].filter(item => item.value > 0); // Only show categories that have values
  }, [bills]);

  const totalRevenue = bills.filter(b => b.status === 'Paid').reduce((sum, b) => sum + b.amount, 0);
  const pendingAmount = bills.filter(b => b.status !== 'Paid').reduce((sum, b) => sum + b.amount, 0);
  const overdueCount = bills.filter(b => b.status === 'Overdue').length;

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-cyan mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading billing data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Billing & Reports
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Generate bills, track payments, and view financial reports.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 sm:space-x-3">
          <Button
            onClick={handleClearAllBills}
            icon={Trash2}
            variant="danger"
            disabled={bills.length === 0}
            className="w-full sm:w-auto"
          >
            Clear All Bills
          </Button>
          <Button
            onClick={handleExportCSV}
            icon={Download}
            variant="outline"
            className="w-full sm:w-auto"
          >
            Export CSV
          </Button>
          <Button
            onClick={() => setIsGenerateModalOpen(true)}
            icon={Plus}
            glow
            className="w-full sm:w-auto"
          >
            Generate Bills
          </Button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <Card className="p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs lg:text-sm font-medium text-gray-600 dark:text-gray-400">Total Bills</p>
              <p className="text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">{bills.length}</p>
            </div>
            <CreditCard className="w-6 h-6 lg:w-8 lg:h-8 text-neon-cyan" />
          </div>
        </Card>
        
        <Card className="p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs lg:text-sm font-medium text-gray-600 dark:text-gray-400">Total Revenue</p>
              <p className="text-xl lg:text-2xl font-bold text-green-600 dark:text-green-400">₹{totalRevenue.toFixed(2)}</p>
            </div>
            <div className="w-6 h-6 lg:w-8 lg:h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 lg:w-5 lg:h-5 text-green-500" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs lg:text-sm font-medium text-gray-600 dark:text-gray-400">Pending Amount</p>
              <p className="text-xl lg:text-2xl font-bold text-yellow-600 dark:text-yellow-400">₹{pendingAmount.toFixed(2)}</p>
            </div>
            <div className="w-6 h-6 lg:w-8 lg:h-8 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-yellow-500" />
            </div>
          </div>
        </Card>
        
        <Card className="p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs lg:text-sm font-medium text-gray-600 dark:text-gray-400">Overdue Bills</p>
              <p className="text-xl lg:text-2xl font-bold text-red-600 dark:text-red-400">{overdueCount}</p>
            </div>
            <div className="w-6 h-6 lg:w-8 lg:h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 lg:w-5 lg:h-5 text-red-500" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 2xl:grid-cols-3 gap-4 lg:gap-6">
        <div className="2xl:col-span-2">
          <Card className="p-4 lg:p-6">
            <h3 className="text-base lg:text-lg font-semibold text-gray-900 dark:text-white mb-4 lg:mb-6">
              Monthly Revenue Trend
            </h3>
            <div className="h-64 sm:h-72 lg:h-80">
              {monthlyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                    <XAxis
                      dataKey="month"
                      stroke="#6b7280"
                      fontSize={12}
                      className="text-xs sm:text-sm"
                    />
                    <YAxis
                      stroke="#6b7280"
                      fontSize={12}
                      className="text-xs sm:text-sm"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--tooltip-bg)',
                        border: '1px solid var(--tooltip-border)',
                        borderRadius: '8px'
                      }}
                      formatter={(value, name) => [
                        name === 'revenue' ? `₹${value.toFixed(2)}` : value,
                        name === 'revenue' ? 'Revenue' : 'Bills'
                      ]}
                    />
                    <Bar dataKey="revenue" fill="#00ffff" radius={[4, 4, 0, 0]} name="revenue" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                  <div className="text-center">
                    <div className="w-12 h-12 lg:w-16 lg:h-16 mx-auto mb-3 lg:mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                      <Calendar className="w-6 h-6 lg:w-8 lg:h-8" />
                    </div>
                    <p className="text-sm lg:text-base">No monthly data available</p>
                    <p className="text-xs lg:text-sm">Generate some bills to see the chart</p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="2xl:col-span-1">
          <Card className="p-4 lg:p-6">
            <h3 className="text-base lg:text-lg font-semibold text-gray-900 dark:text-white mb-4 lg:mb-6">
              Payment Status
            </h3>
            <div className="h-64 sm:h-72 lg:h-80">
              {statusData.length > 0 ? (
                <div className="h-full flex flex-col">
                  <div className="flex-1 flex items-center justify-center min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusData}
                          cx="50%"
                          cy="50%"
                          outerRadius={110}
                          dataKey="value"
                          label={false}
                          labelLine={false}
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value, name) => [`${value} bills`, name]}
                          contentStyle={{
                            backgroundColor: 'var(--tooltip-bg)',
                            border: '1px solid var(--tooltip-border)',
                            borderRadius: '8px'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 lg:mt-4 pt-3 lg:pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex flex-wrap justify-center gap-2 lg:gap-3">
                      {statusData.map((entry, index) => (
                        <div key={`legend-${index}`} className="flex items-center space-x-1 lg:space-x-2">
                          <div
                            className="w-2 h-2 lg:w-3 lg:h-3 rounded-sm flex-shrink-0"
                            style={{ backgroundColor: entry.color }}
                          />
                          <span className="text-xs lg:text-sm font-medium text-gray-700 dark:text-gray-300">
                            {entry.name}
                          </span>
                          <span className="text-xs lg:text-sm font-bold text-gray-900 dark:text-white">
                            {entry.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                  <div className="text-center">
                    <div className="w-12 h-12 lg:w-16 lg:h-16 mx-auto mb-3 lg:mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                      <FileText className="w-6 h-6 lg:w-8 lg:h-8" />
                    </div>
                    <p className="text-sm lg:text-base">No payment data available</p>
                    <p className="text-xs lg:text-sm">Generate some bills to see the chart</p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={bills}
        columns={columns}
        onEdit={(bill) => {
          if (bill.status !== 'Paid') {
            handleMarkPaid(bill);
          }
        }}
        onDelete={handleDeleteBill}
      />

      {/* Generate Bills Modal */}
      <Modal
        isOpen={isGenerateModalOpen}
        onClose={() => {
          setIsGenerateModalOpen(false);
          setSelectedMonth('');
        }}
        title="Generate Monthly Bills"
      >
        <form onSubmit={handleGenerateBills} className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Generate bills for all active subscriptions for the selected month.
            </p>
          </div>
          
          <Input
            label="Select Month"
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            required
          />
          
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsGenerateModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="flex-1"
            >
              Generate Bills
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default Billing;
