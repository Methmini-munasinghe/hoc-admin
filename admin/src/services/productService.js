import apiClient from './apiClient';

const API_URL = import.meta.env.VITE_API_URL;

// Transform backend product data to frontend format
const LOW_STOCK_THRESHOLD = 5;

const getStatus = (product) => {
  const stockQty = Number(product.item_count ?? 0);

  if (!product.isActive) return 'Draft';
  if (stockQty === 0) return 'Out Of Stock';
  if (stockQty <= LOW_STOCK_THRESHOLD) return 'Low Stock';
  return 'Active';
};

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

const transformProduct = (product) => {
  const stockQty = Number(product.item_count ?? 0);
  const categoryId = product.categoryId?._id || product.categoryId || '';
  const brandId = product.brandId?._id || product.brandId || '';
  const variants = normalizeArray(product.variants);
  const additionalImages = normalizeArray(product.additionalImages);
  const categoryLabel =
    product.categoryType ||
    product.categoryId?.categoryName ||
    product.categoryId?.name ||
    product.categoryId ||
    'N/A';

  return {
    id: product._id,
    name: product.productName,
    image: product.mainImage,
    variants: variants.length || 0,
    sku: product.sku,
    category: categoryLabel,
    price: product.price?.toString() || '0',
    stock: stockQty,
    status: getStatus(product),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    // Keep additional data
    productName: product.productName,
    description: product.description,
    mainImage: product.mainImage,
    additionalImages,
    isActive: product.isActive,
    categoryId,
    brandId,
    brandName: product.brandId?.name || product.brandName,
    pricing: product.pricing,
    specifications: product.specifications,
    tags: product.tags,
    rating: product.rating,
    reviewCount: product.reviewCount,
    isFeatured: product.isFeatured,
    discountPercentage: product.discountPercentage,
    variantsDetails: variants,
  };
};

export const productService = {
  async getProducts(page = 1, limit = 10, filters = {}) {
    try {
      const params = new URLSearchParams({
        page,
        limit,
        ...filters,
      });
      const response = await apiClient.get(`/api/products/getAll?${params}`);
      
      if (response.success && response.data) {
        const stats = response.meta?.stats || response.stats || {};
        const listTotal = response.meta?.total ?? 0;
        const activeListings = stats.activeListings ?? response.data.filter(
          (product) => product.isActive && product.item_count > LOW_STOCK_THRESHOLD
        ).length;
        const outOfStock = stats.outOfStock ?? response.data.filter(
          (product) => product.isActive && product.item_count === 0
        ).length;
        const drafts = stats.drafts ?? response.data.filter(
          (product) => !product.isActive
        ).length;

        return {
          success: true,
          data: response.data.map(transformProduct),
          total: listTotal,
          page: response.meta?.page || page,
          limit: response.meta?.limit || limit,
          stats: {
            total: stats.total ?? listTotal,
            activeListings,
            outOfStock,
            drafts,
          },
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to fetch products',
        data: [],
        total: 0,
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      return {
        success: false,
        message: error.message || 'Error fetching products',
        data: [],
        total: 0,
      };
    }
  },

  async getProductById(id) {
    try {
      const response = await apiClient.get(`/api/products/${id}`);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: transformProduct(response.data),
        };
      }
      
      return {
        success: false,
        message: response.message || 'Product not found',
      };
    } catch (error) {
      console.error('Error fetching product:', error);
      return {
        success: false,
        message: error.message || 'Error fetching product',
      };
    }
  },

  async createProduct(data) {
    try {
      const response = await apiClient.post('/api/products', data);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: transformProduct(response.data),
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to create product',
      };
    } catch (error) {
      console.error('Error creating product:', error);
      return {
        success: false,
        message: error.message || 'Error creating product',
      };
    }
  },

  async createProductWithImages(formData) {
    try {
      const response = await fetch(`${API_URL}/api/products`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success && data.data) {
        return {
          success: true,
          data: transformProduct(data.data),
        };
      }

      return {
        success: false,
        message: data.message || 'Failed to create product',
      };
    } catch (error) {
      console.error('Error creating product with images:', error);
      return {
        success: false,
        message: error.message || 'Error creating product',
      };
    }
  },

  async updateProduct(id, data) {
    try {
      const response = await apiClient.put(`/api/products/${id}`, data);
      
      if (response.success && response.data) {
        return {
          success: true,
          data: transformProduct(response.data),
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to update product',
      };
    } catch (error) {
      console.error('Error updating product:', error);
      return {
        success: false,
        message: error.message || 'Error updating product',
      };
    }
  },

  async updateProductWithImages(id, formData) {
    try {
      const response = await fetch(`${API_URL}/api/products/${id}`, {
        method: 'PUT',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success && data.data) {
        return {
          success: true,
          data: transformProduct(data.data),
        };
      }

      return {
        success: false,
        message: data.message || 'Failed to update product',
      };
    } catch (error) {
      console.error('Error updating product with images:', error);
      return {
        success: false,
        message: error.message || 'Error updating product',
      };
    }
  },

  async deleteProduct(id) {
    try {
      const response = await apiClient.delete(`/api/products/${id}`);
      
      if (response.success) {
        return {
          success: true,
          message: response.message || 'Product deleted successfully',
        };
      }
      
      return {
        success: false,
        message: response.message || 'Failed to delete product',
      };
    } catch (error) {
      console.error('Error deleting product:', error);
      return {
        success: false,
        message: error.message || 'Error deleting product',
      };
    }
  },
};

export default productService;
