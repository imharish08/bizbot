import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { Menu, Bell, Moon, Sun, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AIAssistant } from '../ai/AIAssistant';

export const AppLayout = () => {
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { logout, currentUser } = useAuth();
  
  const toggleDarkMode = () => {
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!isSidebarCollapsed)} 
      />
      
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <header className="h-16 glass border-b border-secondary flex items-center justify-between px-4 sticky top-0 z-40">
          <div className="flex items-center">
            <button 
              onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
              className="hidden md:flex p-2 rounded-md hover:bg-secondary text-secondary-foreground transition-colors mr-2"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="md:hidden text-lg font-bold text-primary">BizBot</span>
          </div>
          
          <div className="flex items-center space-x-2 md:space-x-4">
            <button onClick={toggleDarkMode} className="p-2 rounded-full hover:bg-secondary text-secondary-foreground transition-colors">
              <Moon className="h-5 w-5 hidden dark:block" />
              <Sun className="h-5 w-5 block dark:hidden" />
            </button>
            <button className="p-2 rounded-full hover:bg-secondary text-secondary-foreground transition-colors relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive"></span>
            </button>
            <div className="relative group">
              <button className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/20 text-primary overflow-hidden">
                {currentUser?.photoURL ? (
                  <img src={currentUser.photoURL} alt="Avatar" className="h-8 w-8 object-cover" />
                ) : (
                  <User className="h-5 w-5" />
                )}
              </button>
              {/* Dropdown for logout */}
              <div className="absolute right-0 mt-2 w-48 rounded-md shadow-lg glass hidden group-hover:block border border-secondary">
                <div className="py-1">
                  <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm text-foreground hover:bg-secondary transition-colors">
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-x-hidden animate-fade-in">
          <Outlet />
        </main>
      </div>

      <BottomNav />
      <AIAssistant />
    </div>
  );
};
