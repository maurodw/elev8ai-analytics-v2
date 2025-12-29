import React from 'react';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <style>{`
        :root {
          --background: 0 0% 4%;
          --foreground: 0 0% 98%;
          --card: 220 13% 8%;
          --card-foreground: 0 0% 98%;
          --popover: 220 13% 8%;
          --popover-foreground: 0 0% 98%;
          --primary: 217 91% 60%;
          --primary-foreground: 0 0% 98%;
          --secondary: 217 33% 17%;
          --secondary-foreground: 0 0% 98%;
          --muted: 217 33% 17%;
          --muted-foreground: 215 20% 65%;
          --accent: 217 33% 17%;
          --accent-foreground: 0 0% 98%;
          --destructive: 0 84% 60%;
          --destructive-foreground: 0 0% 98%;
          --border: 217 33% 17%;
          --input: 217 33% 17%;
          --ring: 217 91% 60%;
        }
        
        body {
          background-color: #0a0a0f;
          color: #ffffff;
        }
        
        * {
          scrollbar-width: thin;
          scrollbar-color: rgba(255,255,255,0.1) transparent;
        }
        
        *::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        
        *::-webkit-scrollbar-track {
          background: transparent;
        }
        
        *::-webkit-scrollbar-thumb {
          background-color: rgba(255,255,255,0.1);
          border-radius: 3px;
        }
        
        *::-webkit-scrollbar-thumb:hover {
          background-color: rgba(255,255,255,0.2);
        }
      `}</style>
      {children}
    </div>
  );
}