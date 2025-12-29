import React from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { XCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorAlert({ message, onRetry }) {
  return (
    <Alert className="bg-red-500/10 border-red-500/30">
      <XCircle className="h-4 w-4 text-red-400" />
      <AlertDescription className="text-red-400 flex items-center justify-between">
        <span>{message || 'Kon data niet laden. Probeer het later opnieuw.'}</span>
        {onRetry && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRetry}
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Opnieuw proberen
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}