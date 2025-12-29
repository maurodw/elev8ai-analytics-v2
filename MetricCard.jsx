import React from 'react';
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown } from "lucide-react";
import { motion } from "framer-motion";

export default function MetricCard({ title, value, icon: Icon, trend, trendUp, isLoading }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-[#111318] border-white/5 p-6 hover:border-white/10 transition-all duration-300 group">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/10 flex items-center justify-center group-hover:from-blue-500/30 group-hover:to-blue-600/20 transition-all duration-300">
            <Icon className="w-6 h-6 text-blue-400" />
          </div>
          {!isLoading && trend && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
              trendUp 
                ? 'bg-green-500/10 text-green-400' 
                : 'bg-red-500/10 text-red-400'
            }`}>
              {trendUp ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {trend}
            </div>
          )}
        </div>
        
        <div>
          <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
          {isLoading ? (
            <Skeleton className="h-8 w-24 bg-white/5" />
          ) : (
            <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
          )}
        </div>
        
        <div className="mt-4 pt-4 border-t border-white/5">
          <p className="text-xs text-gray-500">Compared to previous period</p>
        </div>
      </Card>
    </motion.div>
  );
}