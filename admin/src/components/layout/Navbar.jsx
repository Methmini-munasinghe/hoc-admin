import { useState } from 'react';

const Navbar = ({ onNavigate, activeView }) => {
  const [expandedMenu, setExpandedMenu] = useState('product-management');

  const toggleMenu = (menu) => {
    setExpandedMenu(expandedMenu === menu ? null : menu);
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    {
      id: 'product-management',
      label: 'Product Management',
      icon: '📦',
      submenu: [
        { id: 'product-list', label: 'Product List' },
        { id: 'category-management', label: 'Category Management' },
        { id: 'brand', label: 'Brand Management' },
        { id: 'inventory', label: 'Inventory Management' },
        { id: 'stock-logs', label: 'Stock Logs' },
      ],
    },
    { id: 'shipping', label: 'Shipping Management', icon: '🚚' },
    { id: 'orders', label: 'Orders', icon: '📋' },
    { id: 'returns', label: 'Return & Refund Management', icon: '↩️' },
    { id: 'customers', label: 'Customer Management', icon: '👥' },
    { id: 'promotions', label: 'Promotion & Coupons', icon: '🏷️' },
    { id: 'loyalty', label: 'Loyalty and Rewards', icon: '⭐' },
    { id: 'notifications', label: 'Notifications Management', icon: '🔔' },
    { id: 'content', label: 'Content Management', icon: '📝' },
    { id: 'payments', label: 'Payment Management', icon: '💳' },
  ];

  return (
    <aside className="w-56 h-screen bg-white border-r border-gray-200 overflow-y-auto flex flex-col shrink-0">
      {/* Header */}
      <div className="p-5 border-b border-gray-200 bg-white">
        <h2 className="m-0 text-base font-semibold text-gray-800">Admin Panel</h2>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        {menuItems.map((item) => (
          <div key={item.id} className="border-b border-gray-100">
            <button
              onClick={() => item.submenu && toggleMenu(item.id)}
              className="w-full text-left px-5 py-3 flex items-center gap-3 text-gray-600 text-sm font-medium hover:bg-gray-100 hover:text-gray-800 transition-all"
            >
              <span className="text-lg w-5 flex items-center justify-center">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.submenu && (
                <span
                  className={`text-xs transition-transform ${
                    expandedMenu === item.id ? 'rotate-90' : ''
                  }`}
                >
                  ▶
                </span>
              )}
            </button>

            {/* Submenu */}
            {item.submenu && expandedMenu === item.id && (
              <div className="bg-gray-50 border-l-4 border-blue-500">
                {item.submenu.map((subitem) => (
                  <button
                    key={subitem.id}
                    onClick={() => onNavigate?.(subitem.id)}
                    className={`w-full text-left px-10 py-2.5 text-xs font-normal transition-all ${
                      activeView === subitem.id
                        ? 'bg-blue-50 text-blue-600 font-semibold'
                        : 'text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                    }`}
                  >
                    {subitem.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default Navbar;
