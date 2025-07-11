import { Link, useLocation } from "wouter";
import { Bell, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export function Navbar() {
  const [location] = useLocation();
  
  const { data: notifications } = useQuery({
    queryKey: ['/api/notifications'],
    select: (data) => data.filter((n: any) => !n.isRead),
  });

  const unreadCount = notifications?.length || 0;

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <h1 className="text-xl font-bold text-brand-blue font-roboto-slab">BankBR</h1>
            </div>
            <nav className="hidden md:ml-6 md:flex md:space-x-8">
              <Link href="/">
                <a className={`font-medium px-3 py-2 border-b-2 ${
                  location === '/' ? 'text-brand-blue border-brand-blue' : 'text-gray-500 hover:text-brand-blue border-transparent'
                }`}>
                  Dashboard
                </a>
              </Link>
              <Link href="/payments">
                <a className={`font-medium px-3 py-2 border-b-2 ${
                  location === '/payments' ? 'text-brand-blue border-brand-blue' : 'text-gray-500 hover:text-brand-blue border-transparent'
                }`}>
                  Pagamentos
                </a>
              </Link>
              <Link href="/history">
                <a className={`font-medium px-3 py-2 border-b-2 ${
                  location === '/history' ? 'text-brand-blue border-brand-blue' : 'text-gray-500 hover:text-brand-blue border-transparent'
                }`}>
                  Histórico
                </a>
              </Link>
              <Link href="/admin">
                <a className={`font-medium px-3 py-2 border-b-2 ${
                  location === '/admin' ? 'text-brand-blue border-brand-blue' : 'text-gray-500 hover:text-brand-blue border-transparent'
                }`}>
                  Admin
                </a>
              </Link>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Bell className="h-5 w-5 text-gray-500" />
              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-brand-red text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-brand-blue rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
              <span className="text-gray-700 font-medium">Usuário</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
