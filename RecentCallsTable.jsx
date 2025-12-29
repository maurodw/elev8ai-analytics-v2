import React from 'react';
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Phone, CheckCircle, XCircle, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { format, parseISO } from 'date-fns';

const StatusBadge = ({ status }) => {
  const config = {
    success: { 
      icon: CheckCircle, 
      className: 'bg-green-500/10 border-green-500/30 text-green-400',
      label: 'Success'
    },
    failed: { 
      icon: XCircle, 
      className: 'bg-red-500/10 border-red-500/30 text-red-400',
      label: 'Failed'
    },
    in_progress: { 
      icon: Clock, 
      className: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
      label: 'In Progress'
    }
  };

  const { icon: Icon, className, label } = config[status] || config.success;

  return (
    <Badge variant="outline" className={className}>
      <Icon className="w-3 h-3 mr-1" />
      {label}
    </Badge>
  );
};

export default function RecentCallsTable({ calls, isLoading }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <Card className="bg-[#111318] border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Phone className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Recent Calls</h3>
              <p className="text-sm text-gray-500">Latest call activity</p>
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-gray-400 font-medium">Call ID</TableHead>
              <TableHead className="text-gray-400 font-medium">Assistant</TableHead>
              <TableHead className="text-gray-400 font-medium">Status</TableHead>
              <TableHead className="text-gray-400 font-medium">Duration</TableHead>
              <TableHead className="text-gray-400 font-medium">Cost</TableHead>
              <TableHead className="text-gray-400 font-medium">Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i} className="border-white/5">
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16 bg-white/5" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24 bg-white/5" /></TableCell>
                </TableRow>
              ))
            ) : (
              calls.map((call, index) => (
                <motion.tr
                  key={call.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-white/5 hover:bg-white/5 transition-colors"
                >
                  <TableCell className="font-mono text-sm text-gray-400">
                    #{call.id.padStart(6, '0')}
                  </TableCell>
                  <TableCell className="font-medium text-white">
                    {call.assistantName}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={call.status} />
                  </TableCell>
                  <TableCell className="text-gray-300">
                    {Math.floor(call.duration / 60)}m {call.duration % 60}s
                  </TableCell>
                  <TableCell className="text-gray-300">
                    ${call.cost.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-gray-400 text-sm">
                    {format(parseISO(call.startedAt), 'HH:mm:ss')}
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