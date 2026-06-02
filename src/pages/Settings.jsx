import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Moon, Sun, DownloadCloud, Database, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

export const Settings = () => {
  const { currentUser, logout } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  // Hook into browser's PWA install prompt
  React.useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
    setIsDarkMode(!isDarkMode);
    toast.success(`${isDarkMode ? 'Light' : 'Dark'} mode activated`);
  };

  const handleInstallApp = async () => {
    if (!deferredPrompt) {
      toast.error("App installation not available. It might already be installed.");
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const handleBackup = () => {
    // Mock backup functionality
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 2000)),
       {
         loading: 'Preparing database backup...',
         success: 'Backup downloaded successfully!',
         error: 'Failed to backup database.',
       }
     );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-secondary-foreground text-sm">Manage your account and application preferences.</p>
      </div>

      <div className="grid gap-6">
        {/* Profile Settings */}
        <Card glass>
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden">
              {currentUser?.photoURL ? (
                <img src={currentUser.photoURL} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <User className="h-8 w-8 text-primary" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-foreground">{currentUser?.displayName || 'User'}</h3>
              <p className="text-secondary-foreground">{currentUser?.email}</p>
              
              <div className="mt-4 flex gap-3">
                <Button variant="secondary" size="sm">Edit Profile</Button>
                <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" onClick={logout}>
                  <LogOut className="w-4 h-4 mr-2" /> Sign Out
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* App Preferences */}
        <Card glass>
          <h3 className="text-lg font-semibold text-foreground mb-4">Preferences</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-secondary">
                  {isDarkMode ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-primary" />}
                </div>
                <div>
                  <p className="font-medium text-foreground">Dark Mode</p>
                  <p className="text-xs text-secondary-foreground">Toggle application theme</p>
                </div>
              </div>
              <button 
                onClick={toggleTheme}
                className={`w-12 h-6 rounded-full transition-colors relative ${isDarkMode ? 'bg-primary' : 'bg-secondary'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`}></div>
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-secondary">
                  <DownloadCloud className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Install App (PWA)</p>
                  <p className="text-xs text-secondary-foreground">Install BizBot directly to your home screen</p>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={handleInstallApp}>Install</Button>
            </div>
          </div>
        </Card>

        {/* Data & Security */}
        <Card glass>
          <h3 className="text-lg font-semibold text-foreground mb-4">Data & Security</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-secondary">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-secondary">
                  <Database className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Export Data</p>
                  <p className="text-xs text-secondary-foreground">Download a complete JSON backup</p>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={handleBackup}>Export</Button>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/20 border border-secondary">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-secondary">
                  <Lock className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Account Status</p>
                  <p className="text-xs text-secondary-foreground">Secured with Firebase Auth</p>
                </div>
              </div>
              <Badge variant="primary">Verified</Badge>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// Add Badge inline for this file since it might not be exported from UI yet
const Badge = ({ children, variant = 'primary' }) => {
  const variants = {
    primary: 'bg-primary/20 text-primary',
    destructive: 'bg-destructive/20 text-destructive',
  };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${variants[variant]}`}>{children}</span>;
};
