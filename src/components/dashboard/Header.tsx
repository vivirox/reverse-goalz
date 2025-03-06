
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { Target, LogOut, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Header = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
      toast({
        title: 'Error',
        description: 'Failed to sign out',
        variant: 'destructive',
      });
    }
  };
  
  return (
    <header className="w-full bg-background/80 backdrop-blur-md border-b border-primary/20 py-3 mb-6">
      <div className="max-w-4xl mx-auto px-4 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2 text-primary hover:text-primary/90">
          <Target className="h-5 w-5" />
          <span className="font-bold text-lg tracking-tight">Reverse</span>
        </Link>
        
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard" className="text-sm">
              Dashboard
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/goals" className="text-sm">
              Goals
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-sm">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
