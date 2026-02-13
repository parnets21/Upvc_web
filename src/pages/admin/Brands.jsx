import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE } from '../../config/api';

const Brands = () => {
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [filterCategory, setFilterCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    categoryId: '',
    name: '',
    description: '',
    isActive: true
  });

  const buildUrl = (path) => `${API_BASE}/${path}`;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setError(null);
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      
      const [brandsRes, categoriesRes] = await Promise.all([
        axios.get(buildUrl('api/brands'), {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(buildUrl('api/categories'), {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setBrands(brandsRes.data.brands || []);
      setCategories(categoriesRes.data || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.response?.data?.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('adminToken');
      
      if (editingBrand) {
        await axios.put(
          buildUrl(`api/brands/${editingBrand._id}`),
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Brand updated successfully!');
      } else {
        await axios.post(
          buildUrl('api/brands'),
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Brand created successfully!');
      }

      fetchData();
      handleCloseModal();
    } catch (err) {
      console.error('Error saving brand:', err);
      alert(err.response?.data?.message || 'Failed to save brand');
    }
  };

  const handleEdit = (brand) => {
    setEditingBrand(brand);
    setFormData({
      categoryId: brand.categoryId._id,
      name: brand.name,
      description: brand.description || '',
      isActive: brand.isActive
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this brand?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      await axios.delete(buildUrl(`api/brands/${id}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Brand deleted successfully!');
      fetchData();
    } catch (err) {
      console.error('Error deleting brand:', err);
      alert(err.response?.data?.message || 'Failed to delete brand');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBrand(null);
    setFormData({
      categoryId: '',
      name: '',
      description: '',
      isActive: true
    });
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c._id === categoryId);
    return category ? category.name : 'Unknown';
  };

  // Filter brands based on category and search query
  const filteredBrands = brands.filter(brand => {
    const matchesCategory = !filterCategory || brand.categoryId?._id === filterCategory;
    const matchesSearch = !searchQuery || 
      brand.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      brand.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Group brands by category
  const brandsByCategory = filteredBrands.reduce((acc, brand) => {
    const categoryId = brand.categoryId?._id || 'uncategorized';
    const categoryName = brand.categoryId?.name || 'Uncategorized';
    
    if (!acc[categoryId]) {
      acc[categoryId] = {
        name: categoryName,
        brands: []
      };
    }
    acc[categoryId].brands.push(brand);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading brands...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Brand Management</h1>
          <p className="text-gray-600 mt-1">Manage brands organized by categories</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 flex items-center gap-2 shadow-lg transition-all"
        >
          <span className="text-xl">+</span>
          Add New Brand
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Filter Section */}
      <div className="bg-white shadow-md rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              🏷️ Filter by Category
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              🔍 Search Brands
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or description..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        </div>
        {(filterCategory || searchQuery) && (
          <div className="mt-3 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              📊 Showing {filteredBrands.length} of {brands.length} brands
            </p>
            <button
              onClick={() => {
                setFilterCategory('');
                setSearchQuery('');
              }}
              className="text-sm bg-gray-100 px-3 py-1 rounded hover:bg-gray-200 transition-colors"
            >
              ✕ Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Brands Grouped by Category */}
      <div className="space-y-6">
        {Object.keys(brandsByCategory).length === 0 ? (
          <div className="bg-white shadow-md rounded-lg p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              {brands.length === 0 ? 'No Brands Yet' : 'No Brands Match Your Filters'}
            </h3>
            <p className="text-gray-500 mb-4">
              {brands.length === 0 
                ? 'Get started by adding your first brand!' 
                : 'Try adjusting your filters or search query.'}
            </p>
            {brands.length === 0 && (
              <button
                onClick={() => setShowModal(true)}
                className="bg-black text-white px-6 py-2 rounded-lg hover:bg-gray-800 inline-flex items-center gap-2"
              >
                <span className="text-xl">+</span>
                Add First Brand
              </button>
            )}
          </div>
        ) : (
          Object.entries(brandsByCategory).map(([categoryId, categoryData]) => (
            <div key={categoryId} className="bg-white shadow-md rounded-lg overflow-hidden">
              {/* Category Header */}
              <div className="bg-gradient-to-r from-gray-800 to-gray-700 text-white px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📁</span>
                    <div>
                      <h2 className="text-xl font-bold">{categoryData.name}</h2>
                      <p className="text-sm text-gray-300">
                        {categoryData.brands.length} {categoryData.brands.length === 1 ? 'brand' : 'brands'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Brands Grid */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryData.brands.map((brand) => (
                  <div
                    key={brand._id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow bg-gray-50"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1">
                          {brand.name}
                        </h3>
                        <span
                          className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
                            brand.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {brand.isActive ? '✓ Active' : '✕ Inactive'}
                        </span>
                      </div>
                    </div>
                    
                    {brand.description && (
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {brand.description}
                      </p>
                    )}
                    
                    <div className="flex gap-2 pt-3 border-t border-gray-200">
                      <button
                        onClick={() => handleEdit(brand)}
                        className="flex-1 bg-blue-500 text-white px-3 py-2 rounded text-sm hover:bg-blue-600 transition-colors"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(brand._id)}
                        className="flex-1 bg-red-500 text-white px-3 py-2 rounded text-sm hover:bg-red-600 transition-colors"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
                {editingBrand ? 'Edit Brand' : 'Add New Brand'}
              </h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="shadow border rounded w-full py-2 px-3 text-gray-700"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Brand Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="shadow border rounded w-full py-2 px-3 text-gray-700"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="shadow border rounded w-full py-2 px-3 text-gray-700"
                    rows="3"
                  />
                </div>

                <div className="mb-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">Active</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800"
                  >
                    {editingBrand ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Brands;
