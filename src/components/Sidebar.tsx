import { NavLink, useNavigate } from 'react-router-dom';

interface NavItem {
  icon: string;
  label: string;
  to: string;
  filled?: boolean;
}

const mainNav: NavItem[] = [
  { icon: 'dashboard', label: 'Dashboard', to: '/dashboard', filled: true },
];

const productsNav: NavItem[] = [
  { icon: 'add_circle', label: 'Create / Update', to: '/products/create' },
  { icon: 'inventory', label: 'Stock Availability', to: '/products/stock' },
];

const operationsNav: NavItem[] = [
  { icon: 'south_west', label: 'Receipts', to: '/receipts' },
  { icon: 'north_east', label: 'Delivery Orders', to: '/delivery-orders' },
  { icon: 'edit_note', label: 'Inventory Adjustment', to: '/inventory-adjustment' },
  { icon: 'sync_alt', label: 'Internal Transfers', to: '/internal-transfers' },
  { icon: 'history', label: 'Move History', to: '/move-history' },
];

const settingsNav: NavItem[] = [
  { icon: 'domain', label: 'Warehouse', to: '/settings/warehouse' },
  { icon: 'location_on', label: 'Locations', to: '/settings/locations' },
];

function SidebarLink({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
          isActive
            ? 'bg-primary/10 text-primary font-semibold'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`
      }
    >
      <span className={`material-symbols-outlined text-[20px]${item.filled ? ' fill-1' : ''}`}>{item.icon}</span>
      {item.label}
    </NavLink>
  );
}

function SidebarSection({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <div>
      <p className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">{title}</p>
      <div className="space-y-1">
        {items.map((item) => (
          <SidebarLink key={item.to} item={item} />
        ))}
      </div>
    </div>
  );
}

export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="w-64 flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full">
      {/* Branding */}
      <div className="p-6 flex items-center gap-3">
        <div className="bg-primary p-2 rounded-lg text-white">
          <span className="material-symbols-outlined block">inventory_2</span>
        </div>
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white leading-tight">Inventory</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-tight">Management System</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-6 overflow-y-auto">
        <div className="space-y-1">
          {mainNav.map((item) => (
            <SidebarLink key={item.to} item={item} />
          ))}
        </div>
        <SidebarSection title="Products" items={productsNav} />
        <SidebarSection title="Operations" items={operationsNav} />
        <SidebarSection title="Settings" items={settingsNav} />
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800">
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-primary font-bold text-sm">
              AC
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold truncate text-slate-900 dark:text-white">Alex Chen</p>
              <p className="text-[10px] text-slate-400 font-medium truncate">Warehouse Admin</p>
            </div>
          </div>
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <button onClick={() => navigate('/profile')} className="flex items-center gap-3 text-slate-600 dark:text-slate-400 hover:text-primary text-xs font-semibold py-1 w-full">
              <span className="material-symbols-outlined text-sm">person</span>
              My Profile
            </button>
            <button onClick={() => navigate('/login')} className="flex items-center gap-3 text-slate-600 dark:text-slate-400 hover:text-red-500 text-xs font-semibold py-1 w-full">
              <span className="material-symbols-outlined text-sm">logout</span>
              Logout
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
