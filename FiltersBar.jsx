import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Download, ChevronDown, Bot } from "lucide-react";
import ExcelImport from './ExcelImport';

export default function FiltersBar({ assistants, selectedAssistant, onAssistantChange, onExport, onImport }) {
  return (
    <div className="flex items-center gap-3">
      <ExcelImport onImportSuccess={onImport} />
      
      <Select value={selectedAssistant} onValueChange={onAssistantChange}>
        <SelectTrigger className="w-[200px] bg-white/5 border-white/10 text-white">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-gray-400" />
            <SelectValue placeholder="All Assistants" />
          </div>
        </SelectTrigger>
        <SelectContent className="bg-[#161b22] border-white/10">
          <SelectItem value="all" className="text-white hover:bg-white/10">
            All Assistants
          </SelectItem>
          {assistants.map((assistant) => (
            <SelectItem 
              key={assistant.id} 
              value={assistant.id}
              className="text-white hover:bg-white/10"
            >
              {assistant.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="bg-white/5 border-white/10 text-white hover:bg-white/10">
            <Download className="w-4 h-4 mr-2" />
            Export
            <ChevronDown className="w-4 h-4 ml-2" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="bg-[#161b22] border-white/10">
          <DropdownMenuItem 
            onClick={() => onExport('csv')}
            className="text-white hover:bg-white/10 cursor-pointer"
          >
            Export as CSV
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => onExport('json')}
            className="text-white hover:bg-white/10 cursor-pointer"
          >
            Export as JSON
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}