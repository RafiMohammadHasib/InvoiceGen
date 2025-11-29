import React from 'react';
import { Invoice } from '../types';

interface InvoicePreviewProps {
  invoice: Invoice;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoice }) => {
  const subtotal = invoice.items.reduce((acc, item) => acc + (item.quantity * item.price), 0);
  const taxAmount = subtotal * (invoice.taxRate / 100);
  const total = subtotal + taxAmount - invoice.discount;
  const amountPaid = invoice.payments.reduce((acc, p) => acc + p.amount, 0);
  const balanceDue = total - amountPaid;

  const themeColor = invoice.theme?.primaryColor || '#00897B';
  const themeFont = invoice.theme?.fontFamily || 'Inter';

  return (
    <div 
        className="bg-white text-slate-900 p-10 md:p-12 max-w-4xl mx-auto shadow-none print:shadow-none min-h-[1000px] relative flex flex-col"
        style={{ fontFamily: themeFont }}
    >
      {/* Header Row */}
      <div className="flex justify-between items-start mb-12">
        <div>
          <h1 className="text-5xl font-bold tracking-tight uppercase" style={{ color: themeColor }}>INVOICE</h1>
        </div>
        <div className="text-right">
          <div className="flex flex-col items-end">
              {invoice.from.logoUrl ? (
                <img src={invoice.from.logoUrl} alt="Logo" className="h-12 w-auto mb-3 object-contain" />
              ) : (
                 <h3 className="font-bold text-xl text-slate-800 uppercase tracking-wide">{invoice.from.name}</h3>
              )}
              {invoice.from.logoUrl && <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wide mb-1">{invoice.from.name}</h3>}
              <div className="text-slate-500 text-xs mt-1 whitespace-pre-line leading-relaxed text-right">
                  {invoice.from.address}
              </div>
          </div>
        </div>
      </div>

      {/* Details Row */}
      <div className="flex justify-between items-start mb-8">
        <div className="w-1/2 pr-8">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Bill to</h4>
            <h3 className="text-base text-slate-800 font-semibold mb-1">{invoice.to.name}</h3>
            <div className="text-slate-500 text-xs whitespace-pre-line leading-relaxed">
                {invoice.to.address}
            </div>
            <p className="text-slate-500 text-xs mt-1">{invoice.to.email}</p>
        </div>
        
        <div className="w-1/3 text-right space-y-3">
            <div className="flex justify-between border-b border-gray-100 pb-1">
                <span className="text-slate-500 text-xs font-medium uppercase">Invoice No.</span>
                <span className="text-slate-800 text-sm font-semibold">#{invoice.number}</span>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-1">
                <span className="text-slate-500 text-xs font-medium uppercase">Date</span>
                <span className="text-slate-800 text-sm font-semibold">{invoice.date}</span>
            </div>
            <div className="flex justify-between border-b border-gray-100 pb-1">
                <span className="text-slate-500 text-xs font-medium uppercase">Due Date</span>
                <span className="text-slate-800 text-sm font-semibold">{invoice.dueDate}</span>
            </div>
        </div>
      </div>

      {/* Decorative Separator */}
      <div className="w-full h-px bg-gray-200 mb-8 relative">
          <div className="absolute top-0 left-0 h-full w-24" style={{ backgroundColor: themeColor }}></div>
      </div>

      {/* Line Items Table */}
      <div className="mb-8">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr>
              <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider w-1/2 border-b border-gray-100">Description</th>
              <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider text-right border-b border-gray-100">Price</th>
              <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider text-right border-b border-gray-100">Qty</th>
              <th className="py-3 text-xs font-bold text-slate-400 uppercase tracking-wider text-right border-b border-gray-100">Total</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {invoice.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-50 last:border-0">
                <td className="py-4 text-slate-700 font-medium pr-4 align-top">
                    {item.description}
                </td>
                <td className="py-4 text-slate-500 text-right align-top">${item.price.toFixed(2)}</td>
                <td className="py-4 text-slate-500 text-right align-top">{item.quantity}</td>
                <td className="py-4 text-slate-700 text-right font-semibold align-top">
                  ${(item.quantity * item.price).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Section: Totals & Footer Info */}
      <div className="flex flex-row justify-between items-start">
          
          {/* Left Column: Notes & Instructions */}
          <div className="w-[55%] pr-12 pt-4">
             {/* Payment Instructions */}
             {invoice.paymentInfo && (
                <div className="mb-6">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Payment Instructions</h4>
                    <p className="text-slate-600 text-xs whitespace-pre-line leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">
                        {invoice.paymentInfo}
                    </p>
                </div>
             )}
             
             {/* Terms */}
             {invoice.terms && (
                <div className="mb-6">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Terms & Conditions</h4>
                    <p className="text-slate-500 text-[10px] leading-relaxed text-justify">
                        {invoice.terms}
                    </p>
                </div>
             )}
             
             {/* Notes */}
             {invoice.notes && (
                <div className="mb-6">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notes</h4>
                    <p className="text-slate-500 text-xs leading-relaxed">
                        {invoice.notes}
                    </p>
                </div>
             )}

             {/* Signature */}
             {invoice.signature && (
                  <div className="mt-8">
                       <img src={invoice.signature} alt="Signature" className="h-12 mb-2 object-contain" />
                       <div className="h-px w-40 bg-gray-300 mb-1"></div>
                       <p className="text-[10px] text-slate-400 uppercase tracking-wide">Authorized Signature</p>
                  </div>
              )}
          </div>

          {/* Right Column: Clean Ledger Style Calculations */}
          <div className="w-[40%] pt-2">
               <div className="space-y-3 pb-4 border-b border-gray-100">
                 <div className="flex justify-between text-sm text-slate-600">
                     <span className="font-medium">Subtotal</span>
                     <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
                 </div>
                 {invoice.discount > 0 && (
                     <div className="flex justify-between text-sm text-red-500">
                         <span>Discount</span>
                         <span>-${invoice.discount.toFixed(2)}</span>
                     </div>
                 )}
                 <div className="flex justify-between text-sm text-slate-600">
                     <span className="font-medium">Tax ({invoice.taxRate}%)</span>
                     <span className="font-semibold text-slate-900">${taxAmount.toFixed(2)}</span>
                 </div>
               </div>

               {/* Total Line */}
               <div className="flex justify-between items-center py-4">
                   <span className="text-lg font-bold" style={{ color: themeColor }}>Total</span>
                   <span className="text-xl font-bold" style={{ color: themeColor }}>${total.toFixed(2)}</span>
               </div>
               
               {/* Payments Ledger - Integrated Flow */}
               {invoice.payments.length > 0 && (
                 <div className="space-y-2 mb-4 pt-2">
                     <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right mb-2">Less Payments</div>
                     {invoice.payments.map(p => (
                         <div key={p.id} className="flex justify-between text-xs items-center group">
                             <div className="flex items-center text-slate-500">
                                <span className="mr-2">{p.date}</span>
                                <span className="italic opacity-70">({p.method})</span>
                             </div>
                             <span className="font-semibold text-emerald-600">-${p.amount.toFixed(2)}</span>
                         </div>
                     ))}
                 </div>
               )}

               {/* Balance Due - Prominent */}
               <div className="flex justify-between items-center pt-4 border-t-2 border-slate-900 mt-2">
                   <span className="text-base font-bold text-slate-800 uppercase tracking-tight">Amount Due</span>
                   <span className="text-2xl font-extrabold text-slate-900">${balanceDue.toFixed(2)}</span>
               </div>
          </div>
      </div>

      {/* Footer Bar */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-14 flex items-center justify-between px-12 text-white text-xs print:fixed print:bottom-0"
        style={{ backgroundColor: themeColor }}
      >
         <div className="font-medium opacity-90">{invoice.from.email}</div>
         <div className="font-medium opacity-90">{invoice.from.website}</div>
      </div>
    </div>
  );
};

export default InvoicePreview;