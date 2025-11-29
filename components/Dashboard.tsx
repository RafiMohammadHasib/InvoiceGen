import React from 'react';
import { Invoice, InvoiceStatus } from '../types';
import { Plus, FileText, TrendingUp, AlertCircle } from 'lucide-react';

interface DashboardProps {
  invoices: Invoice[];
  onCreate: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ invoices, onCreate, onSelect, onDelete }) => {
  const totalRevenue = invoices
    .filter(i => i.status === InvoiceStatus.PAID)
    .reduce((acc, inv) => {
        const sub = inv.items.reduce((s, i) => s + (i.price * i.quantity), 0);
        return acc + (sub + (sub * (inv.taxRate/100)) - inv.discount);
    }, 0);

  const pendingAmount = invoices
    .filter(i => i.status === InvoiceStatus.PENDING || i.status === InvoiceStatus.DRAFT)
    .reduce((acc, inv) => {
        const sub = inv.items.reduce((s, i) => s + (i.price * i.quantity), 0);
        return acc + (sub + (sub * (inv.taxRate/100)) - inv.discount);
    }, 0);

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm flex items-start justify-between">
            <div>
                <p className="text-xs md:text-sm font-medium text-gray-500 mb-1">Total Revenue</p>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">${totalRevenue.toFixed(2)}</h3>
            </div>
            <div className="p-2 md:p-3 bg-green-50 rounded-lg text-green-600">
                <TrendingUp className="w-5 h-5 md:w-6 md:h-6" />
            </div>
        </div>
        <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm flex items-start justify-between">
            <div>
                <p className="text-xs md:text-sm font-medium text-gray-500 mb-1">Pending</p>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">${pendingAmount.toFixed(2)}</h3>
            </div>
            <div className="p-2 md:p-3 bg-yellow-50 rounded-lg text-yellow-600">
                <AlertCircle className="w-5 h-5 md:w-6 md:h-6" />
            </div>
        </div>
         <div className="bg-white p-5 md:p-6 rounded-xl border border-gray-200 shadow-sm flex items-start justify-between">
            <div>
                <p className="text-xs md:text-sm font-medium text-gray-500 mb-1">Invoices</p>
                <h3 className="text-xl md:text-2xl font-bold text-slate-900">{invoices.length}</h3>
            </div>
            <div className="p-2 md:p-3 bg-blue-50 rounded-lg text-blue-600">
                <FileText className="w-5 h-5 md:w-6 md:h-6" />
            </div>
        </div>
      </div>

      {/* Action Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-lg md:text-xl font-bold text-slate-800">Recent Invoices</h2>
        <button 
            onClick={onCreate}
            className="flex items-center px-3 py-2 md:px-4 md:py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition shadow-lg shadow-slate-900/20 text-sm md:text-base"
        >
            <Plus size={18} className="mr-1 md:mr-2" /> <span className="hidden xs:inline">Create Invoice</span><span className="xs:hidden">New</span>
        </button>
      </div>

      {/* Invoice List */}
      {invoices.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center py-20 text-gray-400">
              <FileText size={48} className="mx-auto mb-4 opacity-20" />
              <p>No invoices yet. Create your first one!</p>
          </div>
      ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50/50 border-b border-gray-100">
                            <tr>
                                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase">Number</th>
                                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase">Client</th>
                                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase text-right">Amount</th>
                                <th className="py-4 px-6 text-xs font-semibold text-gray-500 uppercase text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {invoices.map((inv) => {
                                 const sub = inv.items.reduce((s, i) => s + (i.price * i.quantity), 0);
                                 const total = sub + (sub * (inv.taxRate/100)) - inv.discount;
                                 
                                 return (
                                    <tr key={inv.id} className="hover:bg-gray-50 transition-colors cursor-pointer group" onClick={() => onSelect(inv.id)}>
                                        <td className="py-4 px-6 text-sm font-medium text-slate-900">{inv.number}</td>
                                        <td className="py-4 px-6 text-sm text-gray-600">{inv.to.name}</td>
                                        <td className="py-4 px-6 text-sm text-gray-500">{inv.date}</td>
                                        <td className="py-4 px-6">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium uppercase
                                                ${inv.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                                                inv.status === 'Overdue' ? 'bg-red-100 text-red-800' : 
                                                inv.status === 'Draft' ? 'bg-gray-100 text-gray-800' : 
                                                'bg-yellow-100 text-yellow-800'}`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-6 text-sm font-bold text-slate-900 text-right">
                                            ${total.toFixed(2)}
                                        </td>
                                        <td className="py-4 px-6 text-right">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); onDelete(inv.id); }}
                                                className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                 );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-3">
                {invoices.map((inv) => {
                     const sub = inv.items.reduce((s, i) => s + (i.price * i.quantity), 0);
                     const total = sub + (sub * (inv.taxRate/100)) - inv.discount;
                     
                     return (
                        <div 
                            key={inv.id} 
                            onClick={() => onSelect(inv.id)}
                            className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm active:bg-gray-50"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <span className="text-xs font-bold text-gray-400">#{inv.number}</span>
                                    <h4 className="font-bold text-slate-900 text-sm mt-0.5">{inv.to.name || 'Unknown Client'}</h4>
                                </div>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium uppercase
                                    ${inv.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                                    inv.status === 'Overdue' ? 'bg-red-100 text-red-800' : 
                                    inv.status === 'Draft' ? 'bg-gray-100 text-gray-800' : 
                                    'bg-yellow-100 text-yellow-800'}`}>
                                    {inv.status}
                                </span>
                            </div>
                            <div className="flex justify-between items-end border-t border-gray-100 pt-3">
                                <div className="text-xs text-gray-500">
                                    <p>{inv.date}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold text-slate-900">${total.toFixed(2)}</p>
                                </div>
                            </div>
                            <div className="mt-3 flex justify-end">
                                <button 
                                    onClick={(e) => { e.stopPropagation(); onDelete(inv.id); }}
                                    className="text-xs text-red-500 px-2 py-1 hover:bg-red-50 rounded"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                     );
                })}
            </div>
          </>
      )}
    </div>
  );
};

export default Dashboard;