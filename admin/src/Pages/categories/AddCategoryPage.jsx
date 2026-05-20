import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Toast from '../../components/common/Toast';
import categoryService from '../../services/categoryService';

const AddCategoryPage = ({ onCancel, onNavigate }) => {
  const [mainImage, setMainImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [parentCategories, setParentCategories] = useState([]);

  const [form, setForm] = useState({
    categoryName: '',
    slug: '',
    description: '',
    sortOrder: '0',
    parent: '',
    isActive: 'true',
  });

  // Load parent categories for dropdown
  useEffect(() => {
    const load = async () => {
      try {
        const res = await categoryService.getCategories(1, 200, {});
        if (res.success) setParentCategories(res.data || []);
      } catch {
        // non-critical
      }
    };
    load();
  }, []);

  // Auto-generate slug from categoryName
  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'categoryName') {
        updated.slug = value.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      }
      return updated;
    });
  };

  const mainPreview = useMemo(() => {
    if (!mainImage) return '';
    return URL.createObjectURL(mainImage);
  }, [mainImage]);

  useEffect(() => {
    return () => { if (mainPreview) URL.revokeObjectURL(mainPreview); };
  }, [mainPreview]);

  const handleSubmit = async () => {
    setToast(null);

    if (!form.categoryName.trim() || !form.slug.trim()) {
      setToast({ type: 'error', text: 'Category name and slug are required.' });
      return;
    }

    const formData = new FormData();
    formData.append('name', form.categoryName.trim());
    formData.append('categoryName', form.categoryName.trim());
    formData.append('slug', form.slug.trim());
    formData.append('description', form.description.trim());
    formData.append('sortOrder', form.sortOrder || '0');
    formData.append('isActive', form.isActive);
    if (form.parent) formData.append('parent', form.parent);
    if (mainImage) formData.append('image', mainImage);

    try {
      setLoading(true);
      const response = await categoryService.createCategory(formData);
      if (response.success) {
        setToast({ type: 'success', text: 'Category created successfully.' });
        setForm({ categoryName: '', slug: '', description: '', sortOrder: '0', parent: '', isActive: 'true' });
        setMainImage(null);
      } else {
        setToast({ type: 'error', text: response.message || 'Failed to create category.' });
      }
    } catch (err) {
      setToast({ type: 'error', text: err.message || 'Failed to create category.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout onNavigate={onNavigate} activeView="category-management">
      <div className="p-8">
        <Toast toast={toast} onClose={() => setToast(null)} />

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Add New Category</h2>
            <p className="text-sm text-gray-500 mt-1">Fill in the details below to add a new category.</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="px-4 py-2 bg-yellow-400 rounded-md text-xs font-semibold text-black hover:bg-yellow-500 disabled:opacity-60"
            >
              {loading ? 'Saving...' : 'Add Category'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-6">
          {/* Left - main form */}
          <div className="space-y-6">
            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Category Name *</label>
                  <input
                    name="categoryName"
                    value={form.categoryName}
                    onChange={handleFieldChange}
                    placeholder="e.g. Beauty & Cosmetics"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Slug *</label>
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={handleFieldChange}
                    placeholder="auto-generated from name"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">Used in URLs. Auto-generated from name, can be edited.</p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleFieldChange}
                    rows={4}
                    placeholder="Describe the category..."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Parent Category</label>
                    <select
                      name="parent"
                      value={form.parent}
                      onChange={handleFieldChange}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="">None (Root Category)</option>
                      {parentCategories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.categoryName || cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Sort Order</label>
                    <input
                      name="sortOrder"
                      type="number"
                      value={form.sortOrder}
                      onChange={handleFieldChange}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right - image + status */}
          <aside className="space-y-6">
            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Category Image</h3>
              <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center">
                {mainPreview ? (
                  <img src={mainPreview} alt="Preview" className="w-full h-40 object-cover rounded-md" />
                ) : (
                  <div className="text-xs text-gray-500 space-y-1 py-6">
                    <p>Drag & drop image here</p>
                    <p>or click to browse (JPG, PNG, WEBP)</p>
                  </div>
                )}
                <label className="mt-3 inline-flex items-center gap-2 text-xs text-blue-600 cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => setMainImage(e.target.files?.[0] || null)}
                  />
                  {mainPreview ? 'Replace image' : 'Upload image'}
                </label>
              </div>
              {mainImage && (
                <button
                  type="button"
                  onClick={() => setMainImage(null)}
                  className="mt-2 text-xs text-red-500 hover:text-red-700"
                >
                  Remove image
                </button>
              )}
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Status</h3>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Category Status</label>
                <select
                  name="isActive"
                  value={form.isActive}
                  onChange={handleFieldChange}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </section>
          </aside>
        </div>

        <div className="flex justify-end gap-2 mt-8">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-yellow-400 rounded-md text-xs font-semibold text-black hover:bg-yellow-500 disabled:opacity-60"
          >
            {loading ? 'Saving...' : 'Add Category'}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AddCategoryPage;
