import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Plus, Users, Phone, MapPin, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { customerAPI, hawkerAPI, subscriptionAPI } from '../services/api';
import Button from '../components/UI/Button';
import DataTable from '../components/UI/DataTable';
import Modal from '../components/UI/Modal';
import Input from '../components/UI/Input';
import Card from '../components/UI/Card';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [hawkers, setHawkers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [assigningCustomer, setAssigningCustomer] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: ''
  });
  const [selectedHawker, setSelectedHawker] = useState('');

  const calculateSubscriptionStatus = (startDate, endDate) => {
    const today = new Date();
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : null;
    if (start > today) {
      return 'Pending';
    } else if (end && end < today) {
      return 'Expired';
    } else {
      return 'Active';
    }
  };

  // Fetch hawkers first, then customers (since customers depend on hawkers data)
  useEffect(() => {
    const loadData = async () => {
      try {
        // Fetch hawkers first
        await fetchHawkers();
        // Then fetch customers (which depends on hawkers data)
        await fetchCustomers();
      } catch (error) {
        console.error('Error loading initial data:', error);
        toast.error('Failed to load data. Please refresh the page.');
      }
    };

    loadData();
  }, []);

  const fetchHawkers = async () => {
    try {
      const response = await hawkerAPI.getAll();
      setHawkers(response.data);
    } catch (error) {
      console.error('Error fetching hawkers:', error);
      toast.error('Failed to load hawkers');
    }
  };

  const fetchCustomers = async () => {
    try {
      console.log('=== DEBUG: Starting fetchCustomers ===');

      const [customersResponse, subscriptionsResponse] = await Promise.all([
        customerAPI.getAll(),
        subscriptionAPI.getAll()
      ]);

      console.log('Customers Response:', customersResponse);
      console.log('Subscriptions Response:', subscriptionsResponse);

      // Wait for hawkers data if not available yet
      if (hawkers.length === 0) {
        console.log('Waiting for hawkers data...');
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const hawkersMap = new Map(hawkers.map(h => [h.id, h]));

      // Calculate subscription count for each customer (active vs expired)
      const subscriptionCounts = new Map();
      console.log('Processing subscriptions for counting...');

      if (subscriptionsResponse?.data && Array.isArray(subscriptionsResponse.data)) {
        console.log('Found', subscriptionsResponse.data.length, 'subscriptions');

        subscriptionsResponse.data.forEach((subscription, index) => {
          console.log(`Processing subscription ${index + 1}:`, subscription);

          // Extract customer ID from subscription (handle nested objects)
          let customerId;
          if (subscription.customer && typeof subscription.customer === 'object' && subscription.customer.id) {
            customerId = subscription.customer.id;
            console.log('Customer ID from nested object:', customerId);
          } else if (typeof subscription.customer === 'number') {
            customerId = subscription.customer;
            console.log('Customer ID from number:', customerId);
          } else if (subscription.customerId) {
            customerId = subscription.customerId;
            console.log('Customer ID from customerId:', customerId);
          } else if (subscription.customer_id) {
            customerId = subscription.customer_id;
            console.log('Customer ID from customer_id:', customerId);
          }

          if (customerId) {
            console.log('Processing subscription for customer:', customerId);

            if (!subscriptionCounts.has(customerId)) {
              subscriptionCounts.set(customerId, { active: 0, expired: 0, pending: 0 });
            }

            const counts = subscriptionCounts.get(customerId);
            // Calculate status based on dates (same logic as subscriptions page)
            const status = calculateSubscriptionStatus(subscription.startDate, subscription.endDate);
            console.log('Calculated status:', status, 'for dates:', subscription.startDate, subscription.endDate);

            if (status === 'Active') {
              counts.active++;
            } else if (status === 'Expired') {
              counts.expired++;
            } else if (status === 'Pending') {
              counts.pending++;
            }
          } else {
            console.log('Could not extract customer ID from subscription:', subscription);
          }
        });
      } else {
        console.log('No subscriptions data found or invalid format');
      }

      console.log('Final subscription counts:', subscriptionCounts);

      // Use real data from Oracle database
      const customersWithRealData = customersResponse.data.map(customer => {
        console.log('Processing customer:', customer.name, 'ID:', customer.id);
        console.log('Customer hawker data:', customer.hawker);

        // Handle hawker assignment more robustly
        let assignedHawker = null;
        let isHawkerActive = false;
        let hawkerName = null;
        let hawkerId = null;
        let hawkerStatus = null;

        if (customer.hawker) {
          // Try to find hawker in the current hawkers data
          assignedHawker = hawkersMap.get(customer.hawker.id);

          if (assignedHawker) {
            // Hawker found in current data
            isHawkerActive = assignedHawker.status === 'Active';
            hawkerName = customer.hawker.name || assignedHawker.name;
            hawkerId = customer.hawker.id || assignedHawker.id;
            hawkerStatus = assignedHawker.status;
            console.log('Found hawker in current data:', assignedHawker.name, 'Status:', assignedHawker.status);
          } else {
            // Hawker not found in current data - keep original assignment info
            // This preserves the assignment even if hawker data is temporarily unavailable
            isHawkerActive = customer.hawker.status === 'Active';
            hawkerName = customer.hawker.name;
            hawkerId = customer.hawker.id;
            hawkerStatus = customer.hawker.status;
            console.log('Hawker not found in current data, using customer.hawker data:', customer.hawker);
          }
        }

        const customerSubscriptions = subscriptionCounts.get(customer.id) || { active: 0, expired: 0, pending: 0 };
        console.log('Customer', customer.name, 'subscriptions:', customerSubscriptions);

        return {
          ...customer,
          hawker: isHawkerActive ? hawkerName : null,
          hawkerId: isHawkerActive ? hawkerId : null,
          hawkerStatus: hawkerStatus,
          subscriptions: customerSubscriptions,
          status: isHawkerActive ? 'Active' : 'Pending'
        };
      });

      console.log('Final customers data:', customersWithRealData);
      setCustomers(customersWithRealData);
    } catch (error) {
      console.error('Error fetching customers:', error);
      toast.error('Failed to load customers. Please ensure the backend server is running on port 8090.');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      sortable: true,
      render: (value, item) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <Users className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-white">{value}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{item.address}</div>
          </div>
        </div>
      )
    },
    {
      key: 'phone',
      label: 'Phone',
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Phone className="w-4 h-4 text-gray-400" />
          <span className="text-gray-900 dark:text-white">{value}</span>
        </div>
      )
    },
    {
      key: 'hawker',
      label: 'Assigned Hawker',
      sortable: true,
      render: (value, item) => {
        if (value) {
          // Show hawker with status indicator
          return (
            <div className="flex items-center space-x-2">
              <UserCheck className="w-4 h-4 text-green-500" />
              <div>
                <span className="text-gray-900 dark:text-white">{value}</span>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {item.hawkerStatus === 'Active' ? 'Active' : `Previously assigned (${item.hawkerStatus})`}
                </div>
              </div>
            </div>
          );
        } else {
          // Show assign button for unassigned customers
          return (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setAssigningCustomer(item);
                // Pre-select the currently assigned hawker if any
                setSelectedHawker(item.hawkerId ? item.hawkerId.toString() : '');
                setIsAssignModalOpen(true);
              }}
            >
              Assign Hawker
            </Button>
          );
        }
      }
    },
    {
      key: 'subscriptions',
      label: 'Subscriptions',
      sortable: true,
      render: (value) => {
        const active = value.active || 0;
        const expired = value.expired || 0;
        const pending = value.pending || 0;

        return (
          <div className="flex flex-col space-y-1">
            {active > 0 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                {active} active
              </span>
            )}
            {expired > 0 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400">
                {expired} expired
              </span>
            )}
            {pending > 0 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400">
                {pending} pending
              </span>
            )}
            {active === 0 && expired === 0 && pending === 0 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400">
                No subscriptions
              </span>
            )}
          </div>
        );
      }
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value, item) => {
        let statusText = value;
        let statusColor = '';

        if (item.hawkerStatus === 'Suspended') {
          statusText = 'Needs Reassignment';
          statusColor = 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
        } else if (item.hawkerStatus === 'Leave') {
          statusText = 'Needs Reassignment';
          statusColor = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
        } else if (value === 'Active') {
          statusColor = 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
        } else {
          statusColor = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
        }

        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor}`}>
            {statusText}
          </span>
        );
      }
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingCustomer) {
        await customerAPI.update(editingCustomer.id, formData);
        toast.success('Customer updated successfully!');
      } else {
        await customerAPI.create(formData);
        toast.success('Customer added successfully!');
      }

      // Refresh the list
      await fetchCustomers();
      setIsModalOpen(false);
      setEditingCustomer(null);
      setFormData({ name: '', address: '', phone: '' });
    } catch (error) {
      console.error('Error saving customer:', error);
      toast.error('Failed to save customer');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignHawker = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await customerAPI.assignHawker(assigningCustomer.id, parseInt(selectedHawker));

      // Find the assigned hawker info for the toast message
      const hawker = hawkers.find(h => h.id === parseInt(selectedHawker));
      const hawkerName = hawker ? hawker.name : 'Unknown Hawker';

      // Check if this is a reassignment or new assignment
      const wasAssigned = assigningCustomer.hawkerId;
      const isReassignment = wasAssigned && assigningCustomer.hawkerId !== parseInt(selectedHawker);

      if (isReassignment) {
        toast.success(`Hawker reassigned from ${assigningCustomer.hawker} to ${hawkerName}!`);
      } else {
        toast.success(`Hawker ${hawkerName} assigned successfully!`);
      }

      // Refresh the list
      await fetchCustomers();
      setIsAssignModalOpen(false);
      setAssigningCustomer(null);
      setSelectedHawker('');
    } catch (error) {
      console.error('Error assigning hawker:', error);
      toast.error('Failed to assign hawker!');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      address: customer.address,
      phone: customer.phone
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (customer) => {
    if (window.confirm(`Are you sure you want to delete ${customer.name}?`)) {
      try {
        await customerAPI.delete(customer.id);
        toast.success('Customer deleted successfully!');
        // Refresh the list
        await fetchCustomers();
      } catch (error) {
        console.error('Error deleting customer:', error);
        toast.error('Failed to delete customer!');
      }
    }
  };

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
            Customers Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your newspaper subscribers and their details.
          </p>
        </div>
        
        <Button
          onClick={() => setIsModalOpen(true)}
          icon={Plus}
          glow
        >
          Add Customer
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{customers.length}</p>
            </div>
            <Users className="w-8 h-8 text-neon-cyan" />
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Customers</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {customers.filter(c => c.status === 'Active').length}
              </p>
            </div>
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Needs Reassignment</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {customers.filter(c => c.status === 'Pending' || c.hawkerStatus === 'Suspended' || c.hawkerStatus === 'Leave').length}
              </p>
            </div>
            <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Subscriptions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {customers.reduce((sum, c) => sum + (c.subscriptions.active || 0) + (c.subscriptions.expired || 0) + (c.subscriptions.pending || 0), 0)}
              </p>
            </div>
            <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            </div>
          </div>
        </Card>
      </div>

      {/* Warning for customers needing reassignment */}
      {customers.filter(c => c.hawkerStatus === 'Suspended' || c.hawkerStatus === 'Leave').length > 0 && (
        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-orange-100 dark:bg-orange-900/40 rounded-full flex items-center justify-center">
              <span className="text-orange-600 dark:text-orange-400 text-sm">⚠️</span>
            </div>
            <div>
              <h3 className="text-sm font-medium text-orange-800 dark:text-orange-200">
                {customers.filter(c => c.hawkerStatus === 'Suspended' || c.hawkerStatus === 'Leave').length} customer(s) need reassignment
              </h3>
              <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                Some customers are assigned to hawkers who are currently suspended or on leave. Please reassign them to active hawkers.
              </p>
            </div>
          </div>
        </div>
      )}

      <DataTable
        data={customers}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCustomer(null);
          setFormData({ name: '', address: '', phone: '' });
        }}
        title={editingCustomer ? 'Edit Customer' : 'Add New Customer'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter customer name"
            required
          />
          
          <Input
            label="Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="Enter address"
            required
          />
          
          <Input
            label="Phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="Enter phone number"
            required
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
              {editingCustomer ? 'Update' : 'Add'} Customer
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign Hawker Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => {
          setIsAssignModalOpen(false);
          setAssigningCustomer(null);
          setSelectedHawker('');
        }}
        title="Assign Hawker"
      >
        <form onSubmit={handleAssignHawker} className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Assign a hawker to <strong>{assigningCustomer?.name}</strong>
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Hawker
            </label>
            <select
              value={selectedHawker}
              onChange={(e) => setSelectedHawker(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-neon-cyan focus:border-transparent transition-all duration-300"
              required
            >
              <option value="">Choose a hawker...</option>
              {hawkers
                .filter(hawker => hawker.status === 'Active')
                .map(hawker => (
                  <option key={hawker.id} value={hawker.id}>
                    {hawker.name} - {hawker.area} ({hawker.customers} customers) - Active
                  </option>
                ))}
              {/* Show currently assigned hawker even if not active */}
              {assigningCustomer?.hawkerId && !hawkers.find(h => h.id === assigningCustomer.hawkerId) && (
                <option value={assigningCustomer.hawkerId}>
                  {assigningCustomer.hawker} (Currently Assigned - {assigningCustomer.hawkerStatus})
                </option>
              )}
            </select>

            {/* Show message if no active hawkers available */}
            {hawkers.filter(h => h.status === 'Active').length === 0 && (
              <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-800 dark:text-red-200 font-medium">
                  ⚠️ No active hawkers available for assignment.
                </p>
                <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                  All hawkers are currently suspended or on leave.
                </p>
                <Link
                  to="/hawkers"
                  className="inline-flex items-center mt-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                >
                  → Go to Hawkers Management to change status
                </Link>
              </div>
            )}

            {/* Show suspended/leave hawkers info */}
            {hawkers.filter(h => h.status !== 'Active').length > 0 && (
              <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium">
                  Note: {hawkers.filter(h => h.status !== 'Active').length} hawker(s) are currently unavailable:
                </p>
                <ul className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                  {hawkers
                    .filter(h => h.status !== 'Active')
                    .map(hawker => (
                      <li key={hawker.id}>
                        • {hawker.name} ({hawker.status})
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsAssignModalOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="flex-1"
            >
              Assign Hawker
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default Customers;
