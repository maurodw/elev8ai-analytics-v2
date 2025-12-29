import React, { useState } from 'react';
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUpDown, Bot } from "lucide-react";
import { motion } from "framer-motion";

export default function AssistantTable({ assistants, isLoading }) {
  const [sortField, setSortField] = useState('calls');
  const [sortDirection, setSortDirection] = useState('desc');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedAssistants = [...assistants].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
  });

  const SortableHeader = ({ field, children }) => (
    <TableHead 
      onClick={() => handleSort(field)}
      className="text-gray-400 font-medium cursor-pointer hover:text-white transition-colors"
    >
      <div className="flex items-center gap-2">
        {children}
        <ArrowUpDown className="w-3 h-3" />
      </div>
    </TableHead>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <Card className="bg-[#111318] border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Bot className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Assistant Usage</h3>
              <p className="text-sm text-gray-500">Breakdown by assistant</p>
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-gray-400 font-medium">Assistant</TableHead>
              <SortableHeader field="calls">Calls</SortableHeader>
              <SortableHeader field="credits">Credits</SortableHeader>
              <SortableHeader field="avgDuration">Avg Duration</SortableHeader>
              <SortableHeader field="successRate">Success Rate</SortableHeader>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(4).fill(0).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-32 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16 bg-white/5" /></TableCell>
                </TableRow>
              ))
            ) : (
              sortedAssistants.map((assistant, index) => (
                <motion.tr
                  key={assistant.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-white/5 hover:bg-white/5 transition-colors"
                >
                  <TableCell className="font-medium text-white">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-blue-400" />
                      </div>
                      {assistant.name}
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-300">{assistant.calls.toLocaleString()}</TableCell>
                  <TableCell className="text-gray-300">${assistant.credits.toFixed(2)}</TableCell>
                  <TableCell className="text-gray-300">
                    {Math.floor(assistant.avgDuration / 60)}m {assistant.avgDuration % 60}s
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className={`${
                        assistant.successRate >= 95 
                          ? 'bg-green-500/10 border-green-500/30 text-green-400'
                          : assistant.successRate >= 90
                          ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                          : 'bg-red-500/10 border-red-500/30 text-red-400'
                      }`}
                    >
                      {assistant.successRate}%
                    </Badge>
                  </TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </motion.div>
  );
}