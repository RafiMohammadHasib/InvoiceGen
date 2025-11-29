import React, { useState, useEffect } from 'react';
import { Invoice, EMPTY_INVOICE } from './types';
import Dashboard from './components/Dashboard';
import InvoiceEditor from './components/InvoiceEditor';
import InvoicePreview from './components/InvoicePreview';
import { LayoutDashboard } from 'lucide-react';

// Use a simple mock local storage for demo purposes
const STORAGE_KEY = 'gemini-invoicer-data';

declare var html2pdf: any;

const App: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [currentInvoice, setCurrentInvoice] = useState<Invoice | null>(null);
  const [view, setView] = useState<'dashboard' | 'editor' | 'print'>('dashboard');

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setInvoices(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load invoices", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
  }, [invoices]);

  const handleCreateInvoice = () => {
    const newInvoice = { 
        ...EMPTY_INVOICE, 
        id: Date.now().toString(),
        number: `INV-${String(invoices.length + 1).padStart(3, '0')}`
    };
    setCurrentInvoice(newInvoice);
    setView('editor');
  };

  const handleSelectInvoice = (id: string) => {
    const inv = invoices.find(i => i.id === id);
    if (inv) {
        setCurrentInvoice(inv);
        setView('editor');
    }
  };

  const handleDeleteInvoice = (id: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
        setInvoices(invoices.filter(i => i.id !== id));
        if (currentInvoice?.id === id) {
            setCurrentInvoice(null);
            setView('dashboard');
        }
    }
  };

  const handleSaveInvoice = (silent: boolean = false) => {
    if (!currentInvoice) return;
    
    // Check if it already exists
    const exists = invoices.find(i => i.id === currentInvoice.id);
    if (exists) {
        setInvoices(invoices.map(i => i.id === currentInvoice.id ? currentInvoice : i));
    } else {
        setInvoices([...invoices, currentInvoice]);
    }
    // Don't switch view, just save
    if (!silent) {
        alert('Invoice saved successfully!');
    }
  };

  const handleEditorChange = (updated: Invoice) => {
    setCurrentInvoice(updated);
  };

  const handlePrint = () => {
      // For print, we essentially want to show the preview component in a clean state and call window.print
      // The CSS @media print will handle hiding the UI
      setView('print');
      setTimeout(() => {
          window.print();
          // Optional: automatically go back, but staying on print view is fine too
      }, 500);
  };

  const handleDownloadPdf = () => {
      if (!currentInvoice) return;
      
      const element = document.getElementById('pdf-target');
      if (!element) return;

      const opt = {
          margin: 0,
          filename: `invoice-${currentInvoice.number}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      // Ensure html2pdf is available
      if (typeof html2pdf !== 'undefined') {
          html2pdf().from(element).set(opt).save();
      } else {
          alert('PDF generation library not loaded. Please try printing to PDF instead.');
      }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-slate-800">
      
      {/* Sidebar/Navigation (Hidden when printing) */}
      <nav className="fixed left-0 top-0 bottom-0 w-20 bg-slate-900 flex flex-col items-center py-8 z-50 no-print shadow-xl">
        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mb-8 shadow-lg shadow-blue-500/20">
             <span className="font-bold text-white text-xl">G</span>
        </div>
        
        <button 
            onClick={() => { setView('dashboard'); setCurrentInvoice(null); }}
            className={`p-3 rounded-xl mb-4 transition-all ${view === 'dashboard' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'}`}
            title="Dashboard"
        >
            <LayoutDashboard size={24} />
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="pl-20 min-h-screen transition-all no-print">
        <div className="max-w-7xl mx-auto p-8 lg:p-12">
            
            {view === 'dashboard' && (
                <div className="animate-fade-in">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
                        <p className="text-slate-500 mt-2">Manage your business finances and invoices.</p>
                    </div>
                    <Dashboard 
                        invoices={invoices} 
                        onCreate={handleCreateInvoice} 
                        onSelect={handleSelectInvoice}
                        onDelete={handleDeleteInvoice}
                    />
                </div>
            )}

            {view === 'editor' && currentInvoice && (
                <div className="flex flex-col lg:flex-row gap-8 animate-fade-in">
                    {/* Left: Editor */}
                    <div className="flex-1 min-w-0">
                         <div className="mb-6">
                            <h1 className="text-2xl font-bold text-slate-900">Edit Invoice <span className="text-slate-400">#{currentInvoice.number}</span></h1>
                         </div>
                        <InvoiceEditor 
                            invoice={currentInvoice}
                            onChange={handleEditorChange}
                            onSave={() => handleSaveInvoice(false)}
                            onAutoSave={() => handleSaveInvoice(true)}
                            onBack={() => setView('dashboard')}
                            onPrint={handlePrint}
                            onDownloadPdf={handleDownloadPdf}
                        />
                    </div>
                    
                    {/* Right: Live Preview (Desktop only usually, but stacked on mobile) */}
                    <div className="hidden xl:block w-[500px] shrink-0">
                         <div className="mb-6 flex justify-between items-center">
                            <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider">Live Preview</h2>
                         </div>
                        <div className="border border-gray-200 shadow-xl rounded-lg overflow-hidden bg-white transform scale-[0.6] origin-top-left w-[166%] h-[166%]"> 
                            {/* Scale down the preview to fit in sidebar */}
                             <InvoicePreview invoice={currentInvoice} />
                        </div>
                    </div>
                </div>
            )}
        </div>
      </main>

      {/* Print View Layer */}
      {view === 'print' && currentInvoice && (
        <div className="fixed inset-0 z-[100] bg-white overflow-auto print:static">
            <div className="max-w-4xl mx-auto my-8 print:my-0 shadow-2xl print:shadow-none">
                 {/* Back button for the print view state */}
                 <div className="p-4 bg-slate-900 text-white flex justify-between items-center no-print sticky top-0 z-50 rounded-t-lg">
                    <span>Print Preview Mode</span>
                    <button onClick={() => setView('editor')} className="px-3 py-1 bg-white/20 rounded hover:bg-white/30 text-sm">Close / Back to Edit</button>
                 </div>
                 <InvoicePreview invoice={currentInvoice} />
            </div>
        </div>
      )}

      {/* Off-screen invoice for PDF generation */}
      {currentInvoice && (
        <div className="absolute top-0 left-[-9999px]" style={{ width: '210mm' }}>
            <div id="pdf-target">
                 <InvoicePreview invoice={currentInvoice} />
            </div>
        </div>
      )}
      
    </div>
  );
};

export default App;