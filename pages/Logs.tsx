import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { Log } from '../types';

const Logs = () => {
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    setLogs(db.getLogs());
  }, []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-800">سجل عمليات النظام (Audit Log)</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
                <thead className="bg-white text-slate-500 border-b border-slate-100">
                    <tr>
                        <th className="p-4">الوقت والتاريخ</th>
                        <th className="p-4">نوع العملية</th>
                        <th className="p-4">التفاصيل</th>
                        <th className="p-4">المستخدم</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {logs.map(log => (
                        <tr key={log.id} className="hover:bg-slate-50">
                            <td className="p-4 font-mono text-slate-500 text-xs" dir="ltr">
                                {new Date(log.timestamp).toLocaleString('ar-EG')}
                            </td>
                            <td className="p-4 font-bold text-slate-700">{log.action}</td>
                            <td className="p-4 text-slate-600 max-w-md truncate" title={log.details}>{log.details}</td>
                            <td className="p-4">
                                <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs border border-slate-200">{log.user}</span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default Logs;
