import React, { useState, useEffect, useRef } from 'react';
import { Invoice, LineItem, InvoiceStatus, PaymentRecord, PaymentMethod } from '../types';
import { Plus, Trash2, Check, Loader2, Image as ImageIcon, Palette, X, CreditCard, ArrowLeft, Save, Download, Printer } from 'lucide-react';
import SignaturePad from './SignaturePad';

interface InvoiceEditorProps {
  invoice: Invoice;
  onChange: (invoice: Invoice) => void;
  onSave: () => void;
  onAutoSave: () => void;
  onBack: () => void;
  onPrint: () => void;
  onDownloadPdf: () => void;
}

const THEME_COLORS = [
    { name: 'Teal', value: '#00897B' },
    { name: 'Slate', value: '#0f172a' },
    { name: 'Blue', value: '#2563eb' },
    { name: 'Emerald', value: '#059669' },
    { name: 'Violet', value: '#7c3aed' },
    { name: 'Rose', value: '#e11d48' },
    { name: 'Orange', value: '#ea580c' },
];

const THEME_FONTS = [
    { name: 'Modern (Inter)', value: 'Inter' },
    { name: 'Classic (Playfair)', value: 'Playfair Display' },
    { name: 'Clean (Lato)', value: 'Lato' },
];

const InvoiceEditor: React.FC<InvoiceEditorProps> = ({ invoice, onChange, onSave, onAutoSave, onBack, onPrint, onDownloadPdf }) => {
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'modified'>('saved');
  const [showThemePicker, setShowThemePicker] = useState(false);
  
  // State for inline payment adding
  const [isAddingPayment, setIsAddingPayment] = useState(false);
  const [newPayment, setNewPayment] = useState<Partial<PaymentRecord>>({
      date: new Date().toISOString().split('T')[0],
      method: PaymentMethod.BANK_TRANSFER,
      amount: 0,
      note: ''
  });

  const isFirstRender = useRef(true);

  // Initialize theme if missing
  useEffect(() => {
    if (!invoice.theme) {
        onChange({
            ...invoice,
            theme: { primaryColor: '#00897B', fontFamily: 'Inter' }
        });
    }
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setSaveStatus('modified');
    const timer = setTimeout(() => {
      setSaveStatus('saving');
      onAutoSave();
      setTimeout(() => setSaveStatus('saved'), 500);
    }, 2000);

    return () => clearTimeout(timer);
  }, [invoice, onAutoSave]);

  const handleFromChange = (field: string, value: string) => {
    onChange({ ...invoice, from: { ...invoice.from, [field]: value } });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleFromChange('logoUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToChange = (field: string, value: string) => {
    onChange({ ...invoice, to: { ...invoice.to, [field]: value } });
  };

  const updateItem = (id: string, field: keyof LineItem, value: any) => {
    const newItems = invoice.items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    );
    onChange({ ...invoice, items: newItems });
  };

  const addItem = () => {
    const newItem: LineItem = {
      id: Date.now().toString(),
      description: 'New Service Item',
      quantity: 1,
      price: 0
    };
    onChange({ ...invoice, items: [...invoice.items, newItem] });
  };

  const removeItem = (id: string) => {
    onChange({ ...invoice, items: invoice.items.filter(i => i.id !== id) });
  };

  const confirmAddPayment = () => {
    if (!newPayment.amount || newPayment.amount <= 0) return;
    
    const paymentToAdd: PaymentRecord = {
        id: Date.now().toString(),
        date: newPayment.date || new Date().toISOString().split('T')[0],
        amount: newPayment.amount,
        method: newPayment.method || PaymentMethod.BANK_TRANSFER,
        note: newPayment.note
    };
    
    onChange({ ...invoice, payments: [...invoice.payments, paymentToAdd] });
    setIsAddingPayment(false);
    setNewPayment({
        date: new Date().toISOString().split('T')[0],
        method: PaymentMethod.BANK_TRANSFER,
        amount: 0,
        note: ''
    });
  };

  const removePayment = (id: string) => {
    onChange({ ...invoice, payments: invoice.payments.filter(p => p.id !== id) });
  };

  const handleThemeChange = (field: 'primaryColor' | 'fontFamily', value: string) => {
      onChange({
          ...invoice,
          theme: {
              ...invoice.theme,
              [field]: value
          }
      });
  };

  const subtotal = invoice.items.reduce((acc, item) => acc + (item.quantity * item.price), 0);
  const taxAmount = subtotal * (invoice.taxRate / 100);
  const total = subtotal + taxAmount - invoice.discount;
  const amountPaid = invoice.payments.reduce((acc, p) => acc + p.amount, 0);
  const balanceDue = total - amountPaid;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-20 md:mb-0 relative">
      {/* Toolbar */}
      <div className="flex flex-wrap justify-between items-center p-3 md:p-4 border-b border-gray-100 bg-gray-50/50 sticky top-0 z-20 backdrop-blur-sm gap-2">
        <button onClick={onBack} className="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 px-2 py-1">
          <ArrowLeft className="w-4 h-4 mr-1" /> <span className="hidden xs:inline">Back</span>
        </button>
        <div className="flex gap-2 md:gap-3 items-center">
            <div className="hidden sm:flex items-center text-xs font-medium text-gray-400">
                {saveStatus === 'saved' && (
                    <span className="flex items-center"><Check size={12} className="mr-1" /> Saved</span>
                )}
                {saveStatus === 'saving' && (
                    <span className="flex items-center"><Loader2 size={12} className="mr-1 animate-spin" /> Saving...</span>
                )}
                {saveStatus === 'modified' && (
                    <span>Unsaved...</span>
                )}
            </div>

            <div className="relative">
                <button 
                    onClick={() => setShowThemePicker(!showThemePicker)}
                    className={`flex items-center px-3 py-2 border rounded-md text-xs md:text-sm font-medium transition-colors ${showThemePicker ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                >
                    <Palette className="w-4 h-4 mr-2" /> <span className="hidden xs:inline">Design</span>
                </button>
                
                {showThemePicker && (
                    <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 p-4 z-50 animate-fade-in">
                        <div className="flex justify-between items-center mb-3">
                            <h4 className="text-xs font-bold text-gray-500 uppercase">Customize Theme</h4>
                            <button onClick={() => setShowThemePicker(false)} className="text-gray-400 hover:text-gray-600"><X size={14}/></button>
                        </div>
                        
                        <div className="mb-4">
                            <label className="text-xs text-gray-600 mb-2 block font-medium">Accent Color</label>
                            <div className="flex flex-wrap gap-2">
                                {THEME_COLORS.map(color => (
                                    <button
                                        key={color.value}
                                        onClick={() => handleThemeChange('primaryColor', color.value)}
                                        className={`w-6 h-6 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500 ${invoice.theme?.primaryColor === color.value ? 'ring-2 ring-offset-1 ring-gray-400' : ''}`}
                                        style={{ backgroundColor: color.value }}
                                        title={color.name}
                                    />
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs text-gray-600 mb-2 block font-medium">Font Style</label>
                            <div className="space-y-2">
                                {THEME_FONTS.map(font => (
                                    <button
                                        key={font.value}
                                        onClick={() => handleThemeChange('fontFamily', font.value)}
                                        className={`w-full text-left px-3 py-2 text-sm rounded border ${invoice.theme?.fontFamily === font.value ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 hover:bg-gray-50 text-gray-700'}`}
                                        style={{ fontFamily: font.value }}
                                    >
                                        {font.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <button onClick={onSave} className="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-md text-xs md:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                <Save className="w-4 h-4 mr-2" /> <span className="hidden xs:inline">Save</span>
            </button>
            <button onClick={onPrint} className="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-md text-xs md:text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                <Printer className="w-4 h-4 mr-2" /> <span className="hidden xs:inline">Print</span>
            </button>
            <button onClick={onDownloadPdf} className="flex items-center px-3 py-2 bg-slate-900 text-white rounded-md text-xs md:text-sm font-medium hover:bg-slate-800 transition-colors shadow-sm">
                <Download className="w-4 h-4 mr-2" /> <span className="hidden xs:inline">PDF</span>
            </button>
        </div>
      </div>

      <div className="p-4 md:p-8 space-y-8">
        
        {/* Top Meta Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">From (Business)</h3>
                
                {/* Logo Upload */}
                <div className="flex items-start gap-4 mb-5 pb-5 border-b border-gray-200 border-dashed">
                    <div className="relative group shrink-0">
                        <div 
                            className="w-16 h-16 bg-white border border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-500 overflow-hidden"
                            onClick={() => document.getElementById('logo-upload')?.click()}
                        >
                            {invoice.from.logoUrl ? (
                                <img src={invoice.from.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                            ) : (
                                <div className="text-center p-1">
                                    <ImageIcon size={20} className="text-gray-400 mx-auto" />
                                    <span className="text-[9px] text-gray-400 block mt-1 leading-tight">Logo</span>
                                </div>
                            )}
                        </div>
                        <input 
                            type="file" 
                            id="logo-upload" 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleLogoUpload}
                        />
                         {invoice.from.logoUrl && (
                             <button
                                onClick={(e) => { e.stopPropagation(); handleFromChange('logoUrl', ''); }}
                                className="absolute -top-2 -right-2 bg-white text-red-500 border border-red-100 rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                                title="Remove Logo"
                             >
                                <Trash2 size={12} />
                             </button>
                         )}
                    </div>
                    <div className="flex-1 pt-1">
                        <h4 className="text-sm font-medium text-gray-700">Business Logo</h4>
                        <p className="text-xs text-gray-500 mt-1">Upload a square or landscape logo.</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <input 
                        className="w-full text-sm font-semibold text-gray-900 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none pb-1 placeholder-gray-400" 
                        placeholder="Business Name"
                        value={invoice.from.name}
                        onChange={(e) => handleFromChange('name', e.target.value)}
                    />
                    <input 
                        className="w-full text-sm text-gray-600 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none pb-1 placeholder-gray-400" 
                        placeholder="Email Address"
                        value={invoice.from.email}
                        onChange={(e) => handleFromChange('email', e.target.value)}
                    />
                    <textarea 
                        className="w-full text-sm text-gray-600 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none pb-1 placeholder-gray-400 resize-none" 
                        placeholder="Address"
                        rows={2}
                        value={invoice.from.address}
                        onChange={(e) => handleFromChange('address', e.target.value)}
                    />
                    <input 
                        className="w-full text-sm text-gray-600 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none pb-1 placeholder-gray-400" 
                        placeholder="Phone"
                        value={invoice.from.phone}
                        onChange={(e) => handleFromChange('phone', e.target.value)}
                    />
                     <input 
                        className="w-full text-sm text-gray-600 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none pb-1 placeholder-gray-400" 
                        placeholder="Website (Optional)"
                        value={invoice.from.website || ''}
                        onChange={(e) => handleFromChange('website', e.target.value)}
                    />
                </div>
            </div>

            <div className="space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Invoice Number</label>
                        <input 
                            type="text"
                            value={invoice.number}
                            onChange={(e) => onChange({...invoice, number: e.target.value})}
                            className="w-full p-2 border border-gray-200 rounded-md text-sm font-medium"
                        />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                        <select 
                            value={invoice.status}
                            onChange={(e) => onChange({...invoice, status: e.target.value as InvoiceStatus})}
                            className="w-full p-2 border border-gray-200 rounded-md text-sm bg-white"
                        >
                            {Object.values(InvoiceStatus).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Date Issued</label>
                        <input 
                            type="date"
                            value={invoice.date}
                            onChange={(e) => onChange({...invoice, date: e.target.value})}
                            className="w-full p-2 border border-gray-200 rounded-md text-sm text-gray-600"
                        />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Due Date</label>
                        <input 
                            type="date"
                            value={invoice.dueDate}
                            onChange={(e) => onChange({...invoice, dueDate: e.target.value})}
                            className="w-full p-2 border border-gray-200 rounded-md text-sm text-gray-600"
                        />
                    </div>
                 </div>
            </div>
        </div>

        {/* Client Section */}
        <div className="p-4 bg-blue-50/30 rounded-lg border border-blue-100">
             <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-4">Bill To (Client)</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                    className="w-full p-2 bg-white border border-blue-100 rounded-md text-sm focus:ring-2 focus:ring-blue-100 outline-none placeholder-blue-300" 
                    placeholder="Client Name"
                    value={invoice.to.name}
                    onChange={(e) => handleToChange('name', e.target.value)}
                />
                <input 
                    className="w-full p-2 bg-white border border-blue-100 rounded-md text-sm focus:ring-2 focus:ring-blue-100 outline-none placeholder-blue-300" 
                    placeholder="Client Email"
                    value={invoice.to.email}
                    onChange={(e) => handleToChange('email', e.target.value)}
                />
                <textarea 
                    className="w-full md:col-span-2 p-2 bg-white border border-blue-100 rounded-md text-sm focus:ring-2 focus:ring-blue-100 outline-none resize-none placeholder-blue-300" 
                    placeholder="Client Address"
                    rows={2}
                    value={invoice.to.address}
                    onChange={(e) => handleToChange('address', e.target.value)}
                />
             </div>
        </div>

        {/* Items Section */}
        <div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-gray-700">Line Items</h3>
                <button 
                    onClick={addItem}
                    className="text-xs flex items-center bg-slate-900 text-white px-3 py-1.5 rounded hover:bg-slate-700 transition"
                >
                    <Plus size={14} className="mr-1" /> Add Item
                </button>
            </div>
            
            <div className="rounded-lg border border-gray-200 overflow-hidden">
                <div className="hidden md:flex bg-gray-50 border-b border-gray-200 text-xs font-medium text-gray-500 uppercase px-4 py-3">
                    <div className="w-1/2">Description</div>
                    <div className="w-20 text-right">Qty</div>
                    <div className="w-32 text-right">Price</div>
                    <div className="flex-1 text-right">Total</div>
                    <div className="w-10"></div>
                </div>

                <div className="divide-y divide-gray-100">
                    {invoice.items.map((item) => (
                        <div key={item.id} className="p-4 md:px-4 md:py-3 flex flex-col md:flex-row md:items-start gap-4 group hover:bg-gray-50/50 bg-white">
                            <div className="w-full md:w-1/2 relative">
                                <label className="md:hidden text-[10px] font-bold text-gray-400 uppercase mb-1 block">Description</label>
                                <textarea
                                    value={item.description}
                                    onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                                    rows={2}
                                    className="w-full p-2 text-sm border border-gray-200 md:border-transparent hover:border-gray-200 focus:border-blue-500 rounded resize-none bg-transparent focus:bg-white outline-none"
                                    placeholder="Item description"
                                />
                            </div>

                            <div className="flex gap-4 w-full md:w-auto md:contents">
                                <div className="flex-1 md:w-20 md:flex-none">
                                    <label className="md:hidden text-[10px] font-bold text-gray-400 uppercase mb-1 block">Qty</label>
                                    <input
                                        type="number"
                                        value={item.quantity}
                                        onChange={(e) => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                                        className="w-full text-right p-2 text-sm border border-gray-200 md:border-transparent hover:border-gray-200 focus:border-blue-500 rounded bg-transparent focus:bg-white outline-none"
                                    />
                                </div>
                                <div className="flex-1 md:w-32 md:flex-none">
                                    <label className="md:hidden text-[10px] font-bold text-gray-400 uppercase mb-1 block">Price</label>
                                    <input
                                        type="number"
                                        value={item.price}
                                        onChange={(e) => updateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                                        className="w-full text-right p-2 text-sm border border-gray-200 md:border-transparent hover:border-gray-200 focus:border-blue-500 rounded bg-transparent focus:bg-white outline-none"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-between items-center md:flex-1 md:justify-end gap-2 mt-2 md:mt-0 pt-2 md:pt-2 border-t md:border-t-0 border-gray-100">
                                <div className="md:hidden text-sm font-medium text-gray-500">Total</div>
                                <div className="text-sm font-bold text-gray-700">
                                    ${(item.quantity * item.price).toFixed(2)}
                                </div>
                                <div className="hidden md:block w-10 text-center">
                                     <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 p-2"><Trash2 size={14} /></button>
                                </div>
                            </div>
                            
                             <button onClick={() => removeItem(item.id)} className="md:hidden absolute top-2 right-2 text-gray-300 hover:text-red-500 p-2"><Trash2 size={14} /></button>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* Footer Calcs & Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6 border-t border-gray-100">
            {/* Left Side: Notes & Instructions */}
            <div className="space-y-6">
                <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Payment Instructions</label>
                    <textarea 
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-100 outline-none resize-none transition-shadow"
                        rows={2}
                        value={invoice.paymentInfo || ''}
                        onChange={(e) => onChange({...invoice, paymentInfo: e.target.value})}
                        placeholder="Bank details, PayTo, etc."
                    />
                </div>
                
                <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Terms & Conditions</label>
                    <textarea 
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-100 outline-none resize-none transition-shadow"
                        rows={2}
                        value={invoice.terms}
                        onChange={(e) => onChange({...invoice, terms: e.target.value})}
                        placeholder="Payment terms..."
                    />
                </div>
                
                <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Notes / Memo</label>
                    <textarea 
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-100 outline-none resize-none transition-shadow"
                        rows={2}
                        value={invoice.notes}
                        onChange={(e) => onChange({...invoice, notes: e.target.value})}
                        placeholder="Thank you message..."
                    />
                </div>

                 <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Signature</label>
                    <SignaturePad 
                        initialData={invoice.signature}
                        onSave={(data) => onChange({ ...invoice, signature: data, signatureDate: new Date().toISOString().split('T')[0] })} 
                    />
                </div>
            </div>

            {/* Right Side: Clean Calculations & Payments Card */}
            <div className="flex flex-col items-end">
                <div className="w-full max-w-md bg-slate-50/80 rounded-xl border border-slate-100 p-6 shadow-sm">
                    {/* Subtotal */}
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-slate-500 text-sm font-medium">Subtotal</span>
                        <span className="text-slate-900 font-bold">${subtotal.toFixed(2)}</span>
                    </div>

                    {/* Discount */}
                    <div className="flex justify-between items-center mb-3 group">
                        <span className="text-slate-500 text-sm font-medium dashed-underline cursor-help" title="Fixed amount discount">Discount</span>
                         <div className="flex items-center">
                            <span className="text-slate-400 mr-2 text-sm">-</span>
                            <div className="relative">
                                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                                <input 
                                    type="number"
                                    value={invoice.discount}
                                    onChange={(e) => onChange({...invoice, discount: parseFloat(e.target.value) || 0})}
                                    className="w-24 text-right pl-4 pr-2 py-1 border border-slate-200 rounded bg-white outline-none text-sm text-slate-700 focus:border-blue-500 transition-colors placeholder-slate-300"
                                    placeholder="0.00"
                                />
                            </div>
                         </div>
                    </div>

                    {/* Tax */}
                    <div className="flex justify-between items-center mb-4 group">
                        <span className="text-slate-500 text-sm font-medium">Tax Rate</span>
                         <div className="flex items-center">
                            <div className="relative">
                                <input 
                                    type="number"
                                    value={invoice.taxRate}
                                    onChange={(e) => onChange({...invoice, taxRate: parseFloat(e.target.value) || 0})}
                                    className="w-20 text-right pr-6 pl-2 py-1 border border-slate-200 rounded bg-white outline-none text-sm text-slate-700 focus:border-blue-500 transition-colors placeholder-slate-300"
                                    placeholder="0"
                                />
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">%</span>
                            </div>
                         </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-slate-200 my-4 border-dashed"></div>

                    {/* Total */}
                    <div className="flex justify-between items-center mb-6">
                        <span className="text-base font-bold text-slate-800">Total</span>
                        <span className="text-lg font-bold text-slate-900">${total.toFixed(2)}</span>
                    </div>

                    {/* Payments Section - Integrated */}
                    <div className="bg-white rounded-lg border border-slate-100 overflow-hidden mb-4">
                        <div className="flex justify-between items-center px-4 py-2 bg-slate-50/50 border-b border-slate-100">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Payments Received</span>
                            {!isAddingPayment && (
                                <button 
                                    onClick={() => setIsAddingPayment(true)}
                                    className="text-[10px] text-blue-600 hover:text-blue-700 font-bold uppercase tracking-wide flex items-center"
                                >
                                    <Plus size={10} className="mr-1" /> Add
                                </button>
                            )}
                        </div>

                        {/* Existing Payments List */}
                        {invoice.payments.length > 0 ? (
                            <div className="divide-y divide-slate-50">
                                {invoice.payments.map(p => (
                                    <div key={p.id} className="group flex justify-between items-center text-sm p-3 hover:bg-slate-50 transition-colors">
                                         <div className="flex items-center gap-3">
                                            <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                                                <Check size={10} strokeWidth={3} />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-slate-700 font-medium text-xs">{p.date}</span>
                                                <span className="text-slate-400 text-[10px] uppercase">{p.method}</span>
                                            </div>
                                         </div>
                                         <div className="flex items-center gap-3">
                                            <span className="font-bold text-emerald-600">-${p.amount.toFixed(2)}</span>
                                            <button 
                                                onClick={() => removePayment(p.id)}
                                                className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                title="Remove Payment"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                         </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            !isAddingPayment && (
                                <div className="p-4 text-center text-xs text-slate-400 italic bg-slate-50/30">
                                    No payments recorded.
                                </div>
                            )
                        )}
                        
                        {/* Add Payment Input Row */}
                        {isAddingPayment && (
                             <div className="p-4 bg-slate-50/50 animate-in slide-in-from-top-2 duration-200">
                                  <div className="flex justify-between items-center mb-3">
                                      <span className="text-xs font-bold text-slate-500">New Payment</span>
                                      <button onClick={() => setIsAddingPayment(false)} className="text-slate-400 hover:text-slate-600"><X size={14}/></button>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 mb-2">
                                      <input 
                                          type="date" 
                                          value={newPayment.date}
                                          onChange={e => setNewPayment({...newPayment, date: e.target.value})}
                                          className="w-full text-xs p-2 border border-slate-200 rounded bg-white outline-none focus:border-blue-500"
                                      />
                                      <div className="relative">
                                          <select
                                              value={newPayment.method}
                                              onChange={e => setNewPayment({...newPayment, method: e.target.value})}
                                              className="w-full text-xs p-2 border border-slate-200 rounded bg-white outline-none focus:border-blue-500 appearance-none"
                                          >
                                              {Object.values(PaymentMethod).map(m => <option key={m} value={m}>{m}</option>)}
                                          </select>
                                          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                              <CreditCard size={12} />
                                          </div>
                                      </div>
                                  </div>
                                  <div className="mb-2">
                                      <div className="relative">
                                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">$</span>
                                          <input 
                                              type="number" 
                                              placeholder="0.00"
                                              value={newPayment.amount || ''}
                                              onChange={e => setNewPayment({...newPayment, amount: parseFloat(e.target.value)})}
                                              className="w-full text-sm pl-6 pr-3 py-2 border border-slate-200 rounded bg-white outline-none focus:border-blue-500 font-semibold"
                                          />
                                      </div>
                                  </div>
                                  <button onClick={confirmAddPayment} className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded shadow-sm transition-colors">
                                      Save Payment
                                  </button>
                             </div>
                        )}
                    </div>

                    {/* Balance Due */}
                    <div className="flex justify-between items-center pt-2">
                         <span className="text-base font-bold text-slate-800 uppercase tracking-tight">Balance Due</span>
                         <span className="text-2xl font-extrabold text-slate-900">${balanceDue.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceEditor;