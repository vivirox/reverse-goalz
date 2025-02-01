import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { useNavigate } from 'react-router-dom';
import MatrixRain from '@/components/MatrixRain';
import { cn } from "@/lib/utils";

const Index = () => {
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      <MatrixRain />
      
      <div className={cn(
        "z-10 text-center space-y-6 transition-all duration-1000",
        visible ? "opacity-100 transform translate-y-0" : "opacity-0 transform translate-y-10"
      )}>
        <h1 className="text-4xl md:text-6xl font-bold text-glow">
          REVERSE
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-md mx-auto">
          Hack your future, one goal at a time.
        </p>
        <div className="flex gap-4 justify-center">
          <Button
            onClick={() => navigate('/login')}
            variant="outline"
            className="neon-border"
          >
            Login
          </Button>
          <Button
            onClick={() => navigate('/signup')}
            className="bg-primary hover:bg-primary/90"
          >
            Get Started
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;