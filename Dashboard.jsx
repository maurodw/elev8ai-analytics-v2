import { callFunction } from '@/components/helpers/functions';
import { normalizeVapiAssistantId, isValidVapiAssistantIdFormat } from '@/components/helpers/vapiHelper';
import React, { useState, useEffect, useMemo } from 'react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { 
  Phone, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Activity,
  FileText,
  MessageSquare,
  ChevronDown,
  Download,
  RefreshCw,
  Zap,
  Users,
  BarChart3,
  AlertTriangle
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { format, subDays, parseISO } from 'date-fns';
import { base44 } from '@/api/base44Client';

import MetricCard from '@/components/dashboard/MetricCard';
import CallSuccessChart from '@/components/dashboard/CallSuccessChart';
import LiveMetrics from '@/components/dashboard/LiveMetrics';
import AssistantTable from '@/components/dashboard/AssistantTable';
import UsageChart from '@/components/dashboard/UsageChart';
import CostChart from '@/components/dashboard/CostChart';
import RecentCallsTable from '@/components/dashboard/RecentCallsTable';
import FiltersBar from '@/components/dashboard/FiltersBar';

// Mock Data Generator
const generateMockData = (days = 30) => {
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const calls = Math.floor(Math.random() * 50) + 20;
    const successRate = Math.floor(Math.random() * 15) + 85;
    const avgDuration = Math.floor(Math.random() * 180) + 60;
    const cost = (calls * (Math.random() * 0.5 + 0.1)).toFixed(2);
    
    data.push({
      date: format(date, 'yyyy-MM-dd'),
      dateLabel: format(date, 'MMM dd'),
      calls,
      successRate,
      avgDuration,
      cost: parseFloat(cost)
    });
  }
  return data;
};

const mockAssistants = [
  { id: '1', name: 'Customer Support Bot' },
  { id: '2', name: 'Sales Assistant' },
  { id: '3', name: 'Booking Agent' },
  { id: '4', name: 'FAQ Helper' }
];

const mockAssistantStats = [
  { id: '1', name: 'Customer Support Bot', calls: 847, credits: 423.50, avgDuration: 145, successRate: 94.2 },
  { id: '2', name: 'Sales Assistant', calls: 562, credits: 281.00, avgDuration: 198, successRate: 91.8 },
  { id: '3', name: 'Booking Agent', calls: 423, credits: 211.50, avgDuration: 167, successRate: 96.5 },
  { id: '4', name: 'FAQ Helper', calls: 298, credits: 149.00, avgDuration: 89, successRate: 98.1 }
];

const mockRecentCalls = [
  { id: '1', assistantId: '1', assistantName: 'Customer Support Bot', status: 'success', duration: 145, cost: 0.52, startedAt: '2025-01-13T14:32:00Z' },
  { id: '2', assistantId: '2', assistantName: 'Sales Assistant', status: 'success', duration: 198, cost: 0.71, startedAt: '2025-01-13T14:28:00Z' },
  { id: '3', assistantId: '1', assistantName: 'Customer Support Bot', status: 'failed', duration: 23, cost: 0.08, startedAt: '2025-01-13T14:25:00Z' },
  { id: '4', assistantId: '3', assistantName: 'Booking Agent', status: 'success', duration: 312, cost: 1.12, startedAt: '2025-01-13T14:20:00Z' },
  { id: '5', assistantId: '4', assistantName: 'FAQ Helper', status: 'success', duration: 67, cost: 0.24, startedAt: '2025-01-13T14:15:00Z' },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedAssistant, setSelectedAssistant] = useState('all');
  const [timeRange, setTimeRange] = useState('30d');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingAssistants, setIsLoadingAssistants] = useState(false);
  const [isLoadingCalls, setIsLoadingCalls] = useState(false);
  
  const [chartData, setChartData] = useState([]);
  const [assistants, setAssistants] = useState(mockAssistants);
  const [assistantStats, setAssistantStats] = useState(mockAssistantStats);
  const [recentCalls, setRecentCalls] = useState(mockRecentCalls);
  
  const [error, setError] = useState(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [assistantId, setAssistantId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState('');

  // Fetch analytics data from Vapi backend
  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const result = await callFunction('vapiAnalytics', {
          timeRange,
          assistant: selectedAssistant
        });
        
        console.log('vapiAnalytics result:', result);
        
        if (result.source === 'error') {
          if (result.error === 'NO_ASSISTANT_SET' || 
              result.error === 'Vapi API returned 400' || 
              result.error === 'Unauthorized') {
            setNeedsOnboarding(true);
            setChartData([]);
            setError(null);
            return;
          }
          setError(result.error || 'Failed to load analytics data');
          const days = timeRange === '24h' ? 1 : timeRange === '7d' ? 7 : 30;
          setChartData(generateMockData(days));
        } else {
          setNeedsOnboarding(false);
          setChartData(result.chartData || []);
        }
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
        setError('Failed to call backend function');
        const days = timeRange === '24h' ? 1 : timeRange === '7d' ? 7 : 30;
        setChartData(generateMockData(days));
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, [timeRange, selectedAssistant]);

  // Fetch assistants data
  useEffect(() => {
    if (needsOnboarding) return;
    
    const fetchAssistants = async () => {
      setIsLoadingAssistants(true);
      
      try {
        const result = await callFunction('vapiAssistants', {});
        console.log('vapiAssistants result:', result);
        
        if (result.source === 'error') {
          if (result.error === 'NO_ASSISTANT_SET' || 
              result.error === 'Vapi API returned 400' || 
              result.error === 'Unauthorized') {
            setNeedsOnboarding(true);
            return;
          }
          console.error('Assistants error:', result.error);
          setAssistantStats(mockAssistantStats);
          setAssistants(mockAssistants);
        } else {
          const assistantList = result.assistants || [];
          setAssistantStats(assistantList);
          setAssistants(assistantList.length > 0 
            ? assistantList.map(a => ({ id: a.id, name: a.name }))
            : mockAssistants
          );
        }
      } catch (err) {
        console.error('Failed to fetch assistants:', err);
        setAssistantStats(mockAssistantStats);
        setAssistants(mockAssistants);
      } finally {
        setIsLoadingAssistants(false);
      }
    };

    fetchAssistants();
  }, [needsOnboarding]);

  // Fetch recent calls
  useEffect(() => {
    if (needsOnboarding) return;
    
    const fetchCalls = async () => {
      setIsLoadingCalls(true);
      
      try {
        const result = await callFunction('vapiRecentCalls', { limit: 50 });
        console.log('vapiRecentCalls result:', result);
        
        if (result.source === 'error') {
          if (result.error === 'NO_ASSISTANT_SET' || 
              result.error === 'Vapi API returned 400' || 
              result.error === 'Unauthorized') {
            setNeedsOnboarding(true);
            return;
          }
          console.error('Calls error:', result.error);
          setRecentCalls(mockRecentCalls);
        } else {
          setRecentCalls(result.calls && result.calls.length > 0 ? result.calls : mockRecentCalls);
        }
      } catch (err) {
        console.error('Failed to fetch calls:', err);
        setRecentCalls(mockRecentCalls);
      } finally {
        setIsLoadingCalls(false);
      }
    };

    fetchCalls();
  }, [needsOnboarding]);

  const metrics = useMemo(() => {
    if (!chartData.length) return null;
    const totalCalls = chartData.reduce((sum, d) => sum + d.calls, 0);
    const avgDuration = Math.round(chartData.reduce((sum, d) => sum + d.avgDuration, 0) / chartData.length);
    const totalCost = chartData.reduce((sum, d) => sum + d.cost, 0);
    const avgCost = totalCost / totalCalls;
    const avgSuccessRate = chartData.reduce((sum, d) => sum + d.successRate, 0) / chartData.length;

    return {
      totalCalls,
      avgDuration,
      totalCost: totalCost.toFixed(2),
      avgCost: avgCost.toFixed(3),
      avgSuccessRate: avgSuccessRate.toFixed(1)
    };
  }, [chartData]);

  const handleExport = (format) => {
    const dataStr = format === 'json' 
      ? JSON.stringify({ metrics, chartData, assistantStats }, null, 2)
      : convertToCSV(chartData);
    
    const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vapi-analytics-${format === 'json' ? 'data.json' : 'data.csv'}`;
    a.click();
  };

  const convertToCSV = (data) => {
    const headers = ['Date', 'Calls', 'Success Rate', 'Avg Duration', 'Cost'];
    const rows = data.map(d => [d.date, d.calls, d.successRate, d.avgDuration, d.cost]);
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const handleSaveAssistant = async () => {
    if (!assistantId.trim()) return;

    // Validate format
    if (!isValidVapiAssistantIdFormat(assistantId)) {
      setValidationError('Ongeldig Assistant ID formaat. Gebruik: d3666472-5e0c-4a57-b71b-acd40714c987 of asst_d3666472-5e0c-4a57-b71b-acd40714c987');
      return;
    }

    setIsSaving(true);
    setValidationError('');
    
    try {
      const result = await callFunction('saveAssistantId', { assistantId });
      
      if (result.source === 'ok') {
        setNeedsOnboarding(false);
        window.location.reload();
      } else {
        setValidationError(result.error || 'Failed to save assistant ID');
      }
    } catch (err) {
      setValidationError('Failed to save assistant ID: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Onboarding Screen
  if (needsOnboarding) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6">
        <Card className="p-8 bg-[#111318] border-white/5 max-w-md w-full">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-white text-xl font-semibold">Connect Your Vapi Assistant</h2>
              <p className="text-gray-400 text-sm">Get started with your analytics dashboard</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-2 block">Assistant ID</label>
              <Input 
                value={assistantId} 
                onChange={(e) => {
                  setAssistantId(e.target.value);
                  setValidationError('');
                }}
                placeholder="asst_xxxxx-xxxx-xxxx of alleen de UUID" 
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-600"
              />
              <p className="text-xs text-gray-500 mt-2">
                Voer je Vapi Assistant ID in (met of zonder asst_ prefix).
              </p>
              {validationError && (
                <p className="text-xs text-red-400 mt-2">
                  {validationError}
                </p>
              )}
            </div>

            <Button 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white" 
              onClick={handleSaveAssistant}
              disabled={isSaving || !assistantId.trim()}
            >
              {isSaving ? 'Connecting...' : 'Connect Agent'}
            </Button>

            <div className="pt-4 border-t border-white/5">
              <p className="text-xs text-gray-500">
                💡 Vind je Assistant ID in je Vapi dashboard onder Assistants → Selecteer je assistant → Kopieer ID
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Accepteert beide formaten: <code className="text-blue-400">asst_UUID</code> en <code className="text-blue-400">UUID</code>
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* Subtle grid pattern overlay */}
      <div className="fixed inset-0 bg-[linear-gradient(rgba(59,130,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.03)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none" />
      
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-[1600px] mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 font-medium tracking-wide uppercase">Organization</p>
                    <h1 className="text-white font-semibold">Elev8 AI Dashboard</h1>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                {error && error !== 'NO_ASSISTANT_SET' && (
                  <Alert className="bg-yellow-500/10 border-yellow-500/30 py-2 px-3">
                    <AlertTriangle className="h-4 w-4 text-yellow-400" />
                    <AlertDescription className="text-yellow-400 text-xs ml-2">
                      Using fallback data: {error}
                    </AlertDescription>
                  </Alert>
                )}
                <Button variant="ghost" className="text-gray-400 hover:text-white hover:bg-white/5" asChild>
                  <a href="https://docs.vapi.ai" target="_blank" rel="noopener noreferrer">
                    <FileText className="w-4 h-4 mr-2" />
                    Docs
                  </a>
                </Button>
                <Button variant="ghost" className="text-gray-400 hover:text-white hover:bg-white/5" asChild>
                  <a href="https://discord.gg/vapi" target="_blank" rel="noopener noreferrer">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Discord
                  </a>
                </Button>
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger className="w-[140px] bg-white/5 border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#161b22] border-white/10">
                    <SelectItem value="24h" className="text-white hover:bg-white/10">Last 24 hours</SelectItem>
                    <SelectItem value="7d" className="text-white hover:bg-white/10">Last 7 days</SelectItem>
                    <SelectItem value="30d" className="text-white hover:bg-white/10">Last 30 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-[1600px] mx-auto px-6 py-8">
          {/* Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <MetricCard
              title="Number of Calls"
              value={metrics?.totalCalls || 0}
              icon={Phone}
              trend="+12.5%"
              trendUp={true}
              isLoading={isLoading}
            />
            <MetricCard
              title="Avg Duration"
              value={metrics ? `${Math.floor(metrics.avgDuration / 60)}m ${metrics.avgDuration % 60}s` : '0m 0s'}
              icon={Clock}
              trend="+8.3%"
              trendUp={true}
              isLoading={isLoading}
            />
            <MetricCard
              title="Total Cost"
              value={metrics ? `$${metrics.totalCost}` : '$0.00'}
              icon={DollarSign}
              trend="+15.2%"
              trendUp={false}
              isLoading={isLoading}
            />
            <MetricCard
              title="Avg Cost / Call"
              value={metrics ? `$${metrics.avgCost}` : '$0.000'}
              icon={BarChart3}
              trend="-2.1%"
              trendUp={true}
              isLoading={isLoading}
            />
          </div>

          {/* Tabs Navigation */}
          <div className="flex items-center justify-between mb-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="bg-white/5 border border-white/10">
                <TabsTrigger 
                  value="overview" 
                  className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400 text-gray-400"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger 
                  value="callcenter"
                  className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400 text-gray-400"
                >
                  Call Center
                </TabsTrigger>
                <TabsTrigger 
                  value="developers"
                  className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400 text-gray-400"
                >
                  Developers
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <FiltersBar 
              assistants={assistants}
              selectedAssistant={selectedAssistant}
              onAssistantChange={setSelectedAssistant}
              onExport={handleExport}
            />
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <CallSuccessChart 
                data={chartData} 
                successRate={metrics?.avgSuccessRate || 0}
                isLoading={isLoading}
              />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <UsageChart data={chartData} isLoading={isLoading} />
                <CostChart data={chartData} isLoading={isLoading} />
              </div>
            </div>
          )}

          {activeTab === 'callcenter' && (
            <div className="space-y-6">
              <LiveMetrics />
              <RecentCallsTable calls={recentCalls} isLoading={isLoadingCalls} />
            </div>
          )}

          {activeTab === 'developers' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="bg-[#111318] border-white/5 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total Credits Spent</p>
                      <p className="text-2xl font-bold text-white">{metrics?.totalCost || '0.00'}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">In selected period</p>
                </Card>
                <Card className="bg-[#111318] border-white/5 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <Activity className="w-5 h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Avg Credits / Call</p>
                      <p className="text-2xl font-bold text-white">${metrics?.avgCost || '0.000'}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">Efficiency metric</p>
                </Card>
                <Card className="bg-[#111318] border-white/5 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Active Assistants</p>
                      <p className="text-2xl font-bold text-white">{assistants.length}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">Total configured</p>
                </Card>
              </div>
              <AssistantTable assistants={assistantStats} isLoading={isLoadingAssistants} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}