import { useCallback, useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatsCard from '../../components/common/StatsCard';
import ProductTable from '../../components/common/ProductTable';
import TablePagination from '../../components/common/Pagination';
import Toast from '../../components/common/Toast';
import apiClient from '../../services/apiClient';
import productService from '../../services/productService';

const ProductListPage = ({ onAddProduct, onEditProduct, onNavigate }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [searchDraft, setSearchDraft] = useState('');
  const [categoryDraft, setCategoryDraft] = useState('all');
  const [statusDraft, setStatusDraft] = useState('all');
  const [sortDraft, setSortDraft] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOption, setSortOption] = useState('newest');
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [confirmState, setConfirmState] = useState({ open: false, ids: [] });
  const [viewProduct, setViewProduct] = useState(null);
  const [bulkProcessing, setBulkProcessing] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeListings: 0,
    outOfStock: 0,
    drafts: 0,
  });

  const itemsPerPage = 10;

  const selectedCategoryLabel = useMemo(() => {
    if (categoryFilter === 'all') return '';
    const match = categories.find((category) => category._id === categoryFilter);
    return match?.categoryName || match?.name || '';
  }, [categories, categoryFilter]);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const filters = { includeInactive: true };
      if (searchQuery.trim()) filters.q = searchQuery.trim();
      if (categoryFilter !== 'all') {
        filters.categoryId = categoryFilter;
        if (selectedCategoryLabel) filters.categoryLabel = selectedCategoryLabel;
      }
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (sortOption) filters.sort = sortOption;

      const response = await productService.getProducts(currentPage, itemsPerPage, filters);

      if (response.success) {
        setProducts(response.data || []);
        setTotalItems(response.total || 0);
        const responseStats = response.stats || {};
        setStats({
          totalProducts: responseStats.total ?? response.total ?? 0,
          activeListings: responseStats.activeListings ?? response.activeListings ?? 0,
          outOfStock: responseStats.outOfStock ?? response.outOfStock ?? 0,
          drafts: responseStats.drafts ?? response.drafts ?? 0,
        });
        setSelectedIds(new Set());
      } else {
        setError(response.message || 'Failed to fetch products');
      }
    } catch (err) {
      setError(err.message || 'Error fetching products');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    itemsPerPage,
    searchQuery,
    categoryFilter,
    statusFilter,
    sortOption,
    selectedCategoryLabel,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await apiClient.get('/api/category/getAll?limit=200');
        if (response?.success) {
          setCategories(response.data || []);
        }
      } catch (err) {
        console.error('Category load failed:', err);
      }
    };

    loadCategories();
  }, []);

  const filteredProducts = products;
  const totalPages = Math.ceil((totalItems || 0) / itemsPerPage);
  const paginatedProducts = filteredProducts;

  const selectedIdList = useMemo(() => Array.from(selectedIds), [selectedIds]);
  const visibleIds = useMemo(() => filteredProducts.map((product) => product.id), [filteredProducts]);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));
  const someSelected = visibleIds.some((id) => selectedIds.has(id));

  const toggleSelectAll = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExportCsv = () => {
    if (!filteredProducts.length) {
      setToast({ type: 'error', text: 'No products to export.' });
      return;
    }

    const headers = ['Name', 'SKU', 'Category', 'Price', 'Stock', 'Status'];
    const rows = filteredProducts.map((product) => [
      product.name || '',
      product.sku || '',
      product.category || '',
      product.price || '0',
      product.stock ?? 0,
      product.status || '',
    ]);

    const escapeValue = (value) => {
      const stringValue = String(value ?? '');
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    };

    const csvContent = [headers, ...rows].map((row) => row.map(escapeValue).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `products_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBulkStatus = async (isActive) => {
    if (!selectedIdList.length) {
      setToast({ type: 'error', text: 'Select products first.' });
      return;
    }

    try {
      setBulkProcessing(true);
      await Promise.all(
        selectedIdList.map((id) => productService.updateProduct(id, { isActive }))
      );
      setToast({
        type: 'success',
        text: isActive ? 'Products activated.' : 'Products deactivated.'
      });
      fetchProducts();
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Bulk update failed.' });
    } finally {
      setBulkProcessing(false);
    }
  };

  const handleDelete = async (ids) => {
    if (!ids.length) {
      setToast({ type: 'error', text: 'Select products first.' });
      return;
    }

    try {
      setBulkProcessing(true);
      await Promise.all(ids.map((id) => productService.deleteProduct(id)));
      setToast({ type: 'success', text: 'Product(s) deleted.' });
      setConfirmState({ open: false, ids: [] });
      fetchProducts();
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Delete failed.' });
    } finally {
      setBulkProcessing(false);
    }
  };

  const openDeleteConfirm = (ids) => {
    setConfirmState({ open: true, ids });
  };

  const handleBulkDeleteClick = () => {
    if (!selectedIdList.length) {
      setToast({ type: 'error', text: 'Select products first.' });
      return;
    }
    openDeleteConfirm(selectedIdList);
  };

  const applyFilters = () => {
    setSearchQuery(searchDraft);
    setCategoryFilter(categoryDraft);
    setStatusFilter(statusDraft);
    setSortOption(sortDraft);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearchDraft('');
    setCategoryDraft('all');
    setStatusDraft('all');
    setSortDraft('newest');
    setSearchQuery('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setSortOption('newest');
    setCurrentPage(1);
  };

  return (
    <DashboardLayout onNavigate={onNavigate} activeView="product-list">
      <div className="p-8">
        <Toast toast={toast} onClose={() => setToast(null)} />
        {/* Page Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-semibold text-gray-900">Product List</h2>
          <p className="text-sm text-gray-500 mt-2">Manage all products in your catalogue.</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium">Error: {error}</p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatsCard
            title="Total Products"
            value={stats.totalProducts}
            cardClass="bg-sky-100"
            valueClass="text-sky-700"
            accentClass="bg-sky-500"
          />
          <StatsCard
            title="Active Listings"
            value={stats.activeListings}
            cardClass="bg-emerald-100"
            valueClass="text-emerald-700"
            accentClass="bg-emerald-500"
          />
          <StatsCard
            title="Out Of Stock"
            value={stats.outOfStock}
            cardClass="bg-amber-100"
            valueClass="text-amber-700"
            accentClass="bg-amber-500"
          />
          <StatsCard
            title="Drafts"
            value={stats.drafts}
            cardClass="bg-indigo-100"
            valueClass="text-indigo-700"
            accentClass="bg-indigo-500"
          />
        </div>

        {/* Toolbar */}
        <div className="bg-white/90 p-4 rounded-xl shadow-sm border border-gray-200/80 mb-5 flex flex-wrap gap-3 items-center">
          {/* Search Bar */}
          <div className="flex-1 min-w-64">
            <input
              type="text"
              placeholder="Search by name, SKU or category..."
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex gap-2 flex-wrap">
            <select
              value={categoryDraft}
              onChange={(event) => setCategoryDraft(event.target.value)}
              className="px-3.5 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-medium text-gray-700"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.categoryName || category.name}
                </option>
              ))}
            </select>
            <select
              value={statusDraft}
              onChange={(event) => setStatusDraft(event.target.value)}
              className="px-3.5 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-medium text-gray-700"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="low">Low Stock</option>
              <option value="out">Out Of Stock</option>
            </select>
            <select
              value={sortDraft}
              onChange={(event) => setSortDraft(event.target.value)}
              className="px-3.5 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-medium text-gray-700"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="stock-asc">Stock: Low to High</option>
              <option value="stock-desc">Stock: High to Low</option>
              <option value="name-asc">Name: A-Z</option>
              <option value="name-desc">Name: Z-A</option>
            </select>
            <button
              type="button"
              onClick={applyFilters}
              className="px-3.5 py-2 bg-blue-600 border border-blue-600 rounded-md text-xs font-semibold text-white hover:bg-blue-700"
            >
              Filter
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="px-3.5 py-2 bg-white border border-gray-300 rounded-md text-xs font-medium text-gray-600 hover:bg-gray-100"
            >
              Reset
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 ml-auto">
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-semibold text-gray-600 hover:bg-gray-200"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={onAddProduct}
              className="px-4 py-2 bg-yellow-400 rounded-md text-xs font-semibold text-black hover:bg-yellow-500 shadow-sm"
            >
              + Add Product
            </button>
          </div>
        </div>

        {/* Bulk Actions */}
        <div className="bg-white/90 p-4 rounded-xl shadow-sm border border-gray-200/80 mb-5 flex items-center gap-6">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-800">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
              className="cursor-pointer"
            />
            <span>Select All</span>
          </label>

          <div className="flex gap-2 ml-auto">
            <button
              type="button"
              onClick={() => handleBulkStatus(true)}
              disabled={bulkProcessing}
              className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-medium text-gray-600 hover:bg-gray-200 disabled:opacity-60"
            >
              Activate
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus(false)}
              disabled={bulkProcessing}
              className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-medium text-gray-600 hover:bg-gray-200 disabled:opacity-60"
            >
              Deactivate
            </button>
            <button
              type="button"
              onClick={handleBulkDeleteClick}
              disabled={bulkProcessing}
              className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
            >
              Delete
            </button>
          </div>
        </div>

        {/* Product Table */}
        {loading ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">Loading products...</p>
          </div>
        ) : paginatedProducts.length > 0 ? (
          <ProductTable
            products={paginatedProducts}
            onEdit={onEditProduct}
            onView={(product) => setViewProduct(product)}
            onDelete={(id) => openDeleteConfirm([id])}
            selectedIds={selectedIds}
            onToggleAll={toggleSelectAll}
            onToggleOne={toggleSelectOne}
            allSelected={allSelected}
            someSelected={someSelected}
          />
        ) : (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">No products found</p>
          </div>
        )}

        {/* Pagination */}
        {!loading && paginatedProducts.length > 0 && (
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      {confirmState.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-lg">
            <h3 className="text-base font-semibold text-gray-800">Confirm Delete</h3>
            <p className="mt-2 text-sm text-gray-600">
              Are you sure you want to delete the selected product(s)? This will deactivate them.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmState({ open: false, ids: [] })}
                className="px-3 py-2 text-xs font-semibold text-gray-600 border border-gray-300 rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(confirmState.ids)}
                className="px-3 py-2 text-xs font-semibold text-white bg-red-600 rounded-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {viewProduct && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-800">Product Details</h3>
              <button
                type="button"
                onClick={() => setViewProduct(null)}
                className="text-sm font-semibold text-gray-500"
              >
                Close
              </button>
            </div>
            <div className="mt-4 grid gap-3 text-sm text-gray-700">
              <div className="flex items-center gap-3">
                <img
                  src={viewProduct.image}
                  alt={viewProduct.name}
                  className="w-14 h-14 rounded-md object-cover border border-gray-200"
                />
                <div>
                  <p className="text-sm font-semibold text-gray-800">{viewProduct.name}</p>
                  <p className="text-xs text-gray-500">SKU: {viewProduct.sku}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500">Category</p>
                  <p className="font-medium">{viewProduct.category}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <p className="font-medium">{viewProduct.status}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Price</p>
                  <p className="font-medium">Rs {viewProduct.price}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Stock</p>
                  <p className="font-medium">{viewProduct.stock}</p>
                </div>
              </div>
              {viewProduct.description && (
                <div>
                  <p className="text-xs text-gray-500">Description</p>
                  <p className="text-sm text-gray-700">{viewProduct.description}</p>
                </div>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setViewProduct(null)}
                className="px-3 py-2 text-xs font-semibold text-gray-600 border border-gray-300 rounded-md"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewProduct(null);
                  onEditProduct?.(viewProduct.id);
                }}
                className="px-3 py-2 text-xs font-semibold text-white bg-blue-600 rounded-md"
              >
                Edit Product
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ProductListPage;
