
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

interface SlowPulseButtonProps {
  children: ReactNode;
  onClick: () => void;
  className?: string;
}

const SlowPulseButton = ({ children, onClick, className = "" }: SlowPulseButtonProps) => {
  return (
    <Button
      className={`bg-[#0EA5E9] hover:bg-[#0EA5E9]/80 text-white font-bold px-8 py-6 
      shadow-xl border-2 border-[#0EA5E9]/50 rounded-lg transition-all duration-200 
      animate-[pulse_3s_cubic-bezier(0.4,0,0.6,1)_infinite] ${className}`}
      onClick={onClick}
    >
      {children}
    </Button>
  );
};

export default SlowPulseButton;
