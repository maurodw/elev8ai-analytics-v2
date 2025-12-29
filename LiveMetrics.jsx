import React, { useState, useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Phone, Zap, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function LiveMetrics() {
  const [liveData, setLiveData] = useState({
    activeCalls: 3,
    callsPerMinute: 12,
    currentSuccessRate: 94.5
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveData({
        activeCalls: Math.floor(Math.random() * 8) + 1,
        callsPerMinute: Math.floor(Math.random() * 20) + 5,
        currentSuccessRate: (Math.random() * 10 + 90).toFixed(1)
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-[#111318] border-white/5 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
              <Activity className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Live Metrics</h3>
              <p className="text-sm text-gray-500">Real-time call monitoring</p>
            </div>
          </div>
          <Badge variant="outline" className="bg-green-500/10 border-green-500/30 text-green-400 animate-pulse">
            <span className="w-2 h-2 bg-green-400 rounded-full mr-2" />
            Live
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/5 rounded-xl p-5 border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <Phone className="w-5 h-5 text-blue-400" />
              <span className="text-gray-400 text-sm">Active Calls</span>
            </div>
            <motion.p 
              key={liveData.activeCalls}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-4xl font-bold text-white"
            >
              {liveData.activeCalls}
            </motion.p>
          </div>

          <div className="bg-white/5 rounded-xl p-5 border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <Zap className="w-5 h-5 text-yellow-400" />
              <span className="text-gray-400 text-sm">Calls / Minute</span>
            </div>
            <motion.p 
              key={liveData.callsPerMinute}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-4xl font-bold text-white"
            >
              {liveData.callsPerMinute}
            </motion.p>
          </div>

          <div className="bg-white/5 rounded-xl p-5 border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-gray-400 text-sm">Current Success Rate</span>
            </div>
            <motion.p 
              key={liveData.currentSuccessRate}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-4xl font-bold text-white"
            >
              {liveData.currentSuccessRate}%
            </motion.p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}