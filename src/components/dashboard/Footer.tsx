
import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full bg-background/80 backdrop-blur-md border-t border-primary/20 py-3 mt-8">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Reverse - Reverse engineer your life.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
