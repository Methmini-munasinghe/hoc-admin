import Navbar from './Navbar';
import TopNavbar from './TopNavbar';

const DashboardLayout = ({ children, onNavigate, activeView }) => {
  return (
    <div className="flex min-h-screen w-full bg-gray-100">
      {/* Sidebar/Navbar */}
      <Navbar onNavigate={onNavigate} activeView={activeView} />

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <TopNavbar />

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
