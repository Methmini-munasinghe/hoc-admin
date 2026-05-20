import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import apiClient from '../../services/apiClient';
import productService from '../../services/productService';

const emptyVariant = { sku: '', size: '', stockQty: '', price: '', status: 'Active' };
const normalizeImageSlots = (images = []) =>
  Array.from({ length: 3 }, (_, index) => images[index] || '');
const normalizeArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }
  return [];
};

const EditProductPage = ({ productId, onBack, onNavigate }) => {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [mainImage, setMainImage] = useState(null);
  const [mainImageUrl, setMainImageUrl] = useState('');
  const [additionalImages, setAdditionalImages] = useState([null, null, null]);
  const [additionalImageUrls, setAdditionalImageUrls] = useState(['', '', '']);
  const [variants, setVariants] = useState([{ ...emptyVariant }]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const [form, setForm] = useState({
    productName: '',
    description: '',
    categoryId: '',
    brandId: '',
    skuPrefix: '',
    color: '',
    size: '',
    tags: '',
    status: 'Active',
    visibility: 'Public',
    featured: 'No',
    lowStockThreshold: '5',
    basePrice: '',
    salePrice: '',
    costPrice: '',
    taxRate: '',
    discount: '',
    weight: '',
    dimensions: '',
    freeShipping: 'No',
    shippingClass: 'Standard',
  });

  useEffect(() => {
    const loadLookups = async () => {
      try {
        const [categoryRes, brandRes] = await Promise.all([
          apiClient.get('/api/category/getAll?limit=200'),
          apiClient.get('/api/brand/getAll?limit=200'),
        ]);
        if (categoryRes?.success) {
          setCategories(categoryRes.data || []);
        }
        if (brandRes?.success) {
          setBrands(brandRes.data || []);
        }
      } catch (error) {
        console.error('Lookup load failed:', error);
      }
    };

    loadLookups();
  }, []);

  useEffect(() => {
    const loadProduct = async () => {
      if (!productId) return;

      try {
        setLoading(true);
        const response = await productService.getProductById(productId);
        if (response.success) {
          const product = response.data;
          const normalizedCategoryId = product.categoryId?._id || product.categoryId || '';
          const normalizedBrandId = product.brandId?._id || product.brandId || '';

          setForm({
            productName: product.productName || '',
            description: product.description || '',
            categoryId: normalizedCategoryId,
            brandId: normalizedBrandId,
            skuPrefix: product.sellType || '',
            color: product.color || '',
            size: product.size || '',
            tags: Array.isArray(product.tags) ? product.tags.join(', ') : product.tags || '',
            status: product.isActive ? 'Active' : 'Inactive',
            visibility: 'Public',
            featured: product.isFeatured ? 'Yes' : 'No',
            lowStockThreshold: '5',
            basePrice: product.pricing?.basePrice ?? '',
            salePrice: product.pricing?.salePrice ?? '',
            costPrice: product.pricing?.costPrice ?? '',
            taxRate: product.pricing?.taxRate ?? '',
            discount: product.pricing?.discount ?? '',
            weight: product.weight ?? '',
            dimensions: '',
            freeShipping: 'No',
            shippingClass: 'Standard',
          });

          const rawVariants = normalizeArray(product.variantsDetails || product.variants);
          const mappedVariants = rawVariants.map((variant) => ({
            sku: variant.sku || variant.skuSuffix || '',
            size: variant.size || '',
            stockQty: variant.stockQty ?? '',
            price: variant.price ?? '',
            status: variant.status || 'Active',
          }));
          setVariants(mappedVariants.length ? mappedVariants : [{ ...emptyVariant }]);

          setMainImageUrl(product.mainImage || product.image || '');
          const normalizedAdditional = normalizeArray(product.additionalImages);
          setAdditionalImageUrls(normalizeImageSlots(normalizedAdditional));
          setAdditionalImages([null, null, null]);
        } else {
          setMessage({ type: 'error', text: response.message || 'Product not found.' });
        }
      } catch (error) {
        setMessage({ type: 'error', text: error.message || 'Failed to load product.' });
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [productId]);

  const mainPreview = useMemo(() => {
    if (mainImage) return URL.createObjectURL(mainImage);
    return mainImageUrl;
  }, [mainImage, mainImageUrl]);

  const additionalPreviews = useMemo(
    () =>
      additionalImages.map((file, index) =>
        file ? URL.createObjectURL(file) : additionalImageUrls[index] || ''
      ),
    [additionalImages, additionalImageUrls]
  );

  useEffect(() => {
    return () => {
      if (mainImage) {
        URL.revokeObjectURL(mainPreview);
      }
      additionalPreviews.forEach((url) => {
        if (url && url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [mainImage, additionalImages, mainPreview, additionalPreviews]);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleVariantChange = (index, field, value) => {
    setVariants((prev) =>
      prev.map((variant, vIndex) =>
        vIndex === index ? { ...variant, [field]: value } : variant
      )
    );
  };

  const handleAddVariant = () => {
    setVariants((prev) => [...prev, { ...emptyVariant }]);
  };

  const handleRemoveVariant = (index) => {
    setVariants((prev) => prev.filter((_, vIndex) => vIndex !== index));
  };

  const handleAdditionalImageChange = (index, file) => {
    setAdditionalImages((prev) => {
      const next = [...prev];
      next[index] = file;
      return next;
    });
  };

  const handleSubmit = async () => {
    setMessage(null);

    if (!form.productName || !form.description || !form.categoryId) {
      setMessage({ type: 'error', text: 'Please fill product name, description, and category.' });
      return;
    }

    const normalizedVariants = variants
      .filter(
        (variant) =>
          variant.sku || variant.size || variant.stockQty || variant.price || variant.status
      )
      .map((variant) => ({
        sku: variant.sku,
        size: variant.size,
        stockQty: Number(variant.stockQty || 0),
        price: Number(variant.price || 0),
        status: variant.status || 'Active',
      }));

    const totalStock = normalizedVariants.reduce(
      (total, variant) => total + Number(variant.stockQty || 0),
      0
    );

    const pricing = {
      basePrice: Number(form.basePrice || 0),
      salePrice: Number(form.salePrice || 0),
      costPrice: Number(form.costPrice || 0),
      taxRate: Number(form.taxRate || 0),
      discount: Number(form.discount || 0),
    };

    const selectedCategory = categories.find((category) => category._id === form.categoryId);
    const categoryLabel = selectedCategory
      ? selectedCategory.categoryName || selectedCategory.name
      : '';

    const isActive = form.status === 'Active';

    const formData = new FormData();
    formData.append('productName', form.productName);
    formData.append('description', form.description);
    formData.append('categoryId', form.categoryId);
    if (form.brandId) formData.append('brandId', form.brandId);
    formData.append('price', pricing.salePrice || pricing.basePrice || 0);
    formData.append('item_count', totalStock);
    formData.append('weight', form.weight || 0);
    formData.append('color', form.color || 'N/A');
    formData.append('size', form.size || 'N/A');
    formData.append('isActive', isActive ? 'true' : 'false');
    formData.append('categoryType', categoryLabel);
    formData.append('sellType', form.skuPrefix || '');
    formData.append('pricing', JSON.stringify(pricing));
    formData.append('variants', JSON.stringify(normalizedVariants));
    formData.append('tags', form.tags);
    formData.append('isFeatured', form.featured === 'Yes' ? 'true' : 'false');
    formData.append('discountPercentage', pricing.discount || 0);

    if (mainImage) {
      formData.append('mainImage', mainImage);
    }
    additionalImages.filter(Boolean).forEach((file) => formData.append('additionalImages', file));

    try {
      setLoading(true);
      const response = await productService.updateProductWithImages(productId, formData);
      if (response.success) {
        setMessage({ type: 'success', text: 'Product updated successfully.' });
      } else {
        setMessage({ type: 'error', text: response.message || 'Failed to update product.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to update product.' });
    } finally {
      setLoading(false);
    }
  };

  if (!productId) {
    return (
      <DashboardLayout>
        <div className="p-8">
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-sm text-gray-600">
            Select a product to edit.
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout onNavigate={onNavigate} activeView="product-list">
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">Edit Product</h2>
            <p className="text-sm text-gray-500 mt-1">
              Update product details and save your changes.
            </p>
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
              className="px-4 py-2 bg-yellow-400 rounded-md text-xs font-semibold text-black hover:bg-yellow-500"
              disabled={loading}
            >
              Save Changes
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

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-6">
          <div className="space-y-6">
            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Product Name *</label>
                  <input
                    name="productName"
                    value={form.productName}
                    onChange={handleFieldChange}
                    placeholder="e.g. Classic Linen Shirt"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Description *</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleFieldChange}
                    rows={4}
                    placeholder="Describe the product..."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Category *</label>
                    <select
                      name="categoryId"
                      value={form.categoryId}
                      onChange={handleFieldChange}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    >
                      <option value="">Select Category</option>
                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.categoryName || category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">SKU Prefix</label>
                    <input
                      name="skuPrefix"
                      value={form.skuPrefix}
                      onChange={handleFieldChange}
                      placeholder="e.g. DFC-SH"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Brand</label>
                    <select
                      name="brandId"
                      value={form.brandId}
                      onChange={handleFieldChange}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    >
                      <option value="">Select Brand</option>
                      {brands.map((brand) => (
                        <option key={brand._id} value={brand._id}>
                          {brand.name || brand.brandName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Tags</label>
                    <input
                      name="tags"
                      value={form.tags}
                      onChange={handleFieldChange}
                      placeholder="comma separated"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Pricing</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Base Price (Rs)</label>
                  <input
                    name="basePrice"
                    value={form.basePrice}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Sale Price (Rs)</label>
                  <input
                    name="salePrice"
                    value={form.salePrice}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Cost Price (Rs)</label>
                  <input
                    name="costPrice"
                    value={form.costPrice}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Tax Rate (%)</label>
                  <input
                    name="taxRate"
                    value={form.taxRate}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Discount (%)</label>
                  <input
                    name="discount"
                    value={form.discount}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-800">Product Variants</h3>
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="px-3 py-2 rounded-md border border-gray-300 text-xs font-semibold text-gray-700"
                >
                  + Add Variant
                </button>
              </div>
              <div className="space-y-3">
                <div className="hidden md:grid md:grid-cols-[160px_1fr_120px_120px_140px_auto] gap-3 text-[11px] font-semibold text-gray-500 uppercase">
                  <span>SKU</span>
                  <span>Size</span>
                  <span>Stock</span>
                  <span>Price</span>
                  <span>Status</span>
                  <span>Action</span>
                </div>
                {variants.map((variant, index) => (
                  <div
                    key={`variant-${index}`}
                    className="grid md:grid-cols-[160px_1fr_120px_120px_140px_auto] gap-3 items-center"
                  >
                    <input
                      value={variant.sku}
                      onChange={(event) => handleVariantChange(index, 'sku', event.target.value)}
                      placeholder="SKU"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                    <input
                      value={variant.size}
                      onChange={(event) => handleVariantChange(index, 'size', event.target.value)}
                      placeholder="Size (e.g. M)"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                    <input
                      value={variant.stockQty}
                      onChange={(event) => handleVariantChange(index, 'stockQty', event.target.value)}
                      placeholder="Stock"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                    <input
                      value={variant.price}
                      onChange={(event) => handleVariantChange(index, 'price', event.target.value)}
                      placeholder="Price"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                    <select
                      value={variant.status}
                      onChange={(event) => handleVariantChange(index, 'status', event.target.value)}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(index)}
                      className="px-3 py-2 rounded-md border border-gray-300 text-xs text-gray-600"
                      disabled={variants.length === 1}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Shipping Details</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Weight (kg)</label>
                  <input
                    name="weight"
                    value={form.weight}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Dimensions (L x W x H)</label>
                  <input
                    name="dimensions"
                    value={form.dimensions}
                    onChange={handleFieldChange}
                    placeholder="e.g. 30 x 20 x 10"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Free Shipping</label>
                  <select
                    name="freeShipping"
                    value={form.freeShipping}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Shipping Class</label>
                  <input
                    name="shippingClass"
                    value={form.shippingClass}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Product Images</h3>
              <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center">
                {mainPreview ? (
                  <img src={mainPreview} alt="Main preview" className="w-full h-40 object-cover rounded-md" />
                ) : (
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>Drag & drop images here</p>
                    <p>or click to browse (JPG, PNG, WEBP)</p>
                  </div>
                )}
                <label className="mt-3 inline-flex items-center gap-2 text-xs text-blue-600 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => setMainImage(event.target.files?.[0] || null)}
                  />
                  Replace main image
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4">
                {additionalImages.map((file, index) => (
                  <label
                    key={`additional-${index}`}
                    className="h-20 rounded-md border border-dashed border-gray-300 flex items-center justify-center text-xs text-gray-400 cursor-pointer overflow-hidden"
                  >
                    {additionalPreviews[index] ? (
                      <img
                        src={additionalPreviews[index]}
                        alt={`Additional ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>+</span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) =>
                        handleAdditionalImageChange(index, event.target.files?.[0] || null)
                      }
                    />
                  </label>
                ))}
              </div>
              <p className="mt-3 text-xs text-gray-500">
                Uploading new additional images will replace existing ones.
              </p>
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">Status & Visibility</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Visibility</label>
                  <select
                    name="visibility"
                    value={form.visibility}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="Public">Public</option>
                    <option value="Private">Private</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Featured Product</label>
                  <select
                    name="featured"
                    value={form.featured}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Low Stock Threshold</label>
                  <input
                    name="lowStockThreshold"
                    value={form.lowStockThreshold}
                    onChange={handleFieldChange}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </section>

            <section className="bg-white border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-semibold text-gray-800 mb-4">SEO & Meta</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Meta Title</label>
                  <input
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    placeholder="SEO page title"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Meta Description</label>
                  <textarea
                    rows={3}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    placeholder="Short description (150 chars)"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">URL Slug</label>
                  <input
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                    placeholder="classic-linen-shirt"
                  />
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EditProductPage;
