import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import categoryService from '../../services/categoryService';

const EditCategoryPage = ({ categoryId, onBack, onNavigate }) => {
  const [mainImage, setMainImage] = useState(null);
  const [mainImageUrl, setMainImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [parentCategories, setParentCategories] = useState([]);

  const [form, setForm] = useState({
    categoryName: '',
    slug: '',
    description: '',
    sortOrder: '0',
    parent: '',
    isActive: 'true',
  });

  useEffect(() => {
    const loadParents = async () => {
      try {
        const res = await categoryService.getCategories(1, 200, {});
        if (res.success) setParentCategories(res.data || []);
      } catch { /* non-critical */ }
    };
    loadParents();
  }, []);

  useEffect(() => {
    const loadCategory = async () => {
      if (!categoryId) return;
      try {
        setLoading(true);
        const response = await categoryService.getCategoryById(categoryId);
        if (response.success) {
          const cat = response.data;
          setForm({
            categoryName: cat.categoryName || cat.name || '',
            slug: cat.slug || '',
            description: cat.description || '',
            sortOrder: String(cat.sortOrder ?? 0),
            parent: cat.parent?._id || cat.parent || '',
            isActive: cat.isActive ? 'true' : 'false',
          });
          setMainImageUrl(cat.image || '');
        } else {
          setMessage({ type: 'error', text: response.message || 'Category not found.' });
        }
      } catch (err) {
        setMessage({ type: 'error', text: err.message || 'Failed to load category.' });
      } finally {
        setLoading(false);
      }
    };
    loadCategory();
  }, [categoryId]);

  const mainPreview = useMemo(() => {
    if (mainImage) return URL.createObjectURL(mainImage);
    return mainImageUrl;
  }, [mainImage, mainImageUrl]);

  useEffect(() => {
    return () => { if (mainImage) URL.revokeObjectURL(mainPreview); };
  }, [mainImage, mainPreview]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setMessage(null);

    if (!form.categoryName.trim() || !form.slug.trim()) {
      setMessage({ type: 'error', text: 'Category name and slug are required.' });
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
    else formData.append('parent', 'null');
    if (mainImage) formData.append('image', mainImage);

    try {
      setSaving(true);
      const response = await categoryService.updateCategory(categoryId, formData);
      if (response.success) {
        setMessage({ type: 'success', text: 'Category updated successfully.' });
        setMainImageUrl(response.data?.image || mainImageUrl);
        setMainImage(null);
      } else {
        setMessage({ type: 'error', text: response.message || 'Failed to update category.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to update category.' });
    } finally {
      setSaving(false);
    }
  };

  if (!categoryId) {
    return (
      <DashboardLayout onNavigate={onNavigate} activeView="category-management">
        <div className="p-8">
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-sm text-gray-600">
            Select a category to edit.
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onNavigate={onNavigate} activeView="category-management">
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Edit Category</h2>
            <p className="text-sm text-gray-500 mt-1">Update category details and save your changes.</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-md text-xs font-semibold text-gray-700 hover:bg-gray-200"
            >
              Back to List
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving || loading}
              className="px-4 py-2 bg-yellow-400 rounded-md text-xs font-semibold text-black hover:bg-yellow-500 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {message && (
          <div
            className={`mb-6 rounded-md border px-4 py-3 text-sm ${
              message.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center text-sm text-gray-500">
            Loading category...
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_300px] gap-6">
            {/* Left */}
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
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Slug *</label>
                    <input
                      name="slug"
                      value={form.slug}
                      onChange={handleFieldChange}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleFieldChange}
                      rows={4}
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
                        {parentCategories
                          .filter((cat) => cat._id !== categoryId)
                          .map((cat) => (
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

            {/* Right */}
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
                    Replace image
                  </label>
                </div>
                {mainImage && (
                  <button
                    type="button"
                    onClick={() => setMainImage(null)}
                    className="mt-2 text-xs text-red-500 hover:text-red-700"
                  >
                    Remove new image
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
        )}
      </div>
    </DashboardLayout>
  );
};

export default EditCategoryPage;
