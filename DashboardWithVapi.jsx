import React, { useState, useEffect, useMemo } from 'react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { 
  Phone, 
  Clock, 
  DollarSign, 
  Activity,
  Download,
  RefreshCw,
  Zap,
  Users,
  AlertTriangle,
  Loader2,
  Link,
  CheckCircle
} from "lucide-react";
import { format, subDays } from 'date-fns';

// IMPORTANT: Use the functions helper instead of base44.functions.call
import { callFunction } from '@/components/helpers/functions';

import MetricCard from '@/components/dashboard/MetricCard';
import CallSuccessChart from '@/components/dashboard/CallSuccessChart';
import LiveMetrics from '@/components/dashboard/LiveMetrics';
import AssistantTable from '@/components/dashboard/AssistantTable';
import UsageChart from '@/components/dashboard/UsageChart';
import CostChart from '@/components/dashboard/CostChart';
import RecentCallsTable from '@/components/dashboard/RecentCallsTable';
import FiltersBar from '@/components/dashboard/FiltersBar';
import ErrorAlert from '@/components/dashboard/ErrorAlert';

// =============================================================================
// ONBOARDING COMPONENT - Shown when user has no assistant linked
// =============================================================================
function OnboardingScreen({ onSave, isSaving, error }) {
  const [assistantId, setAssistantId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (assistantId.trim()) {
      onSave(assistantId.trim());
    }
  };

  const isValidFormat = assistantId === '' || assistantId.startsWith('asst_');

  return (
    <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center p-4">
      <Card className="bg-[#111318] border-white/10 p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-4">
            <Link className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Koppel je Vapi Assistant
          </h1>
          <p className="text-gray-400">
            Voer je Vapi Assistant ID in om je analytics dashboard te activeren.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Assistant ID
            </label>
            <Input
              type="text"
              placeholder="asst_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              value={assistantId}
              onChange={(e) => setAssistantId(e.target.value)}
              className={`bg-white/5 border-white/10 text-white placeholder:text-gray-500 ${
                !isValidFormat ? 'border-red-500' : ''
              }`}
              disabled={isSaving}
            />
            {!isValidFormat && (
              <p className="text-red-400 text-xs mt-1">
                Assistant ID moet beginnen met "asst_"
              </p>
            )}
            <p className="text-gray-500 text-xs mt-2">
              Je vindt dit in je Vapi Dashboard → Assistants → Select Assistant → ID
            </p>
          </div>

          {error && (
            <Alert className="bg-red-500/10 border-red-500/30">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <AlertDescription className="text-red-400">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            disabled={!assistantId.trim() || !isValidFormat || isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Opslaan...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Activeer Dashboard
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10">
          <p className="text-center text-gray-500 text-sm">
            Nog geen Vapi account?{' '}
            <a 
              href="https://vapi.ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline"
            >
              Maak er een aan
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
}

// =============================================================================
// LOADING SCREEN
// =============================================================================
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Dashboard laden...</p>
      </div>
    </div>
  );
}

// =============================================================================
// ERROR SCREEN - When backend is completely unreachable
// =============================================================================
function ErrorScreen({ message, onRetry }) {
  return (
    <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center p-4">
      <Card className="bg-[#111318] border-white/10 p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-red-400" />
        </div>
        <h1 className="text-xl font-bold text-white mb-2">
          Er ging iets mis
        </h1>
        <p className="text-gray-400 mb-6">
          {message}
        </p>
        <Button
          onClick={onRetry}
          className="bg-white/10 hover:bg-white/20 text-white"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Opnieuw proberen
        </Button>
      </Card>
    </div>
  );
}

// =============================================================================
// MAIN DASHBOARD COMPONENT
// =============================================================================
export default function DashboardWithVapi() {
  // ==========================================================================
  // STATE
  // ==========================================================================
  
  // App state
  const [appState, setAppState] = useState('loading'); // 'loading' | 'onboarding' | 'dashboard' | 'error'
  const [fatalError, setFatalError] = useState(null);
  
  // Filter state
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedAssistant, setSelectedAssistant] = useState('all');
  const [timeRange, setTimeRange] = useState('30d');
  
  // Data states - EMPTY by default, NO mock data
  const [chartData, setChartData] = useState([]);
  const [assistantStats, setAssistantStats] = useState([]);
  const [recentCalls, setRecentCalls] = useState([]);
  
  // Loading states
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [isLoadingAssistants, setIsLoadingAssistants] = useState(false);
  const [isLoadingCalls, setIsLoadingCalls] = useState(false);
  const [isSavingAssistant, setIsSavingAssistant] = useState(false);
  
  // Error states
  const [analyticsError, setAnalyticsError] = useState(null);
  const [assistantsError, setAssistantsError] = useState(null);
  const [callsError, setCallsError] = useState(null);
  const [onboardingError, setOnboardingError] = useState(null);

  // ==========================================================================
  // INITIAL CHECK - Determine if user has assistant linked
  // ==========================================================================
  useEffect(() => {
    checkAssistantStatus();
  }, []);

  const checkAssistantStatus = async () => {
    setAppState('loading');
    setFatalError(null);
    
    try {
      // Use callFunction helper instead of base44.functions.call
      const result = await callFunction("vapiAssistants", {});
      
      console.log("Initial check - vapiAssistants result:", result);
      
      if (result.error === "NO_ASSISTANT_SET") {
        // User needs to set up their assistant
        setAppState('onboarding');
        return;
      }
      
      if (result.source === "error") {
        // Backend error (not NO_ASSISTANT_SET)
        throw new Error(result.error || "Backend error");
      }
      
      // User has assistant, show dashboard
      setAppState('dashboard');
      
      // Load initial data
      fetchAllData();
      
    } catch (error) {
      console.error("checkAssistantStatus error:", error);
      setFatalError(error.message || "Kon verbinding met backend niet maken");
      setAppState('error');
    }
  };

  // ==========================================================================
  // SAVE ASSISTANT ID (Onboarding)
  // ==========================================================================
  const handleSaveAssistant = async (assistantId) => {
    setIsSavingAssistant(true);
    setOnboardingError(null);
    
    try {
      // Use callFunction helper
      const result = await callFunction("saveAssistantId", { assistantId });
      
      console.log("saveAssistantId result:", result);
      
      if (result.source === "error") {
        setOnboardingError(result.error || "Kon assistant niet opslaan");
        return;
      }
      
      // Success - switch to dashboard
      setAppState('dashboard');
      fetchAllData();
      
    } catch (error) {
      console.error("handleSaveAssistant error:", error);
      setOnboardingError(error.message || "Onbekende fout bij opslaan");
    } finally {
      setIsSavingAssistant(false);
    }
  };

  // ==========================================================================
  // DATA FETCHING
  // ==========================================================================
  const fetchAllData = () => {
    fetchAnalytics();
    fetchAssistants();
    fetchRecentCalls();
  };

  const fetchAnalytics = async () => {
    setIsLoadingAnalytics(true);
    setAnalyticsError(null);

    try {
      // Use callFunction helper
      const result = await callFunction("vapiAnalytics", {
        timeRange,
        assistant: selectedAssistant,
      });

      console.log("vapiAnalytics response:", result);

      if (result.error === "NO_ASSISTANT_SET") {
        setAppState('onboarding');
        return;
      }

      if (result.source === "error") {
        setAnalyticsError(result.error || "Kon analytics niet laden");
        setChartData([]);
        return;
      }

      if (result.source === "live") {
        setChartData(result.chartData || []);
      }

    } catch (error) {
      console.error("fetchAnalytics error:", error);
      setAnalyticsError("Kon backend analytics niet bereiken");
      setChartData([]);
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const fetchAssistants = async () => {
    setIsLoadingAssistants(true);
    setAssistantsError(null);

    try {
      // Use callFunction helper
      const result = await callFunction("vapiAssistants", {});

      console.log("vapiAssistants response:", result);

      if (result.error === "NO_ASSISTANT_SET") {
        setAppState('onboarding');
        return;
      }

      if (result.source === "error") {
        setAssistantsError(result.error || "Kon assistants niet laden");
        setAssistantStats([]);
        return;
      }

      if (result.source === "live" && Array.isArray(result.assistants)) {
        setAssistantStats(result.assistants);
      }

    } catch (error) {
      console.error("fetchAssistants error:", error);
      setAssistantsError("Kon backend assistants niet bereiken");
      setAssistantStats([]);
    } finally {
      setIsLoadingAssistants(false);
    }
  };

  const fetchRecentCalls = async () => {
    setIsLoadingCalls(true);
    setCallsError(null);

    try {
      // Use callFunction helper
      const result = await callFunction("vapiRecentCalls", {
        limit: 50,
      });

      console.log("vapiRecentCalls response:", result);

      if (result.error === "NO_ASSISTANT_SET") {
        setAppState('onboarding');
        return;
      }

      if (result.source === "error") {
        setCallsError(result.error || "Kon calls niet laden");
        setRecentCalls([]);
        return;
      }

      if (result.source === "live" && Array.isArray(result.calls)) {
        setRecentCalls(result.calls);
      }

    } catch (error) {
      console.error("fetchRecentCalls error:", error);
      setCallsError("Kon backend calls niet bereiken");
      setRecentCalls([]);
    } finally {
      setIsLoadingCalls(false);
    }
  };

  // Refetch when filters change
  useEffect(() => {
    if (appState === 'dashboard') {
      fetchAnalytics();
    }
  }, [timeRange, selectedAssistant]);

  // ==========================================================================
  // COMPUTED VALUES
  // ==========================================================================
  const metrics = useMemo(() => {
    if (!chartData.length) return null;
    
    const totalCalls = chartData.reduce((sum, d) => sum + d.calls, 0);
    const avgDuration = Math.round(chartData.reduce((sum, d) => sum + d.avgDuration, 0) / chartData.length);
    const totalCost = chartData.reduce((sum, d) => sum + d.cost, 0);
    const avgCost = totalCalls > 0 ? totalCost / totalCalls : 0;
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
      ? JSON.stringify({ chartData, assistantStats, recentCalls }, null, 2)
      : convertToCSV(chartData);
    
    const blob = new Blob([dataStr], { type: format === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vapi-analytics.${format}`;
    a.click();
  };

  // ==========================================================================
  // RENDER
  // ==========================================================================
  
  // Loading state
  if (appState === 'loading') {
    return <LoadingScreen />;
  }
  
  // Onboarding state
  if (appState === 'onboarding') {
    return (
      <OnboardingScreen 
        onSave={handleSaveAssistant}
        isSaving={isSavingAssistant}
        error={onboardingError}
      />
    );
  }
  
  // Fatal error state
  if (appState === 'error') {
    return (
      <ErrorScreen 
        message={fatalError}
        onRetry={checkAssistantStatus}
      />
    );
  }

  // Dashboard state
  return (
    <div className="min-h-screen bg-[#0a0c10]">
      <div className="border-b border-white/5">
        <header className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-white">Vapi Analytics</h1>
                <p className="text-sm text-gray-500">Real-time dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => fetchAllData()}
                className="bg-white/5 border-white/10 text-white hover:bg-white/10"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Vernieuwen
              </Button>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-[140px] bg-white/5 border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#161b22] border-white/10">
                  <SelectItem value="24h" className="text-white hover:bg-white/10">Laatste 24 uur</SelectItem>
                  <SelectItem value="7d" className="text-white hover:bg-white/10">Laatste 7 dagen</SelectItem>
                  <SelectItem value="30d" className="text-white hover:bg-white/10">Laatste 30 dagen</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>
      </div>

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="bg-white/5 border border-white/10">
            <TabsTrigger value="overview" className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-gray-400">
              Overview
            </TabsTrigger>
            <TabsTrigger value="calls" className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-gray-400">
              Recent Calls
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {activeTab === 'calls' ? (
          <div>
            {callsError && <ErrorAlert message={callsError} onRetry={fetchRecentCalls} />}
            <RecentCallsTable calls={recentCalls} isLoading={isLoadingCalls} />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Metrics Row */}
            {analyticsError && <ErrorAlert message={analyticsError} onRetry={fetchAnalytics} />}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                title="Aantal Calls"
                value={metrics?.totalCalls || 0}
                icon={Phone}
                isLoading={isLoadingAnalytics}
              />
              <MetricCard
                title="Gem. Duur"
                value={metrics ? `${Math.floor(metrics.avgDuration / 60)}m ${metrics.avgDuration % 60}s` : '0m 0s'}
                icon={Clock}
                isLoading={isLoadingAnalytics}
              />
              <MetricCard
                title="Totale Kosten"
                value={metrics ? `$${metrics.totalCost}` : '$0.00'}
                icon={DollarSign}
                isLoading={isLoadingAnalytics}
              />
              <MetricCard
                title="Gem. Kosten / Call"
                value={metrics ? `$${metrics.avgCost}` : '$0.000'}
                icon={Activity}
                isLoading={isLoadingAnalytics}
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <UsageChart data={chartData} isLoading={isLoadingAnalytics} />
              <CallSuccessChart 
                data={chartData} 
                successRate={metrics?.avgSuccessRate || 0} 
                isLoading={isLoadingAnalytics} 
              />
            </div>

            <CostChart data={chartData} isLoading={isLoadingAnalytics} />

            {/* Assistants */}
            {assistantsError && <ErrorAlert message={assistantsError} onRetry={fetchAssistants} />}
            
            <Card className="bg-[#111318] border-white/5 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Actieve Assistants</p>
                  <p className="text-2xl font-bold text-white">{assistantStats.length}</p>
                </div>
              </div>
            </Card>
            
            <AssistantTable assistants={assistantStats} isLoading={isLoadingAssistants} />
          </div>
        )}
      </main>
    </div>
  );
}

// =============================================================================
// HELPERS
// =============================================================================
function convertToCSV(data) {
  if (!data.length) return '';
  const headers = Object.keys(data[0]);
  const rows = data.map(row => headers.map(h => row[h]).join(','));
  return [headers.join(','), ...rows].join('\n');
}