import { useEffect, useRef } from 'react';

const fallbackImage =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><rect width='100%25' height='100%25' fill='%23f3f4f6'/><text x='50%25' y='52%25' font-size='10' fill='%239ca3af' font-family='sans-serif' text-anchor='middle'>No Image</text></svg>";

const ProductTable = ({
  products,
  onEdit,
  onView,
  onDelete,
  selectedIds,
  onToggleAll,
  onToggleOne,
  allSelected,
  someSelected,
}) => {
  const headerCheckboxRef = useRef(null);

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = Boolean(someSelected && !allSelected);
    }
  }, [someSelected, allSelected]);

  return (
    <div className="bg-white/90 rounded-xl overflow-hidden shadow-sm border border-gray-200/80">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-50/80 border-b border-gray-200/80">
            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
              <input
                ref={headerCheckboxRef}
                type="checkbox"
                className="cursor-pointer"
                checked={allSelected}
                onChange={onToggleAll}
              />
            </th>
            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Image</th>
            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Product Name</th>
            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">SKU</th>
            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Category</th>
            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Price</th>
            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Stock</th>
            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Status</th>
            <th className="px-4 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} className="border-b border-gray-100/80 hover:bg-gray-50/80">
              <td className="px-4 py-4">
                <input
                  type="checkbox"
                  className="cursor-pointer"
                  checked={selectedIds?.has(product.id) || false}
                  onChange={() => onToggleOne?.(product.id)}
                />
              </td>
              <td className="px-4 py-4">
                <img
                  src={product.image || fallbackImage}
                  alt={product.name || product.productName}
                  className="w-12 h-12 object-cover rounded-md bg-gray-100 border border-gray-200/70"
                />
              </td>
              <td className="px-4 py-4">
                <div className="flex flex-col gap-1">
                  <p className="m-0 text-sm font-medium text-gray-800">
                    {product.name || product.productName}
                  </p>
                  <span className="text-xs text-gray-400">
                    {product.variants} variants
                  </span>
                </div>
              </td>
              <td className="px-4 py-4 text-sm text-gray-600">{product.sku}</td>
              <td className="px-4 py-4 text-sm text-gray-600">{product.category}</td>
              <td className="px-4 py-4 text-sm text-gray-600">Rs {product.price}</td>
              <td className="px-4 py-4 text-sm text-gray-600">{product.stock}</td>
              <td className="px-4 py-4">
                <span
                  className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold min-w-20 text-center ${
                    product.status === 'Active'
                      ? 'bg-green-100 text-green-700'
                      : product.status === 'Low Stock'
                      ? 'bg-red-100 text-red-700'
                      : product.status === 'Out Of Stock'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {product.status}
                </span>
              </td>
              <td className="px-4 py-4">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEdit?.(product.id)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                    aria-label="Edit product"
                  >
                    <svg viewBox="0 0 20 20" className="w-4 h-4" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 012.828 2.828l-8.5 8.5a1 1 0 01-.465.263l-4 1a1 1 0 01-1.213-1.213l1-4a1 1 0 01.263-.465l8.5-8.5z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => onView?.(product)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                    aria-label="View product"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete?.(product.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded"
                    aria-label="Delete product"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                      <path d="M10 11v6" />
                      <path d="M14 11v6" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
