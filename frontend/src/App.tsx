import { useEffect, useState } from 'react';

interface SecurityEvent {
  id: number;
  event_time: string;
  event_source: string;
  event_name: string;
  user_identity: string;
  severity: string;
  ai_remediation: string;
}

export default function App() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);

  const fetchEvents = async () => {
    try {
      // FIXED URL: Swapped localhost for 127.0.0.1
      const res = await fetch('http://127.0.0.1:5050/api/events');
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error('Failed to update live stream feed.', err);
    }
  };

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 5000); // Live poll updates every 5 seconds
    return () => clearInterval(interval);
  }, []);

  // Simulates an AWS CloudTrail Log notification event payload hitting our stack
  const simulateAttack = async () => {
    const mockLog = {
      eventTime: new Date().toISOString(),
      eventSource: "iam.amazonaws.com",
      eventName: "AuthorizeSecurityGroupIngress",
      userIdentity: { arn: "arn:aws:iam::112233445566:user/MaliciousActor" }
    };

    // FIXED URL: Swapped localhost for 127.0.0.1
    await fetch('http://127.0.0.1:5050/api/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mockLog),
    });
    fetchEvents();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-8">
      <header className="flex justify-between items-center border-b border-slate-800 pb-6 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">CloudGuard AI Engine</h1>
          <p className="text-sm text-slate-400 mt-1">Real-Time Threat Detection & Automated IAM Remediation Pipeline</p>
        </div>
        <button 
          onClick={simulateAttack}
          className="bg-red-600 hover:bg-red-700 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition-all shadow-lg shadow-red-900/20"
        >
          Simulate AWS Attack Event
        </button>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
          <div className="p-5 border-b border-slate-800 bg-slate-900/80">
            <h2 className="font-semibold text-slate-200">Active Pipeline Incident Logs</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-xs tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Source</th>
                  <th className="p-4">Action Event</th>
                  <th className="p-4">Risk Factor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {events.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500 italic">No network breaches discovered. System operating normally.</td>
                  </tr>
                ) : (
                  events.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 font-mono text-xs text-slate-400">{new Date(e.event_time).toLocaleTimeString()}</td>
                      <td className="p-4 font-medium text-slate-200">{e.event_source}</td>
                      <td className="p-4 text-slate-300 font-mono text-xs">{e.event_name}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold tracking-wide ${e.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}`}>
                          {e.severity}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 backdrop-blur-sm">
            <h2 className="font-semibold text-slate-200 mb-4 border-b border-slate-800 pb-3">AI Agent Diagnostics Panel</h2>
            {events.length === 0 ? (
              <p className="text-slate-500 text-sm italic">Awaiting incident stream telemetry data...</p>
            ) : (
              <div className="space-y-4">
                <div className="text-xs text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <span className="font-bold text-slate-300 block mb-1">Target Identity Profile:</span>
                  {events[0].user_identity}
                </div>
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg font-mono text-xs text-emerald-400 leading-relaxed shadow-inner">
                  <span className="text-slate-400 font-bold block mb-2 font-sans text-sm">Automated Playground Output:</span>
                  {events[0].ai_remediation}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}