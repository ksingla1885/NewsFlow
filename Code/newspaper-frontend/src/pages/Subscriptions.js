import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, FileText, Calendar, User, Newspaper } from 'lucide-react';
import toast from 'react-hot-toast';
import { subscriptionAPI, customerAPI, newspaperAPI } from '../services/api';
import Button from '../components/UI/Button';
import DataTable from '../components/UI/DataTable';
import Modal from '../components/UI/Modal';
import Input from '../components/UI/Input';
import Card from '../components/UI/Card';
const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [newspapers, setNewspapers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    customerId: '',
    newspaperId: '',
    startDate: '',
    endDate: ''
  });

  const [filteredNewspapers, setFilteredNewspapers] = useState([]);

  // Filter newspapers based on selected customer's active subscriptions
  useEffect(() => {
    if (formData.customerId && !editingSubscription) {
      // Find customer's active subscriptions using the new data structure
      const customerActiveSubscriptions = subscriptions.filter(sub =>
        sub.customerId === parseInt(formData.customerId) && sub.status === 'Active'
      );

      // Get IDs of newspapers customer is already subscribed to
      const subscribedNewspaperIds = customerActiveSubscriptions.map(sub => sub.newspaperId);

      // Filter out newspapers customer is already subscribed to
      const availableNewspapers = newspapers.filter(newspaper =>
        !subscribedNewspaperIds.includes(newspaper.id)
      );

      setFilteredNewspapers(availableNewspapers);
    } else {
      // Show all newspapers for editing or when no customer selected
      setFilteredNewspapers(newspapers);
    }
  }, [formData.customerId, subscriptions, newspapers, editingSubscription]);

  // Fetch data from API
  useEffect(() => {
    fetchSubscriptions();
    fetchCustomers();
    fetchNewspapers();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      console.log('=== DEBUG: Starting fetchSubscriptions ===');

      // Fetch all required data
      const [subscriptionsResponse, customersResponse, newspapersResponse] = await Promise.all([
        subscriptionAPI.getAll(),
        customerAPI.getAll(),
        newspaperAPI.getAll()
      ]);

      console.log('Subscriptions Response:', subscriptionsResponse);
      console.log('Customers Response:', customersResponse);
      console.log('Newspapers Response:', newspapersResponse);

      // Validate API responses
      if (!subscriptionsResponse?.data || !Array.isArray(subscriptionsResponse.data)) {
        console.error('Subscriptions API did not return valid data');
        toast.error('Failed to load subscriptions data');
        return;
      }

      if (!customersResponse?.data || !Array.isArray(customersResponse.data)) {
        console.error('Customers API did not return valid data');
        toast.error('Failed to load customers data');
        return;
      }

      if (!newspapersResponse?.data || !Array.isArray(newspapersResponse.data)) {
        console.error('Newspapers API did not return valid data');
        toast.error('Failed to load newspapers data');
        return;
      }

      // Create lookup maps for efficient data access
      const customersMap = new Map();
      const newspapersMap = new Map();

      customersResponse.data.forEach(customer => {
        if (customer && customer.id) {
          customersMap.set(customer.id, {
            id: customer.id,
            name: customer.name,
            address: customer.address,
            phone: customer.phone
          });
        }
      });

      newspapersResponse.data.forEach(newspaper => {
        if (newspaper && newspaper.id) {
          newspapersMap.set(newspaper.id, {
            id: newspaper.id,
            name: newspaper.name,
            pricePerDay: newspaper.pricePerDay || 0,
            category: newspaper.category,
            language: newspaper.language
          });
        }
      });

      console.log('Customers Map Size:', customersMap.size);
      console.log('Newspapers Map Size:', newspapersMap.size);

      // Helper function to extract IDs from various formats
      const extractId = (obj, idFields) => {
        for (const field of idFields) {
          if (obj && typeof obj === 'object' && obj[field]) {
            return obj[field];
          }
          if (typeof obj === 'number') {
            return obj;
          }
        }
        return null;
      };

      // Enhance subscription data with customer and newspaper information
      const subscriptionsWithData = subscriptionsResponse.data.map(subscription => {
        console.log('Processing subscription:', subscription);

        // Extract customer and newspaper IDs
        const customerId = extractId(subscription.customer, ['id', 'customerId', 'customer_id']) ||
                          extractId(subscription, ['customerId', 'customer_id', 'customer']);

        const newspaperId = extractId(subscription.newspaper, ['id', 'newspaperId', 'newspaper_id']) ||
                           extractId(subscription, ['newspaperId', 'newspaper_id', 'newspaper']);

        console.log('Extracted IDs - Customer:', customerId, 'Newspaper:', newspaperId);

        const customer = customerId ? customersMap.get(customerId) : null;
        const newspaper = newspaperId ? newspapersMap.get(newspaperId) : null;

        console.log('Found customer:', customer?.name || 'Not found');
        console.log('Found newspaper:', newspaper?.name || 'Not found', 'Price:', newspaper?.pricePerDay || 'N/A');

        // Calculate subscription status
        const status = calculateSubscriptionStatus(subscription.startDate, subscription.endDate);

        return {
          ...subscription,
          customerId: customerId,
          newspaperId: newspaperId,
          customerName: customer?.name || 'Unknown Customer',
          newspaperName: newspaper?.name || 'Unknown Newspaper',
          newspaperPrice: newspaper?.pricePerDay || 0,
          dailyRevenue: newspaper?.pricePerDay || 0,
          status: status
        };
      });

      console.log('Final enhanced subscriptions:', subscriptionsWithData);
      setSubscriptions(subscriptionsWithData);

      // Update customers and newspapers state for the form
      setCustomers(customersResponse.data);
      setNewspapers(newspapersResponse.data);

    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      toast.error('Failed to load subscriptions. Please ensure the backend server is running on port 8090.');
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await customerAPI.getAll();
      if (response?.data && Array.isArray(response.data)) {
        setCustomers(response.data);
      } else {
        console.error('Invalid customers response format');
        toast.error('Failed to load customers data');
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Failed to load customers. Please check your connection.');
    }
  };

  const fetchNewspapers = async () => {
    try {
      const response = await newspaperAPI.getAll();
      if (response?.data && Array.isArray(response.data)) {
        setNewspapers(response.data);
      } else {
        console.error('Invalid newspapers response format');
        toast.error('Failed to load newspapers data');
      }
    } catch (error) {
      console.error('Error fetching newspapers:', error);
      toast.error('Failed to load newspapers. Please check your connection.');
    }
  };

  const calculateSubscriptionStatus = (startDate, endDate) => {
    // Handle invalid or missing dates
    if (!startDate) {
      console.log('No start date provided for subscription');
      return 'Pending';
    }

    try {
      const today = new Date();
      const start = new Date(startDate);
      const end = endDate ? new Date(endDate) : null;

      // Check if dates are valid
      if (isNaN(start.getTime())) {
        console.log('Invalid start date:', startDate);
        return 'Pending';
      }

      if (end && isNaN(end.getTime())) {
        console.log('Invalid end date:', endDate);
        return 'Active'; // Default to active if end date is invalid
      }

      // Compare dates
      if (start > today) {
        return 'Pending';
      } else if (end && end < today) {
        return 'Expired';
      } else {
        return 'Active';
      }
    } catch (error) {
      console.error('Error calculating subscription status:', error, 'for dates:', startDate, endDate);
      return 'Active'; // Default to active on error
    }
  };

  const columns = [
    {
      key: 'customerName',
      label: 'Customer',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
          <span className="font-medium text-gray-900 dark:text-white">{value}</span>
        </div>
      )
    },
    {
      key: 'newspaperName',
      label: 'Newspaper',
      sortable: true,
      render: (value, item) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
            <Newspaper className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">{value}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">₹{item.newspaperPrice}/day</div>
          </div>
        </div>
      )
    },
    {
      key: 'startDate',
      label: 'Start Date',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <div>
            <div className="text-gray-900 dark:text-white font-medium">
              {value ? new Date(value).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              }) : 'No Date'}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Start Date</div>
          </div>
        </div>
      )
    },
    {
      key: 'endDate',
      label: 'End Date',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <div>
            <div className="text-gray-900 dark:text-white font-medium">
              {value ? new Date(value).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              }) : 'Ongoing'}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {value ? 'End Date' : 'No End Date'}
            </div>
          </div>
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status & Revenue',
      sortable: true,
      render: (value, item) => (
        <div className="text-center">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mb-2 ${
            value === 'Active'
              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
              : value === 'Expired'
              ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
          }`}>
            {value}
          </span>
          <div className="text-xs text-green-600 dark:text-green-400 font-medium">
            ₹{item.dailyRevenue?.toFixed(2) || '0.00'}/day
          </div>
        </div>
      )
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const customerId = parseInt(formData.customerId) || 0;
      const newspaperId = parseInt(formData.newspaperId) || 0;

      // Validate form data
      if (!customerId || !newspaperId) {
        toast.error('Please select both customer and newspaper');
        setLoading(false);
        return;
      }

      if (!formData.startDate) {
        toast.error('Please select a start date');
        setLoading(false);
        return;
      }

      // Check for duplicate subscription (only for new subscriptions)
      if (!editingSubscription) {
        const existingSubscription = subscriptions.find(sub =>
          sub.customerId === customerId && sub.newspaperId === newspaperId
        );

        if (existingSubscription) {
          toast.error('This customer is already subscribed to this newspaper!');
          setLoading(false);
          return;
        }
      }

      const subscriptionData = {
        customerId: customerId,
        newspaperId: newspaperId,
        startDate: formData.startDate,
        endDate: formData.endDate || null
      };

      if (editingSubscription) {
        await subscriptionAPI.update(editingSubscription.id, subscriptionData);
        toast.success('Subscription updated successfully!');
      } else {
        await subscriptionAPI.create(subscriptionData);
        toast.success('Subscription added successfully!');
      }

      // Refresh the list
      await fetchSubscriptions();
      setIsModalOpen(false);
      setEditingSubscription(null);
      setFormData({ customerId: '', newspaperId: '', startDate: '', endDate: '' });
    } catch (error) {
      console.error('Error saving subscription:', error);
      toast.error('Failed to save subscription');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (subscription) => {
    setEditingSubscription(subscription);

    setFormData({
      customerId: subscription.customerId ? subscription.customerId.toString() : '',
      newspaperId: subscription.newspaperId ? subscription.newspaperId.toString() : '',
      startDate: subscription.startDate || '',
      endDate: subscription.endDate || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (subscription) => {
    if (!subscription || !subscription.id) {
      toast.error('Invalid subscription selected for deletion');
      return;
    }

    if (window.confirm(`Are you sure you want to delete this subscription?`)) {
      try {
        await subscriptionAPI.delete(subscription.id);
        toast.success('Subscription deleted successfully!');
        // Refresh the list
        await fetchSubscriptions();
      } catch (error) {
        console.error('Error deleting subscription:', error);
        toast.error('Failed to delete subscription!');
      }
    }
  };

  // Calculate statistics
  const activeSubscriptions = subscriptions.filter(s => s.status === 'Active').length;
  const expiredSubscriptions = subscriptions.filter(s => s.status === 'Expired').length;
  const pendingSubscriptions = subscriptions.filter(s => s.status === 'Pending').length;
  const totalRevenue = subscriptions
    .filter(s => s.status === 'Active')
    .reduce((sum, s) => sum + (s.dailyRevenue || 0), 0);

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
            Subscriptions Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage customer newspaper subscriptions and assignments.
          </p>
        </div>

        <Button
          onClick={() => setIsModalOpen(true)}
          icon={Plus}
          glow
        >
          Add Subscription
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Subscriptions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{subscriptions.length}</p>
            </div>
            <FileText className="w-8 h-8 text-neon-cyan" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Subscriptions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeSubscriptions}</p>
            </div>
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Expired Subscriptions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{expiredSubscriptions}</p>
            </div>
            <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Daily Revenue</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">₹{totalRevenue.toFixed(2)}</p>
            </div>
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </Card>
      </div>

      {/* Data Table */}
      <DataTable
        data={subscriptions}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSubscription(null);
          setFormData({ customerId: '', newspaperId: '', startDate: '', endDate: '' });
        }}
        title={editingSubscription ? 'Edit Subscription' : 'Add New Subscription'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Customer
            </label>
            {editingSubscription ? (
              // Show read-only customer name when editing
              <div className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white">
                {editingSubscription.customerName || 'Unknown Customer'}
              </div>
            ) : (
              // Show editable dropdown when adding new subscription
              <select
                value={formData.customerId}
                onChange={(e) => {
                  const newCustomerId = e.target.value;
                  setFormData({
                    ...formData,
                    customerId: newCustomerId,
                    newspaperId: '' // Clear newspaper selection when customer changes
                  });
                }}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-neon-cyan focus:border-transparent transition-all duration-300"
                required
              >
                <option value="">Select a customer...</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Newspaper
            </label>
            <select
              value={formData.newspaperId}
              onChange={(e) => setFormData({ ...formData, newspaperId: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-neon-cyan focus:border-transparent transition-all duration-300"
              required
            >
              <option value="">Select a newspaper...</option>
              {filteredNewspapers.map(newspaper => (
                <option key={newspaper.id} value={newspaper.id}>
                  {newspaper.name} - ₹{newspaper.pricePerDay}/day
                </option>
              ))}
            </select>
            {formData.customerId && !editingSubscription && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {filteredNewspapers.length === newspapers.length
                  ? `All ${newspapers.length} newspapers available`
                  : `${filteredNewspapers.length} of ${newspapers.length} newspapers available (filtering active subscriptions)`
                }
              </p>
            )}
          </div>

          <Input
            label="Start Date"
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            required
          />

          <Input
            label="End Date (Optional)"
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            placeholder="Leave empty for ongoing subscription"
          />

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="flex-1"
            >
              {editingSubscription ? 'Update' : 'Add'} Subscription
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default Subscriptions;
