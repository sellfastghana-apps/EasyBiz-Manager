import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Product, Employee, Role, Sale, PaymentMethod } from '../types';
import { TrashIcon, ArchiveIcon, BarcodeIcon, XMarkIcon, PencilSquareIcon, ArrowUpTrayIcon, ArrowUpIcon, ArrowDownIcon } from './Icons';
import { ShopTab } from '../App';

// TypeScript declarations for libraries loaded via CDN
declare var jspdf: any;
declare var html2canvas: any;

type TimePeriod = 'today' | 'week' | 'month' | 'year';

const FullAuditReportModal: React.FC<{ onClose: () => void; sales: Sale[] }> = ({ onClose, sales }) => {
    const [timePeriod, setTimePeriod] = useState<TimePeriod>('today');
    const [isExporting, setIsExporting] = useState(false);
    const reportContentRef = useRef<HTMLDivElement>(null);

    const filteredSales = useMemo(() => {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(todayStart);
        weekStart.setDate(todayStart.getDate() - todayStart.getDay());
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const yearStart = new Date(now.getFullYear(), 0, 1);

        let startDate: Date;
        switch (timePeriod) {
            case 'today': startDate = todayStart; break;
            case 'week': startDate = weekStart; break;
            case 'year': startDate = yearStart; break;
            case 'month': default: startDate = monthStart; break;
        }

        return sales.filter(s => new Date(s.timestamp) >= startDate);
    }, [sales, timePeriod]);

    const reportData = useMemo(() => {
        const summary = {
            totalSales: 0,
            byPaymentMethod: {
                [PaymentMethod.CASH]: 0,
                [PaymentMethod.CARD]: 0,
                [PaymentMethod.MOBILE_MONEY]: 0,
                [PaymentMethod.CREDIT]: 0,
            },
            creditSalesTotal: 0,
        };
        
        filteredSales.forEach(sale => {
            summary.totalSales += sale.total;
            summary.byPaymentMethod[sale.paymentMethod] += sale.total;
            if (sale.paymentMethod === PaymentMethod.CREDIT) {
                summary.creditSalesTotal += sale.total;
            }
        });

        let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
        let riskReason = "Sales patterns appear normal.";
        const cashSales = summary.byPaymentMethod[PaymentMethod.CASH];
        if (summary.totalSales > 0) {
            const cashRatio = cashSales / summary.totalSales;
            if (cashRatio > 0.95) {
                riskLevel = 'HIGH';
                riskReason = 'Over 95% of sales were cash. This can sometimes indicate unrecorded digital payments.';
            } else if (cashRatio > 0.8) {
                riskLevel = 'MEDIUM';
                riskReason = 'A very high percentage of sales were cash. Ensure all payment types are being recorded correctly.';
            }
        }

        return { summary, riskLevel, riskReason };
    }, [filteredSales]);

    const handleExportPDF = async () => {
        if (!reportContentRef.current) return;
        setIsExporting(true);
        try {
            const canvas = await html2canvas(reportContentRef.current, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jspdf.jsPDF({
                orientation: 'portrait',
                unit: 'pt',
                format: [canvas.width, canvas.height]
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            const today = new Date().toISOString().slice(0, 10);
            pdf.save(`EasyBiz_Audit_Report_${today}.pdf`);
        } catch (error) {
            console.error("Error exporting to PDF:", error);
            alert("Sorry, there was an error exporting the report.");
        } finally {
            setIsExporting(false);
        }
    };


    const timePeriods: { id: TimePeriod; label: string }[] = [
        { id: 'today', label: 'Today' }, { id: 'week', label: 'Week' },
        { id: 'month', label: 'Month' }, { id: 'year', label: 'Year' },
    ];
     const periodLabel = `This ${timePeriod.charAt(0).toUpperCase() + timePeriod.slice(1)}`;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-30 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 border-b pb-3">
                    <h2 className="text-2xl font-bold text-text-primary">Full Audit Report</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><XMarkIcon className="w-6 h-6" /></button>
                </div>
                <div className="flex justify-center bg-gray-100 rounded-lg p-1 mb-4">
                    {timePeriods.map(({ id, label }) => (
                        <button key={id} onClick={() => setTimePeriod(id)} className={`w-full py-2 px-1 text-sm font-semibold rounded-md transition-colors ${timePeriod === id ? 'bg-primary text-white shadow' : 'text-gray-600 hover:bg-gray-200'}`}>
                            {label}
                        </button>
                    ))}
                </div>
                <div ref={reportContentRef} className="overflow-y-auto space-y-4 p-4 bg-white">
                    <div className="bg-white p-4 rounded-lg shadow-md border">
                        <h3 className="font-bold text-lg mb-2 text-text-secondary">Financial Summary ({periodLabel})</h3>
                        <div className="space-y-2">
                            <div className="flex justify-between text-lg font-bold border-t pt-2">
                                <span>Total Sales:</span>
                                <span className="text-primary">₵{reportData.summary.totalSales.toFixed(2)}</span>
                            </div>
                            {Object.entries(reportData.summary.byPaymentMethod).map(([method, total]: [string, any]) => (
                                <div key={method} className="flex justify-between text-sm pl-2">
                                    <span>{method}:</span>
                                    <span className="text-gray-600">₵{Number(total).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                     <div className="bg-white p-4 rounded-lg shadow-md border">
                        <h3 className="font-bold text-lg mb-2 text-text-secondary">Credit Sales Analysis</h3>
                         <div className="flex justify-between items-center text-lg">
                             <span>Total Credit Sales:</span>
                             <span className="font-bold text-secondary">₵{reportData.summary.creditSalesTotal.toFixed(2)}</span>
                         </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-md border">
                        <h3 className="font-bold text-lg mb-2 text-text-secondary">Theft Risk Assessment</h3>
                        <div className={`p-3 rounded-lg flex items-start space-x-3 ${reportData.riskLevel === 'LOW' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                           <span className={`font-bold text-lg px-3 py-1 rounded-full ${reportData.riskLevel === 'LOW' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{reportData.riskLevel}</span>
                           <p className="text-sm text-gray-700 flex-1">{reportData.riskReason}</p>
                        </div>
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-3 border-t pt-4">
                    <button onClick={onClose} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors">Close</button>
                    <button onClick={handleExportPDF} disabled={isExporting} className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-800 transition-colors disabled:bg-gray-400">
                        {isExporting ? 'Exporting...' : 'Export to PDF'}
                    </button>
                </div>
            </div>
        </div>
    );
};


export const BarcodeScanner: React.FC<{ onScan: (code: string) => void; onClose: () => void; }> = ({ onScan, onClose }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const startCamera = async () => {
            try {
                if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                    streamRef.current = stream;
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                    }
                } else {
                    setError('Camera access is not supported by your browser.');
                }
            } catch (err) {
                console.error("Error accessing camera: ", err);
                setError('Could not access the camera. Please check permissions.');
            }
        };

        startCamera();

        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleSimulateScan = () => {
        // Find a random product with a product code to simulate a scan
        const mockBarcode = `EASYBIZ-${Math.floor(100000 + Math.random() * 900000)}`;
        onScan(mockBarcode);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex flex-col justify-center items-center z-30 p-4">
            <div className="relative w-full max-w-lg bg-white rounded-lg overflow-hidden shadow-xl">
                <h3 className="text-lg font-bold p-4 bg-gray-50 border-b">Scan Barcode</h3>
                <div className="relative p-2">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-auto rounded-md bg-gray-900"></video>
                    <div className="absolute inset-0 flex justify-center items-center">
                        <div className="w-3/4 h-1/3 border-4 border-dashed border-accent rounded-lg opacity-75"></div>
                    </div>
                </div>
                {error && <p className="text-red-500 text-center p-2">{error}</p>}
                <div className="p-4 bg-gray-50 border-t space-y-2">
                    <p className="text-sm text-center text-gray-600 mb-2">Point your camera at a product's barcode.</p>
                    <button 
                        onClick={handleSimulateScan}
                        className="w-full bg-accent text-primary font-bold py-3 px-4 rounded-lg hover:bg-yellow-400 transition-all"
                    >
                        Simulate Scan
                    </button>
                    <button 
                        onClick={onClose}
                        className="w-full bg-gray-200 text-gray-800 font-bold py-3 px-4 rounded-lg hover:bg-gray-300 transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

interface ShopProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  initialTab?: ShopTab;
  currentUser: Employee;
  sales: Sale[];
}

const ExpiryStatus: React.FC<{ expiryDate?: string }> = ({ expiryDate }) => {
    if (!expiryDate) return null;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const parts = expiryDate.split('-');
    const expiry = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
    expiry.setHours(0, 0, 0, 0);
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return <span className="text-xs bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full ml-2">Expired</span>;
    if (diffDays === 0) return <span className="text-xs bg-red-100 text-red-700 font-semibold px-2 py-0.5 rounded-full ml-2">Expires today</span>;
    if (diffDays <= 7) return <span className="text-xs bg-red-100 text-red-700 font-semibold px-2 py-0.5 rounded-full ml-2">Expires in {diffDays}d</span>;
    if (diffDays <= 14) return <span className="text-xs bg-yellow-100 text-yellow-700 font-semibold px-2 py-0.5 rounded-full ml-2">Expires in {diffDays}d</span>;
    return null;
};

const AdjustStockModal: React.FC<{
    product: Product;
    onClose: () => void;
    onAdjust: (productId: string, newQuantity: number, newCostPrice: number, newSellingPrice: number) => void;
}> = ({ product, onClose, onAdjust }) => {
    const [adjustmentType, setAdjustmentType] = useState<'add' | 'remove'>('add');
    const [quantity, setQuantity] = useState('');
    const [reason, setReason] = useState('');
    const [costPrice, setCostPrice] = useState(product.costPrice.toString());
    const [sellingPrice, setSellingPrice] = useState(product.sellingPrice.toString());
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        let newQuantity = product.quantity;

        // Process quantity only if a value is entered
        if (quantity.trim() !== '') {
            const adjQty = parseInt(quantity, 10);
            if (isNaN(adjQty) || adjQty <= 0) {
                setError('If adjusting quantity, it must be a positive number.');
                return;
            }
            if (adjustmentType === 'add') {
                newQuantity += adjQty;
            } else { // remove
                if (adjQty > product.quantity) {
                    setError('Cannot remove more stock than is available.');
                    return;
                }
                newQuantity -= adjQty;
            }
        }
        
        const newCostPrice = parseFloat(costPrice);
        const newSellingPrice = parseFloat(sellingPrice);
        
        if (isNaN(newCostPrice) || newCostPrice < 0) {
            setError('Please enter a valid, non-negative Cost Price.');
            return;
        }
        if (isNaN(newSellingPrice) || newSellingPrice < 0) {
            setError('Please enter a valid, non-negative Selling Price.');
            return;
        }

        onAdjust(product.id, newQuantity, newCostPrice, newSellingPrice);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-20 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md max-h-full overflow-y-auto">
                <h2 className="text-2xl font-bold mb-2 text-text-primary">Adjust Stock & Price</h2>
                <p className="mb-4 text-sm">Item: <span className="font-semibold">{product.name}</span> (Current Stock: {product.quantity})</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="border-t pt-4">
                        <h3 className="text-lg font-semibold mb-2">Stock Adjustment</h3>
                        <div className="grid grid-cols-2 gap-2">
                            <button type="button" onClick={() => setAdjustmentType('add')} className={`p-2 rounded-lg text-sm transition-colors ${adjustmentType === 'add' ? 'bg-primary text-white' : 'bg-gray-200'}`}>Add Stock</button>
                            <button type="button" onClick={() => setAdjustmentType('remove')} className={`p-2 rounded-lg text-sm transition-colors ${adjustmentType === 'remove' ? 'bg-secondary text-white' : 'bg-gray-200'}`}>Remove Stock</button>
                        </div>
                        <div>
                            <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mt-2">Quantity to {adjustmentType} (Optional)</label>
                            <input type="number" name="quantity" id="quantity" value={quantity} onChange={e => setQuantity(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                        </div>
                    </div>
                    
                    <div className="border-t pt-4">
                        <h3 className="text-lg font-semibold mb-2">Price Update</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="costPrice" className="block text-sm font-medium text-gray-700">New Cost Price (₵)</label>
                                <input type="number" step="0.01" name="costPrice" id="costPrice" value={costPrice} onChange={e => setCostPrice(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                            </div>
                            <div>
                                <label htmlFor="sellingPrice" className="block text-sm font-medium text-gray-700">New Selling Price (₵)</label>
                                <input type="number" step="0.01" name="sellingPrice" id="sellingPrice" value={sellingPrice} onChange={e => setSellingPrice(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                            </div>
                        </div>
                    </div>
                     <div>
                        <label htmlFor="reason" className="block text-sm font-medium text-gray-700">Reason for Change(s)</label>
                        <input type="text" name="reason" id="reason" value={reason} onChange={e => setReason(e.target.value)} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                    </div>
                    {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-md">{error}</p>}
                    <div className="flex justify-end space-x-3 pt-4 border-t mt-6">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button type="submit" className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-800 transition-colors">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const BulkUploadModal: React.FC<{
    onClose: () => void;
    onUpload: (newProducts: Product[]) => void;
}> = ({ onClose, onUpload }) => {
    const [file, setFile] = useState<File | null>(null);
    const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            setFile(event.target.files[0]);
            setFeedback(null);
        }
    };

    const handleDownloadSample = () => {
        const headers = "name,quantity,lowStockAlert,costPrice,sellingPrice,productCode,expiryDate";
        const exampleRow = "Geisha Soap,100,20,1.5,2.5,GS123,2025-12-31";
        const content = `${headers}\n${exampleRow}`;
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "sample_products.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleUpload = () => {
        if (!file) {
            setFeedback({ message: 'Please select a file to upload.', type: 'error' });
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            if (!text) {
                setFeedback({ message: 'Could not read the file.', type: 'error' });
                return;
            }
            try {
                const rows = text.split(/\r?\n/).filter(row => row.trim() !== '');
                const header = rows.shift()?.toLowerCase().split(',').map(h => h.trim());
                const expectedHeaders = ["name", "quantity", "lowstockalert", "costprice", "sellingprice", "productcode", "expirydate"];
                
                if (!header || JSON.stringify(header.map(h => h.replace(/\s/g, ''))) !== JSON.stringify(expectedHeaders)) {
                   setFeedback({ message: 'CSV headers do not match the expected format. Please download and use the sample.', type: 'error' });
                   return;
                }

                const newProducts: Product[] = [];
                let skippedCount = 0;
                rows.forEach((row, index) => {
                    const values = row.split(',');
                    if (values.length !== header.length) {
                        skippedCount++;
                        return;
                    }

                    const name = values[0]?.trim();
                    const quantity = parseInt(values[1], 10);
                    const lowStockAlert = parseInt(values[2], 10);
                    const costPrice = parseFloat(values[3]);
                    const sellingPrice = parseFloat(values[4]);

                    if (name && !isNaN(quantity) && !isNaN(sellingPrice)) {
                         newProducts.push({
                            id: `p${Date.now()}-${index}`,
                            name,
                            quantity,
                            lowStockAlert: isNaN(lowStockAlert) ? 0 : lowStockAlert,
                            costPrice: isNaN(costPrice) ? 0 : costPrice,
                            sellingPrice,
                            productCode: values[5]?.trim() || undefined,
                            expiryDate: values[6]?.trim() || undefined,
                        });
                    } else {
                        skippedCount++;
                    }
                });

                if (newProducts.length > 0) {
                    onUpload(newProducts);
                }

                let feedbackMessage = `Successfully added ${newProducts.length} products.`;
                if (skippedCount > 0) {
                    feedbackMessage += ` Skipped ${skippedCount} rows due to formatting errors.`;
                }
                setFeedback({ message: feedbackMessage, type: 'success' });

            } catch (err) {
                setFeedback({ message: 'An error occurred while parsing the file.', type: 'error' });
            }
        };
        reader.readAsText(file);
    };


    return (
         <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-20 p-4">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                <h2 className="text-2xl font-bold mb-4 text-text-primary">Bulk Upload Products via CSV</h2>
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                        Upload a CSV file with product data. The headers must match the sample format exactly.
                    </p>
                    <button onClick={handleDownloadSample} className="text-sm text-primary font-semibold hover:underline">
                        Download sample CSV template
                    </button>
                    <div>
                        <input
                            type="file"
                            accept=".csv"
                            onChange={handleFileChange}
                            ref={fileInputRef}
                            className="hidden"
                        />
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full text-left p-3 border border-dashed border-gray-400 rounded-lg text-gray-600"
                        >
                            {file ? `Selected: ${file.name}` : 'Click to choose a file...'}
                        </button>
                    </div>
                    {feedback && (
                        <div className={`p-3 rounded-md text-sm ${feedback.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {feedback.message}
                        </div>
                    )}
                </div>
                <div className="flex justify-end space-x-3 pt-4 border-t mt-6">
                    <button type="button" onClick={onClose} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors">Close</button>
                    <button onClick={handleUpload} className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-800 transition-colors">
                        Upload
                    </button>
                </div>
            </div>
        </div>
    );
};

const InventoryView: React.FC<{ products: Product[], setProducts: React.Dispatch<React.SetStateAction<Product[]>>, currentUser: Employee }> = ({ products, setProducts, currentUser }) => {
    type SortKey = 'name' | 'quantity' | 'expiryDate';
    type SortDirection = 'asc' | 'desc';
    
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
    const [isBulkUploadModalOpen, setIsBulkUploadModalOpen] = useState(false);
    const [productToAdjust, setProductToAdjust] = useState<Product | null>(null);
    const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'name', direction: 'asc' });
    
    const initialFormState = { name: '', quantity: '', lowStockAlert: '', costPrice: '', sellingPrice: '', imageUrl: '', expiryDate: '', productCode: '' };
    const [newProduct, setNewProduct] = useState(initialFormState);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    
    const canManageInventory = currentUser.role === Role.DIRECTOR || currentUser.role === Role.MANAGER;

    const sortedProducts = useMemo(() => {
        const sortableProducts = [...products];
        sortableProducts.sort((a, b) => {
            let aValue: string | number | null;
            let bValue: string | number | null;

            if (sortConfig.key === 'expiryDate') {
                aValue = a.expiryDate ? new Date(a.expiryDate).getTime() : null;
                bValue = b.expiryDate ? new Date(b.expiryDate).getTime() : null;
                if (aValue === null) return 1; // Push nulls to the end
                if (bValue === null) return -1;
            } else {
                aValue = a[sortConfig.key] as (string | number);
                bValue = b[sortConfig.key] as (string | number);
            }
            
            if (aValue < bValue) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
        return sortableProducts;
    }, [products, sortConfig]);

    const handleSort = (key: SortKey) => {
        let direction: SortDirection = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const handleOpenModal = () => setIsAddModalOpen(true);
    const handleCloseModal = () => { setIsAddModalOpen(false); setNewProduct(initialFormState); setImagePreview(null); setErrors({}); };
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => { const { name, value } = e.target; setNewProduct(prev => ({ ...prev, [name]: value })); };
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => { const result = reader.result as string; setNewProduct(prev => ({ ...prev, imageUrl: result })); setImagePreview(result); };
            reader.readAsDataURL(file);
        }
    };
    const validateForm = (): boolean => {
        const newErrors: { [key: string]: string } = {};
        const { name, quantity: quantityVal, lowStockAlert: lowStockVal } = newProduct;
        if (!name.trim()) newErrors.name = 'Product name is required.';
        const quantityNum = Number(quantityVal);
        if (!quantityVal || isNaN(quantityNum) || quantityNum <= 0 || !Number.isInteger(quantityNum)) newErrors.quantity = 'Quantity must be a positive whole number.';
        if (lowStockVal) {
            const lowStockNum = Number(lowStockVal);
            if (isNaN(lowStockNum) || lowStockNum < 0 || !Number.isInteger(lowStockNum)) newErrors.lowStockAlert = 'Alert must be a positive whole number.';
            else if (!isNaN(quantityNum) && quantityNum > 0 && lowStockNum > quantityNum) newErrors.lowStockAlert = 'Alert cannot be greater than quantity.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleAddProduct = (e: React.FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            const productToAdd: Product = { id: `p${Date.now()}`, name: newProduct.name, quantity: parseInt(newProduct.quantity, 10), lowStockAlert: parseInt(newProduct.lowStockAlert, 10) || 0, costPrice: parseFloat(newProduct.costPrice) || 0, sellingPrice: parseFloat(newProduct.sellingPrice) || 0, imageUrl: newProduct.imageUrl || undefined, expiryDate: newProduct.expiryDate || undefined, productCode: newProduct.productCode || undefined };
            setProducts(prev => [productToAdd, ...prev]);
            handleCloseModal();
        }
    };
    const handleScanSuccess = (code: string) => { setNewProduct(prev => ({ ...prev, productCode: code })); setIsScannerOpen(false); };

    const handleAdjustStock = (productId: string, newQuantity: number, newCostPrice: number, newSellingPrice: number) => {
        setProducts(prev => prev.map(p => 
            p.id === productId 
                ? { ...p, quantity: newQuantity, costPrice: newCostPrice, sellingPrice: newSellingPrice } 
                : p
        ));
    };
    
    const handleBulkUpload = (newProducts: Product[]) => {
        setProducts(prev => [...prev, ...newProducts]);
    };
    
    const SortButton: React.FC<{ sortKey: SortKey, label: string }> = ({ sortKey, label }) => (
        <button
            onClick={() => handleSort(sortKey)}
            className={`flex items-center space-x-1 font-semibold text-sm p-2 rounded-md transition-colors ${sortConfig.key === sortKey ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
            <span>{label}</span>
            {sortConfig.key === sortKey && (
                sortConfig.direction === 'asc' ? <ArrowUpIcon className="w-4 h-4" /> : <ArrowDownIcon className="w-4 h-4" />
            )}
        </button>
    );

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button onClick={handleOpenModal} className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-green-800 transition-all flex items-center justify-center space-x-2">
                    <span>Add New Product</span>
                </button>
                <button onClick={() => setIsBulkUploadModalOpen(true)} className="w-full bg-green-700 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-800 transition-all flex items-center justify-center space-x-2">
                    <ArrowUpTrayIcon className="w-5 h-5"/>
                    <span>Upload CSV</span>
                </button>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="font-bold text-lg mb-2">All Products ({products.length})</h3>
                <div className="flex justify-end space-x-2 mb-3 border-b pb-3">
                    <SortButton sortKey="name" label="Name" />
                    <SortButton sortKey="quantity" label="Quantity" />
                    <SortButton sortKey="expiryDate" label="Expiry Date" />
                </div>
                <ul className="space-y-3 max-h-96 overflow-y-auto">
                    {sortedProducts.map(p => (
                        <li key={p.id} className="border-b pb-3 pt-1 flex justify-between items-center">
                            <div className="flex items-center space-x-3">
                                {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-12 h-12 rounded-md object-cover shadow-sm" /> : <div className="w-12 h-12 bg-gray-100 rounded-md flex items-center justify-center text-gray-300"><ArchiveIcon className="w-6 h-6"/></div>}
                                <div>
                                    <p className="font-semibold flex items-center"><span>{p.name}</span><ExpiryStatus expiryDate={p.expiryDate} /></p>
                                    <p className="text-sm text-gray-500">Stock: <span className={p.quantity <= p.lowStockAlert ? 'text-red-500 font-bold' : ''}>{p.quantity}</span> | Price: ₵{p.sellingPrice.toFixed(2)} | Cost: ₵{p.costPrice.toFixed(2)}</p>
                                    {p.productCode && <p className="text-xs text-gray-400 mt-1">Code: {p.productCode}</p>}
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                {canManageInventory && (
                                    <button onClick={() => { setProductToAdjust(p); setIsAdjustModalOpen(true); }} className="text-gray-400 hover:text-primary p-1"><PencilSquareIcon className="w-5 h-5"/></button>
                                )}
                                <button className="text-gray-400 hover:text-red-600 p-1"><TrashIcon className="w-5 h-5"/></button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-20 p-4">
                    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md max-h-full overflow-y-auto">
                        <h2 className="text-2xl font-bold mb-4 text-text-primary">Add New Product</h2>
                        <form onSubmit={handleAddProduct} className="space-y-4" noValidate>
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700">Product Name</label>
                                <input type="text" name="name" id="name" value={newProduct.name} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"/>
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Quantity</label>
                                    <input type="number" name="quantity" id="quantity" value={newProduct.quantity} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                                    {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
                                </div>
                                <div>
                                    <label htmlFor="lowStockAlert" className="block text-sm font-medium text-gray-700">Low Stock Alert</label>
                                    <input type="number" name="lowStockAlert" id="lowStockAlert" value={newProduct.lowStockAlert} onChange={handleInputChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                                    {errors.lowStockAlert && <p className="text-red-500 text-xs mt-1">{errors.lowStockAlert}</p>}
                                </div>
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="costPrice" className="block text-sm font-medium text-gray-700">Cost Price (₵)</label>
                                    <input type="number" step="0.01" name="costPrice" id="costPrice" value={newProduct.costPrice} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                                </div>
                                <div>
                                    <label htmlFor="sellingPrice" className="block text-sm font-medium text-gray-700">Selling Price (₵)</label>
                                    <input type="number" step="0.01" name="sellingPrice" id="sellingPrice" value={newProduct.sellingPrice} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="productCode" className="block text-sm font-medium text-gray-700">Product Code (Optional)</label>
                                <div className="mt-1 flex rounded-md shadow-sm">
                                    <input type="text" name="productCode" id="productCode" value={newProduct.productCode} onChange={handleInputChange} className="flex-1 block w-full p-2 border border-gray-300 rounded-none rounded-l-md focus:ring-primary focus:border-primary"/>
                                    <button type="button" onClick={() => setIsScannerOpen(true)} className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"><span className="sr-only">Scan barcode</span><BarcodeIcon className="h-5 w-5" /></button>
                                </div>
                            </div>
                            <div>
                                <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700">Expiry Date (Optional)</label>
                                <input type="date" name="expiryDate" id="expiryDate" value={newProduct.expiryDate} onChange={handleInputChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Product Image</label>
                                <div className="mt-2 flex items-center space-x-4">
                                    {imagePreview ? <img src={imagePreview} alt="Product Preview" className="w-16 h-16 rounded-md object-cover shadow-sm"/> : <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center text-gray-400"><svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>}
                                    <label htmlFor="imageUrl" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary">
                                        <span>Upload an image</span>
                                        <input id="imageUrl" name="imageUrl" type="file" accept="image/*" onChange={handleImageChange} className="sr-only"/>
                                    </label>
                                </div>
                            </div>
                            <div className="flex justify-end space-x-3 pt-4 border-t mt-6">
                                <button type="button" onClick={handleCloseModal} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                                <button type="submit" className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-800 transition-colors">Save Product</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
             {isScannerOpen && <BarcodeScanner onScan={handleScanSuccess} onClose={() => setIsScannerOpen(false)} />}
             {isAdjustModalOpen && productToAdjust && <AdjustStockModal product={productToAdjust} onClose={() => setIsAdjustModalOpen(false)} onAdjust={handleAdjustStock} />}
             {isBulkUploadModalOpen && <BulkUploadModal onClose={() => setIsBulkUploadModalOpen(false)} onUpload={handleBulkUpload} />}
        </div>
    );
}

const TeamView: React.FC<{ employees: Employee[], setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>, currentUser: Employee }> = ({ employees, setEmployees, currentUser }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const initialFormState = { name: '', role: Role.SALES_ASSOCIATE, username: '', password: '', contact: '' };
    const [newEmployee, setNewEmployee] = useState(initialFormState);
    const handleOpenModal = () => setIsModalOpen(true);
    const handleCloseModal = () => { setIsModalOpen(false); setNewEmployee(initialFormState); };
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { const { name, value } = e.target; setNewEmployee(prev => ({ ...prev, [name]: value })); };
    const handleAddEmployee = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newEmployee.name.trim() || !newEmployee.username.trim() || !newEmployee.password.trim() || !newEmployee.contact.trim()) return;
        const employeeToAdd: Employee = { id: `emp${Date.now()}`, name: newEmployee.name.trim(), role: newEmployee.role, username: newEmployee.username.trim().toLowerCase(), password: newEmployee.password, contact: newEmployee.contact.trim() };
        setEmployees(prev => [...prev, employeeToAdd]);
        handleCloseModal();
    };
    const canManageTeam = currentUser.role === Role.DIRECTOR || currentUser.role === Role.MANAGER;

    return (
        <div className="space-y-4">
            {canManageTeam && (<button onClick={handleOpenModal} className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-green-800 transition-all">Add New Employee</button>)}
            <div className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="font-bold text-lg mb-2">Team Members ({employees.length})</h3>
                <ul className="space-y-3">
                    {employees.map(e => (<li key={e.id} className="border-b pb-2 flex justify-between items-center"><div><p className="font-semibold">{e.name}</p><p className="text-sm text-gray-500">{e.role}</p></div>{canManageTeam && <button className="text-gray-400 hover:text-red-600"><TrashIcon className="w-5 h-5"/></button>}</li>))}
                </ul>
            </div>
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-20 p-4">
                    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                        <h2 className="text-2xl font-bold mb-4 text-text-primary">Add New Employee</h2>
                        <form onSubmit={handleAddEmployee} className="space-y-4">
                            <div><label htmlFor="name" className="block text-sm font-medium text-gray-700">Employee Name</label><input type="text" name="name" id="name" value={newEmployee.name} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/></div>
                            <div><label htmlFor="role" className="block text-sm font-medium text-gray-700">Role</label><select name="role" id="role" value={newEmployee.role} onChange={handleInputChange} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm">{Object.values(Role).map(role => <option key={role} value={role}>{role}</option>)}</select></div>
                             <div><label htmlFor="contact" className="block text-sm font-medium text-gray-700">Contact (Phone/Email)</label><input type="text" name="contact" id="contact" value={newEmployee.contact} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/></div>
                             <div><label htmlFor="username" className="block text-sm font-medium text-gray-700">Username</label><input type="text" name="username" id="username" value={newEmployee.username} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/></div>
                             <div><label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label><input type="password" name="password" id="password" value={newEmployee.password} onChange={handleInputChange} required className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"/></div>
                            <div className="flex justify-end space-x-3 pt-4 border-t mt-6"><button type="button" onClick={handleCloseModal} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button><button type="submit" className="bg-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-green-800 transition-colors">Save Employee</button></div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

const AuditView: React.FC<{ products: Product[]; sales: Sale[] }> = ({ products, sales }) => {
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [actualCount, setActualCount] = useState('');
    const [checkResult, setCheckResult] = useState<{ message: string; type: 'success' | 'error' | 'warning' } | null>(null);

    const randomProduct = useMemo(() => {
      setActualCount('');
      setCheckResult(null);
      return products.length > 0 ? products[Math.floor(Math.random() * products.length)] : null;
    }, [products]);

    const handleVerifyStock = () => {
        if (!randomProduct || actualCount === '') return;
        const expected = randomProduct.quantity;
        const actual = parseInt(actualCount, 10);
        if (isNaN(actual)) {
            setCheckResult({ message: 'Please enter a valid number.', type: 'error' });
            return;
        }
        if (actual === expected) {
            setCheckResult({ message: `Stock count matches system record (${expected}).`, type: 'success' });
        } else if (actual > expected) {
            setCheckResult({ message: `Stock count is over by ${actual - expected}. Please verify recent deliveries.`, type: 'warning' });
        } else {
            setCheckResult({ message: `Stock count is under by ${expected - actual}. Please check for unrecorded sales or theft.`, type: 'error' });
        }
    };

    return (
        <div className="space-y-4">
            <button onClick={() => setIsReportModalOpen(true)} className="w-full bg-primary text-white font-bold py-3 px-4 rounded-lg hover:bg-green-800 transition-all">
                Generate Full Audit Report
            </button>
            <div className="bg-white p-4 rounded-lg shadow-md">
                <h3 className="font-bold text-lg mb-2">Quick Audit</h3>
                <p className="text-sm text-gray-600 mb-4">Perform random checks to ensure stock accuracy and reduce theft.</p>
                {randomProduct ? (
                    <div className="border-t pt-4">
                        <h4 className="font-semibold">Random Shelf Check</h4>
                        <div className="mt-2 p-3 bg-yellow-50 border border-yellow-300 rounded-lg">
                            <p>Item: <span className="font-bold">{randomProduct.name}</span></p>
                            <p>Expected Stock in System: <span className="font-bold">{randomProduct.quantity}</span></p>
                            <div className="mt-3">
                                <label htmlFor="actual-stock" className="block text-sm font-medium text-gray-700">Actual On-Shelf Count:</label>
                                <div className="mt-1 flex space-x-2">
                                    <input type="number" id="actual-stock" value={actualCount} onChange={e => { setActualCount(e.target.value); setCheckResult(null); }} className="block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"/>
                                    <button onClick={handleVerifyStock} className="px-4 py-2 bg-primary text-white rounded-md hover:bg-green-800 text-sm font-semibold">Verify</button>
                                </div>
                            </div>
                            {checkResult && (
                                <div className={`mt-3 p-2 text-sm rounded-md ${
                                    checkResult.type === 'success' ? 'bg-green-100 text-green-800' :
                                    checkResult.type === 'warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                                }`}>
                                    {checkResult.message}
                                </div>
                            )}
                        </div>
                    </div>
                ) : <p className="text-center text-gray-500 py-4">Add products to inventory to start an audit.</p>}
            </div>
            {isReportModalOpen && <FullAuditReportModal onClose={() => setIsReportModalOpen(false)} sales={sales} />}
        </div>
    );
};

const Shop: React.FC<ShopProps> = ({ products, setProducts, employees, setEmployees, initialTab = 'INVENTORY', currentUser, sales }) => {
  const [activeTab, setActiveTab] = useState<ShopTab>(initialTab);
  useEffect(() => {
    const managementRoles: Role[] = [Role.DIRECTOR, Role.MANAGER];
    if (!managementRoles.includes(currentUser.role) && (initialTab === 'TEAM' || initialTab === 'AUDIT')) setActiveTab('INVENTORY');
    else setActiveTab(initialTab);
  }, [initialTab, currentUser.role]);

  const TabButton: React.FC<{ tab: ShopTab; label: string }> = ({ tab, label }) => (
    <button onClick={() => setActiveTab(tab)} className={`py-2 px-4 w-full text-center font-semibold transition-colors ${activeTab === tab ? 'border-b-4 border-accent text-primary' : 'text-gray-500 hover:bg-gray-100'}`}>
      {label}
    </button>
  );

  const canViewManagementTabs = currentUser.role === Role.DIRECTOR || currentUser.role === Role.MANAGER;

  return (
    <div className="space-y-4">
      <div className="flex bg-white rounded-lg shadow-md overflow-hidden">
        <TabButton tab="INVENTORY" label="Inventory" />
        {canViewManagementTabs && (<>
            <TabButton tab="TEAM" label="Team" />
            <TabButton tab="AUDIT" label="Audit" />
        </>)}
      </div>
      <div>
        {activeTab === 'INVENTORY' && <InventoryView products={products} setProducts={setProducts} currentUser={currentUser} />}
        {activeTab === 'TEAM' && canViewManagementTabs && <TeamView employees={employees} setEmployees={setEmployees} currentUser={currentUser}/>}
        {activeTab === 'AUDIT' && canViewManagementTabs && <AuditView products={products} sales={sales} />}
      </div>
    </div>
  );
};

export default Shop;