import { useState, useEffect } from 'react';
import { leadService } from '../../services/admin/leadService';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  
  // Enhanced filters and views
  const [activeTab, setActiveTab] = useState('all'); // all, active, expired, sold
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sqftRange, setSqftRange] = useState({ min: '', max: '' });
  

  const [analytics, setAnalytics] = useState(null);
  const [cityAnalytics, setCityAnalytics] = useState([]);
  const [brandAnalytics, setBrandAnalytics] = useState([]);
  
  
const [showDetailModal, setShowDetailModal] = useState(false);
const [selectedLead, setSelectedLead] = useState(null);
const [leadDetails, setLeadDetails] = useState(null);
const [leadPurchases, setLeadPurchases] = useState([]);
const [leadInvoices, setLeadInvoices] = useState([]);
const [leadTimeline, setLeadTimeline] = useState([]);
const [visibilityStatus, setVisibilityStatus] = useState(null);
const [detailLoading, setDetailLoading] = useState(false);

  // Ensure leadPurchases is always an array
  const safePurchases = Array.isArray(leadPurchases) ? leadPurchases : [];

  useEffect(() => {
    fetchLeads();
    fetchAnalytics();
  }, [page, limit, activeTab, statusFilter]);

  const fetchAnalytics = async () => {
    try {
      const response = await leadService.getLeadAnalytics();
      
      // The API returns { success: true, data: { totalLeads: 5, ... } }
      // So we need response.data.data to get the actual analytics
      if (response.data && response.data.data) {
        setAnalytics(response.data.data);
      } else {
        // Fallback in case the structure is different
        setAnalytics(response.data);
      }
      
      // Also fetch city and brand analytics
      const [cityResponse, brandResponse] = await Promise.all([
        leadService.getCityAnalytics(),
        leadService.getBrandAnalytics()
      ]);
      
      setCityAnalytics(cityResponse.data || []);
      setBrandAnalytics(brandResponse.data || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setAnalytics(null);
      setCityAnalytics([]);
      setBrandAnalytics([]);
    }
  };

  const fetchLeads = async () => {
    try {
      setLoading(true);
      let response;
      const params = { 
        page, 
        limit,
        search: searchTerm,
        status: statusFilter,
        dateFrom: dateRange.from,
        dateTo: dateRange.to,
        minPrice: priceRange.min,
        maxPrice: priceRange.max,
        minSqft: sqftRange.min,
        maxSqft: sqftRange.max
      };

      if (activeTab === 'expired') {
        response = await leadService.getExpiredLeadsAdmin(params);
      } else {
        if (activeTab !== 'all') {
          params.status = activeTab;
        }
        // Use the comprehensive admin endpoint for admin panel
        response = await leadService.getAllLeadsAdmin(params);
      }

      const list = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.leads)
        ? response.data.leads
        : [];
      setLeads(list);
      const totalCount =
        (typeof response.data?.total === 'number' && response.data.total) ||
        (typeof response.data?.count === 'number' && response.data.count) ||
        0;
      setTotal(totalCount);
    } catch (error) {
      console.error('Error fetching leads:', error);
      setLeads([]); // Set empty array on error
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };
const handleStatusUpdate = async (leadId, status) => {
    try {
      await leadService.updateStatus({ leadId, status });
      fetchLeads();
    } catch (error) {
      console.error('Error updating lead status:', error);
      alert('Error updating lead status');
    }
  };
const handleViewDetails = async (lead) => {
    setSelectedLead(lead);
    setShowDetailModal(true);
    setDetailLoading(true);
    
    try {
      // Fetch comprehensive detailed information
      const [detailsRes, purchasesRes, invoicesRes, timelineRes, visibilityRes] = await Promise.all([
        leadService.getComprehensiveLeadDetails(lead._id),
        leadService.getLeadPurchaseHistory(lead._id),
        leadService.getLeadInvoices(lead._id),
        leadService.getLeadTimeline(lead._id),
        leadService.getLeadVisibilityStatus(lead._id)
      ]);
      
      setLeadDetails(detailsRes.data);
      console.log('Purchase history response:', purchasesRes.data, 'Type:', typeof purchasesRes.data, 'IsArray:', Array.isArray(purchasesRes.data));
      setLeadPurchases(purchasesRes.data || []);
      setLeadInvoices(invoicesRes.data || []);
      setLeadTimeline(timelineRes.data || []);
      setVisibilityStatus(visibilityRes.data);
    } catch (error) {
      console.error('Error fetching lead details:', error);
      // Fallback to basic details
      try {
        const [detailsRes, purchasesRes, invoicesRes] = await Promise.all([
          leadService.getLeadDetails(lead._id),
          leadService.getLeadPurchases(lead._id),
          leadService.getLeadInvoices(lead._id)
        ]);
        
        setLeadDetails(detailsRes.data);
        console.log('Fallback purchase history response:', purchasesRes.data, 'Type:', typeof purchasesRes.data, 'IsArray:', Array.isArray(purchasesRes.data));
        setLeadPurchases(purchasesRes.data || []);
        setLeadInvoices(invoicesRes.data || []);
      } catch (fallbackError) {
        console.error('Error fetching basic lead details:', fallbackError);
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const handleExtendExpiry = async (leadId, days) => {
    try {
      await leadService.extendLeadExpiry(leadId, { days });
      fetchLeads();
      alert('Lead expiry extended successfully');
    } catch (error) {
      console.error('Error extending lead expiry:', error);
      alert('Error extending lead expiry');
    }
  };
const isExpired = (lead) => {
    if (!lead.expiryDate && !lead.createdAt) return false;
    const expiryDate = lead.expiryDate ? new Date(lead.expiryDate) : new Date(new Date(lead.createdAt).getTime() + 48 * 60 * 60 * 1000);
    return expiryDate < new Date();
  };
const getDaysUntilExpiry = (lead) => {
    if (!lead.expiryDate && !lead.createdAt) return null;
    const today = new Date();
    const expiryDate = lead.expiryDate ? new Date(lead.expiryDate) : new Date(new Date(lead.createdAt).getTime() + 48 * 60 * 60 * 1000);
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };
const getVisibilityReason = (lead) => {
    const expired = isExpired(lead);
    const hasSlots = lead.availableSlots > 0;
    const validStatus = ['new', 'in-progress'].includes(lead.status);
    
    if (expired && !hasSlots) return 'Expired & No slots';
    if (expired) return 'Expired (>48h)';
    if (!hasSlots) return 'All slots sold';
    if (!validStatus) return `Status: ${lead.status}`;
    return 'Visible';
  };
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount || 0);
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Comprehensive Lead Management</h1>
        <div className="flex items-center space-x-4">
          <button
            onClick={fetchAnalytics}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            🔄 Refresh Analytics
          </button>
          <div className="text-sm text-gray-600">
            Total: {total} leads
          </div>
        </div>
      </div>

      {/* Analytics Dashboard */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h3 className="text-sm font-medium text-blue-800">Total Leads</h3>
            <p className="text-2xl font-bold text-blue-600">{analytics.totalLeads || 0}</p>
            <p className="text-xs text-blue-600">All time</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <h3 className="text-sm font-medium text-green-800">Active Leads</h3>
            <p className="text-2xl font-bold text-green-600">{analytics.activeLeads || 0}</p>
            <p className="text-xs text-green-600">Visible to sellers</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4 border border-red-200">
            <h3 className="text-sm font-medium text-red-800">Expired Leads</h3>
            <p className="text-2xl font-bold text-red-600">{analytics.expiredLeads || 0}</p>
            <p className="text-xs text-red-600">Hidden from app</p>
          </div>
          <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
            <h3 className="text-sm font-medium text-purple-800">Total Revenue</h3>
            <p className="text-2xl font-bold text-purple-600">{formatCurrency(analytics.totalRevenue || 0)}</p>
            <p className="text-xs text-purple-600">From lead sales</p>
          </div>
        </div>
      )}

      {/* Enhanced Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, project, contact..."
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            >
              <option value="">All Status</option>
              <option value="new">New</option>
              <option value="in-progress">In Progress</option>
              <option value="closed">Closed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Per Page */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Per Page</label>
            <select
              value={limit}
              onChange={(e) => { setPage(1); setLimit(Number(e.target.value)); }}
              className="w-full border rounded-lg px-3 py-2"
            >
              {[10, 20, 50, 100].map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
        </div>

        {/* Date Range and Price/Sqft Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
              <input
                type="date"
                value={dateRange.from}
                onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
              <input
                type="date"
                value={dateRange.to}
                onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Price (₹)</label>
              <input
                type="number"
                value={priceRange.min}
                onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                placeholder="0"
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Price (₹)</label>
              <input
                type="number"
                value={priceRange.max}
                onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                placeholder="100000"
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Sqft</label>
              <input
                type="number"
                value={sqftRange.min}
                onChange={(e) => setSqftRange(prev => ({ ...prev, min: e.target.value }))}
                placeholder="0"
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Sqft</label>
              <input
                type="number"
                value={sqftRange.max}
                onChange={(e) => setSqftRange(prev => ({ ...prev, max: e.target.value }))}
                placeholder="1000"
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <button
            onClick={fetchLeads}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Apply Filters
          </button>
          <button
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('');
              setDateRange({ from: '', to: '' });
              setPriceRange({ min: '', max: '' });
              setSqftRange({ min: '', max: '' });
              setPage(1);
            }}
            className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6">
        {[
          { key: 'all', label: 'All Leads', count: total },
          { key: 'new', label: 'New', count: leads.filter(l => l.status === 'new').length },
          { key: 'in-progress', label: 'In Progress', count: leads.filter(l => l.status === 'in-progress').length },
          { key: 'expired', label: 'Expired', count: leads.filter(l => isExpired(l)).length },
          { key: 'closed', label: 'Closed', count: leads.filter(l => l.status === 'closed').length }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === tab.key
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Enhanced Leads Table */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="overflow-x-auto">
          <table className="min-w-[1400px] w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Project</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Size & Value</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Visibility</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Purchases</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {(Array.isArray(leads) ? leads : []).map((lead) => {
                const statusText = (lead?.status || 'new').toLowerCase();
                const expired = isExpired(lead);
                const daysUntilExpiry = getDaysUntilExpiry(lead);
                const visibilityReason = getVisibilityReason(lead);
                const isVisible = visibilityReason === 'Visible';
                
                const statusClass = expired
                  ? 'bg-red-100 text-red-800'
                  : statusText === 'new'
                  ? 'bg-blue-100 text-blue-800'
                  : statusText === 'in-progress'
                  ? 'bg-yellow-100 text-yellow-800'
                  : statusText === 'closed'
                  ? 'bg-green-100 text-green-800'
                  : statusText === 'cancelled'
                  ? 'bg-gray-200 text-gray-800'
                  : 'bg-gray-100 text-gray-800';

                return (
                  <tr key={lead?._id} className={expired ? 'bg-red-50' : !isVisible ? 'bg-gray-50' : ''}>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>
                        <div>{new Date(lead.createdAt).toLocaleDateString()}</div>
                        <div className="text-xs text-gray-400">
                          {new Date(lead.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <div className="font-medium text-gray-900">
                        {lead.projectInfo?.name || ''}
                      </div>
                      <div className="text-xs text-gray-500">
                        {lead.projectInfo?.type || ''}
                      </div>
                      <div className="text-xs text-gray-400">
                        Stage: {lead.projectInfo?.stage || ''}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-500">
                      <div className="font-medium">{lead.projectInfo?.address?.city || lead.projectInfo?.city || ''}</div>
                      <div className="text-xs text-gray-400 max-w-32 truncate">
                        {lead.projectInfo?.address?.area || lead.projectInfo?.address || ''}
                      </div>
                      <div className="text-xs text-gray-400">
                        PIN: {lead.projectInfo?.pincode || ''}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-500">
                      <div className="font-medium">{lead.contactInfo?.name || ''}</div>
                      <div className="text-xs">{lead.contactInfo?.contactNumber || ''}</div>
                      <div className="text-xs text-gray-400">{lead.contactInfo?.email || ''}</div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="font-medium text-blue-600">
                        {lead.totalSqft || 0} sqft
                      </div>
                      <div className="text-xs text-green-600 font-medium">
                        {formatCurrency(lead.estimatedValue || lead.price || (lead.totalSqft * 10.5))}
                      </div>
                      <div className="text-xs text-gray-400">
                        ₹{(lead.basePricePerSqft || 10.5)}/sqft
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}`}>
                        {expired ? 'EXPIRED' : statusText.toUpperCase()}
                      </span>
                      <div className="text-xs text-gray-400 mt-1">
                        Slots: {lead.availableSlots || 0}/{lead.maxSlots || 6}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                      <div className={`font-medium ${isVisible ? 'text-green-600' : 'text-red-600'}`}>
                        {isVisible ? '✅ Visible' : '❌ Hidden'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {visibilityReason}
                      </div>
                      {daysUntilExpiry !== null && (
                        <div className={`text-xs ${
                          expired ? 'text-red-500' : 
                          daysUntilExpiry <= 1 ? 'text-orange-500' : 
                          'text-gray-400'
                        }`}>
                          {expired ? 'Expired' : `${daysUntilExpiry}d left`}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="font-medium text-blue-600">
                        {lead.purchaseCount || (lead.seller?.length || 0)} purchases
                      </div>
                      <div className="text-xs text-green-600 font-medium">
                        {formatCurrency(lead.totalRevenue || ((lead.seller?.length || 0) * (lead.dynamicSlotPrice || 0)))}
                      </div>
                      <div className="text-xs text-gray-400">
                        Avg: {formatCurrency(lead.seller?.length > 0 ? (lead.totalRevenue || ((lead.seller?.length || 0) * (lead.dynamicSlotPrice || 0))) / lead.seller.length : 0)}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium space-y-1">
                      <div className="flex flex-col space-y-1">
                        <button
                          onClick={() => handleViewDetails(lead)}
                          className="text-blue-600 hover:text-blue-800 text-xs"
                        >
                          View Details
                        </button>
                        <select
                          value={statusText}
                          onChange={(e) => handleStatusUpdate(lead._id, e.target.value)}
                          className="border rounded px-2 py-1 text-xs"
                        >
                          <option value="new">New</option>
                          <option value="in-progress">In Progress</option>
                          <option value="closed">Closed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        {expired && (
                          <button
                            onClick={() => handleExtendExpiry(lead._id, 30)}
                            className="text-green-600 hover:text-green-800 text-xs"
                          >
                            Extend 30d
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <button
          disabled={page === 1}
          onClick={() => setPage(p => Math.max(1, p - 1))}
          className={`px-4 py-2 rounded ${page === 1 ? 'bg-gray-200 text-gray-500' : 'bg-gray-800 text-white'}`}
        >
          Previous
        </button>
        <div className="text-sm text-gray-700">
          Page {page} of {Math.ceil(total / limit)} ({total} total)
        </div>
        <button
          disabled={total && page * limit >= total}
          onClick={() => setPage(p => p + 1)}
          className={`px-4 py-2 rounded ${(total && page * limit >= total) ? 'bg-gray-200 text-gray-500' : 'bg-gray-800 text-white'}`}
        >
          Next
        </button>
      </div>

      {/* Comprehensive Lead Detail Modal */}
      {showDetailModal && selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-7xl max-h-[95vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Comprehensive Lead Analysis - {selectedLead.projectInfo?.name}
                  </h2>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      isExpired(selectedLead) ? 'bg-red-100 text-red-800' :
                      selectedLead.status === 'new' ? 'bg-blue-100 text-blue-800' :
                      selectedLead.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                      selectedLead.status === 'closed' ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {isExpired(selectedLead) ? 'EXPIRED' : selectedLead.status?.toUpperCase()}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      getVisibilityReason(selectedLead) === 'Visible' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {getVisibilityReason(selectedLead) === 'Visible' ? '✅ Visible in App' : '❌ Hidden from App'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              {detailLoading ? (
                <div className="text-center py-8">Loading comprehensive lead information...</div>
              ) : (
                <div className="space-y-6">
                  {/* Lead Overview Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <h3 className="text-sm font-medium text-blue-800">Total Size</h3>
                      <p className="text-2xl font-bold text-blue-600">{selectedLead.totalSqft || 0} sqft</p>
                      <p className="text-xs text-blue-600">Project area</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                      <h3 className="text-sm font-medium text-green-800">Lead Value</h3>
                      <p className="text-2xl font-bold text-green-600">{formatCurrency(selectedLead.estimatedValue || selectedLead.price || (selectedLead.totalSqft * 10.5))}</p>
                      <p className="text-xs text-green-600">₹{selectedLead.basePricePerSqft || 10.5}/sqft</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                      <h3 className="text-sm font-medium text-purple-800">Slots</h3>
                      <p className="text-2xl font-bold text-purple-600">{selectedLead.availableSlots || 0}/{selectedLead.maxSlots || 6}</p>
                      <p className="text-xs text-purple-600">{formatCurrency(selectedLead.dynamicSlotPrice || 0)} per slot</p>
                    </div>
                    <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                      <h3 className="text-sm font-medium text-orange-800">Revenue</h3>
                      <p className="text-2xl font-bold text-orange-600">{formatCurrency(safePurchases.reduce((sum, p) => sum + (p.amount || 0), 0))}</p>
                      <p className="text-xs text-orange-600">{safePurchases.length} purchases</p>
                    </div>
                  </div>

                  {/* Visibility Status Analysis */}
                  {visibilityStatus && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="text-lg font-semibold mb-3">Lead Visibility Analysis</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-gray-800 mb-2">Current Status</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>Visible to Sellers:</span>
                              <span className={visibilityStatus.isVisible ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                                {visibilityStatus.isVisible ? '✅ YES' : '❌ NO'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Age:</span>
                              <span className={visibilityStatus.hoursSinceCreation > 48 ? 'text-red-600' : 'text-green-600'}>
                                {visibilityStatus.hoursSinceCreation?.toFixed(1)}h ({visibilityStatus.hoursSinceCreation > 48 ? 'Expired' : 'Active'})
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>Available Slots:</span>
                              <span className={selectedLead.availableSlots > 0 ? 'text-green-600' : 'text-red-600'}>
                                {selectedLead.availableSlots}/{selectedLead.maxSlots}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800 mb-2">Hiding Reasons</h4>
                          <div className="space-y-1 text-sm">
                            {visibilityStatus.reasons?.map((reason, index) => (
                              <div key={index} className="text-red-600">• {reason}</div>
                            ))}
                            {(!visibilityStatus.reasons || visibilityStatus.reasons.length === 0) && (
                              <div className="text-green-600">• Lead is visible to sellers</div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Lead Information */}
                    <div className="space-y-6">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold mb-3">Project Information</h3>
                        <div className="space-y-2 text-sm">
                          <div><span className="font-medium">Name:</span> {selectedLead.projectInfo?.name}</div>
                          <div><span className="font-medium">Type:</span> {selectedLead.projectInfo?.type}</div>
                          <div><span className="font-medium">City:</span> {selectedLead.projectInfo?.address?.city || selectedLead.projectInfo?.city}</div>
                          <div><span className="font-medium">Area:</span> {selectedLead.projectInfo?.address?.area || selectedLead.projectInfo?.area}</div>
                          <div><span className="font-medium">Address:</span> {selectedLead.projectInfo?.address || ''}</div>
                          <div><span className="font-medium">Pincode:</span> {selectedLead.projectInfo?.pincode}</div>
                          <div><span className="font-medium">Stage:</span> {selectedLead.projectInfo?.stage}</div>
                          <div><span className="font-medium">Timeline:</span> {selectedLead.projectInfo?.timeline}</div>
                          <div><span className="font-medium">Total Area:</span> {selectedLead.totalSqft} sq ft</div>
                          <div><span className="font-medium">Total Quantity:</span> {selectedLead.totalQuantity} items</div>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold mb-3">Contact Information</h3>
                        <div className="space-y-2 text-sm">
                          <div><span className="font-medium">Name:</span> {selectedLead.contactInfo?.name}</div>
                          <div><span className="font-medium">Email:</span> {selectedLead.contactInfo?.email}</div>
                          <div><span className="font-medium">Phone:</span> {selectedLead.contactInfo?.contactNumber}</div>
                          <div><span className="font-medium">WhatsApp:</span> {selectedLead.contactInfo?.whatsappNumber || 'Same as phone'}</div>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold mb-3">Pricing & Slots Analysis</h3>
                        <div className="space-y-2 text-sm">
                          <div><span className="font-medium">Base Price/Sqft:</span> ₹{selectedLead.basePricePerSqft || 10.5}</div>
                          <div><span className="font-medium">Dynamic Slot Price:</span> {formatCurrency(selectedLead.dynamicSlotPrice || 0)}</div>
                          <div><span className="font-medium">Max Slots:</span> {selectedLead.maxSlots || 6}</div>
                          <div><span className="font-medium">Available Slots:</span> {selectedLead.availableSlots || 0}</div>
                          <div><span className="font-medium">Over Profit Lead:</span> {selectedLead.overProfit ? 'Yes' : 'No'}</div>
                          <div><span className="font-medium">Lead Type:</span> {selectedLead.totalSqft <= 50 ? 'Small Lead (≤50 sqft)' : 'Large Lead (>50 sqft)'}</div>
                        </div>
                      </div>

                      {/* Quote Details */}
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold mb-3">Quote Details ({selectedLead.quotes?.length || 0})</h3>
                        <div className="max-h-64 overflow-y-auto">
                          {selectedLead.quotes?.length > 0 ? (
                            <div className="space-y-3">
                              {selectedLead.quotes.map((quote, index) => (
                                <div key={index} className="bg-white rounded p-3 border">
                                  <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div><span className="font-medium">Product:</span> {quote.productType}</div>
                                    <div><span className="font-medium">Color:</span> {quote.color}</div>
                                    <div><span className="font-medium">Size:</span> {quote.height}" × {quote.width}"</div>
                                    <div><span className="font-medium">Quantity:</span> {quote.quantity}</div>
                                    <div><span className="font-medium">Sqft:</span> {quote.sqft}</div>
                                    <div><span className="font-medium">Location:</span> {quote.installationLocation}</div>
                                  </div>
                                  {quote.remark && (
                                    <div className="mt-2 text-xs text-gray-600">
                                      <span className="font-medium">Remark:</span> {quote.remark}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-gray-500 text-center py-4">No quotes available</div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Purchases, Timeline, and Analytics */}
                    <div className="space-y-6">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold mb-3">Purchase History ({leadPurchases.length})</h3>
                        <div className="max-h-64 overflow-y-auto">
                          {safePurchases.length > 0 ? (
                            <div className="space-y-3">
                              {safePurchases.map((purchase, index) => (
                                <div key={index} className="bg-white rounded p-3 border">
                                  <div className="flex justify-between items-start mb-2">
                                    <div>
                                      <div className="font-medium text-sm">{purchase.sellerName || purchase.buyerName}</div>
                                      <div className="text-xs text-gray-500">{purchase.sellerEmail || purchase.buyerEmail}</div>
                                      <div className="text-xs text-gray-500">{purchase.sellerPhone || purchase.buyerPhone}</div>
                                    </div>
                                    <div className="text-right">
                                      <div className="font-medium text-green-600">{formatCurrency(purchase.amount || purchase.pricePaid)}</div>
                                      <div className="text-xs text-gray-500">{new Date(purchase.purchaseDate || purchase.purchasedAt).toLocaleDateString()}</div>
                                    </div>
                                  </div>
                                  <div className="text-xs text-gray-600">
                                    <div>Company: {purchase.sellerCompany || purchase.buyerCompany || 'N/A'}</div>
                                    <div>City: {purchase.sellerCity || purchase.buyerCity || 'N/A'}</div>
                                    <div>Brand: {purchase.brandOfProfileUsed || 'N/A'}</div>
                                    {purchase.freeQuotaUsed > 0 && (
                                      <div>Free Quota Used: {purchase.freeQuotaUsed} sqft</div>
                                    )}
                                    <div>Payment Status: 
                                      <span className={`ml-1 px-2 py-1 rounded ${
                                        (purchase.paymentStatus || 'completed') === 'completed' ? 'bg-green-100 text-green-800' :
                                        (purchase.paymentStatus || 'completed') === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-red-100 text-red-800'
                                      }`}>
                                        {purchase.paymentStatus || 'completed'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-gray-500 text-center py-4">No purchases yet</div>
                          )}
                        </div>
                      </div>

                      {/* Timeline */}
                      {leadTimeline && leadTimeline.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-4">
                          <h3 className="text-lg font-semibold mb-3">Lead Timeline</h3>
                          <div className="max-h-64 overflow-y-auto">
                            <div className="space-y-3">
                              {leadTimeline.map((event, index) => (
                                <div key={index} className="flex items-start space-x-3">
                                  <div className={`w-3 h-3 rounded-full mt-1 ${
                                    event.type === 'created' ? 'bg-blue-500' :
                                    event.type === 'purchased' ? 'bg-green-500' :
                                    event.type === 'expired' ? 'bg-red-500' :
                                    'bg-gray-500'
                                  }`}></div>
                                  <div className="flex-1">
                                    <div className="text-sm font-medium">{event.title}</div>
                                    <div className="text-xs text-gray-500">{event.description}</div>
                                    <div className="text-xs text-gray-400">{new Date(event.timestamp).toLocaleString()}</div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold mb-3">Invoices ({leadInvoices.length})</h3>
                        <div className="max-h-64 overflow-y-auto">
                          {leadInvoices.length > 0 ? (
                            <div className="space-y-3">
                              {leadInvoices.map((invoice, index) => (
                                <div key={index} className="bg-white rounded p-3 border">
                                  <div className="flex justify-between items-start mb-2">
                                    <div>
                                      <div className="font-medium text-sm">Invoice #{invoice.invoiceNumber}</div>
                                      <div className="text-xs text-gray-500">To: {invoice.buyerName}</div>
                                    </div>
                                    <div className="text-right">
                                      <div className="font-medium text-blue-600">{formatCurrency(invoice.amount)}</div>
                                      <div className="text-xs text-gray-500">{new Date(invoice.invoiceDate).toLocaleDateString()}</div>
                                    </div>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className={`px-2 py-1 rounded text-xs ${
                                      invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                                      invoice.status === 'sent' ? 'bg-blue-100 text-blue-800' :
                                      invoice.status === 'overdue' ? 'bg-red-100 text-red-800' :
                                      'bg-gray-100 text-gray-800'
                                    }`}>
                                      {invoice.status}
                                    </span>
                                    <button className="text-blue-600 hover:text-blue-800 text-xs">
                                      Download PDF
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-gray-500 text-center py-4">No invoices generated</div>
                          )}
                        </div>
                      </div>

                      {/* Revenue Summary */}
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                        <h3 className="text-lg font-semibold mb-3 text-blue-800">Revenue & Performance Analysis</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <div className="text-gray-600">Total Purchases</div>
                            <div className="text-xl font-bold text-blue-600">{leadPurchases.length}</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Total Revenue</div>
                            <div className="text-xl font-bold text-green-600">
                              {formatCurrency(safePurchases.reduce((sum, p) => sum + (p.amount || p.pricePaid || 0), 0))}
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-600">Avg. Purchase</div>
                            <div className="text-lg font-semibold text-gray-800">
                              {formatCurrency(safePurchases.length > 0 ? 
                                safePurchases.reduce((sum, p) => sum + (p.amount || p.pricePaid || 0), 0) / safePurchases.length : 0
                              )}
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-600">Slot Utilization</div>
                            <div className="text-lg font-semibold text-gray-800">
                              {((selectedLead.maxSlots - selectedLead.availableSlots) / selectedLead.maxSlots * 100).toFixed(1)}%
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-600">Revenue/Sqft</div>
                            <div className="text-lg font-semibold text-purple-600">
                              {formatCurrency(selectedLead.totalSqft > 0 ? 
                                safePurchases.reduce((sum, p) => sum + (p.amount || p.pricePaid || 0), 0) / selectedLead.totalSqft : 0
                              )}
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-600">Days Active</div>
                            <div className="text-lg font-semibold text-gray-800">
                              {Math.ceil((new Date() - new Date(selectedLead.createdAt)) / (1000 * 60 * 60 * 24))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leads;

