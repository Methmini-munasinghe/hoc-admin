const TopNavbar = () => {
  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="bg-white border-b border-gray-200 px-8 h-20 flex items-center justify-between shadow-sm">
      <div className="flex-1">
        <h1 className="m-0 text-lg font-semibold text-gray-800">House of Cambridge - Admin Panel</h1>
      </div>

      <div className="flex items-center gap-6">
        {/* Date and Timezone */}
        <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-md">
          <span className="text-sm text-gray-600 font-medium">{dateString}</span>
          <button className="text-lg cursor-pointer">🌐</button>
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
            AD
          </div>
          <span className="text-sm font-medium text-gray-800">Admin</span>
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
