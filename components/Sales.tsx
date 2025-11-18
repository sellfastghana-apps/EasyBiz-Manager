
import React, { useState, useMemo } from 'react';
import { Product, CartItem, Sale, PaymentMethod } from '../types';
import { PlusIcon, MinusIcon, TrashIcon, BarcodeIcon } from './Icons';
import { BarcodeScanner } from './Shop';

interface SalesProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  addSale: (sale: Sale) => void;
}

const Sales: React.FC<SalesProps> = ({ products, setProducts, addSale }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [discount, setDiscount] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerLocation, setCustomerLocation] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    if (!searchTerm) return [];
    return products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) && p.quantity > 0).slice(0, 5);
  }, [searchTerm, products]);
  
  const addToCart = (product: Product) => {
    const existingItem = cart.find(item => item.productId === product.id);
    if (existingItem) {
      if (product.quantity > existingItem.quantity) {
          updateCartQuantity(product.id, existingItem.quantity + 1);
      }
    } else {
      setCart([...cart, { productId: product.id, name: product.name, quantity: 1, sellingPrice: product.sellingPrice }]);
    }
    setSearchTerm('');
  };

  const updateCartQuantity = (productId: string, newQuantity: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if (newQuantity <= 0) {
      setCart(cart.filter(item => item.productId !== productId));
    } else if(newQuantity <= product.quantity) {
      setCart(cart.map(item => item.productId === productId ? { ...item, quantity: newQuantity } : item));
    }
  };

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.sellingPrice * item.quantity, 0), [cart]);
  const total = useMemo(() => subtotal - discount, [subtotal, discount]);
  
  const handleCompleteSale = () => {
    if (cart.length === 0) return;
    
    const newSale: Sale = {
        id: `sale-${Date.now()}`,
        items: cart,
        subtotal,
        discount,
        total,
        paymentMethod,
        customerName: paymentMethod === PaymentMethod.CREDIT ? customerName : undefined,
        customerPhone: paymentMethod === PaymentMethod.CREDIT ? customerPhone : undefined,
        customerLocation: paymentMethod === PaymentMethod.CREDIT ? customerLocation : undefined,
        timestamp: new Date().toISOString(),
    };
    
    addSale(newSale);
    
    // Update stock
    const newProducts = [...products];
    cart.forEach(cartItem => {
        const productIndex = newProducts.findIndex(p => p.id === cartItem.productId);
        if (productIndex !== -1) {
            newProducts[productIndex].quantity -= cartItem.quantity;
        }
    });
    setProducts(newProducts);
    
    // Reset state
    setCart([]);
    setDiscount(0);
    setPaymentMethod(PaymentMethod.CASH);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerLocation('');
  };

  const handleScanSuccess = (code: string) => {
    const product = products.find(p => p.productCode === code);
    if (product) {
        addToCart(product);
    } else {
        alert(`Product with barcode "${code}" not found.`);
    }
    setIsScannerOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
        {/* Search Bar */}
        <div className="relative mb-4">
            <input
                type="text"
                placeholder="Scan barcode or search product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 pr-12 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-primary transition-colors"
                aria-label="Scan barcode"
            >
                <BarcodeIcon className="w-6 h-6" />
            </button>
            {filteredProducts.length > 0 && (
            <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-lg mt-1 shadow-lg">
                {filteredProducts.map(product => (
                <li key={product.id} onClick={() => addToCart(product)} className="p-3 hover:bg-gray-100 cursor-pointer">
                    {product.name} - ₵{product.sellingPrice.toFixed(2)} (Stock: {product.quantity})
                </li>
                ))}
            </ul>
            )}
        </div>

        {/* Cart */}
        <div className="bg-white rounded-lg shadow-md flex-grow p-4 mb-4 overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Shopping Cart</h2>
            {cart.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Your cart is empty. Add products to start a sale.</p>
            ) : (
                <ul className="space-y-3">
                {cart.map(item => (
                    <li key={item.productId} className="flex items-center justify-between">
                    <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-gray-500">₵{item.sellingPrice.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <button onClick={() => updateCartQuantity(item.productId, item.quantity - 1)} className="p-1 bg-gray-200 rounded-full"><MinusIcon className="w-4 h-4" /></button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateCartQuantity(item.productId, item.quantity + 1)} className="p-1 bg-gray-200 rounded-full"><PlusIcon className="w-4 h-4" /></button>
                        <button onClick={() => updateCartQuantity(item.productId, 0)} className="text-red-500 hover:text-red-700"><TrashIcon className="w-5 h-5" /></button>
                    </div>
                    </li>
                ))}
                </ul>
            )}
        </div>

        {/* Checkout Section */}
        <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
            <div className="flex justify-between">
                <span className="font-medium">Subtotal</span>
                <span className="font-bold">₵{subtotal.toFixed(2)}</span>
            </div>
             <div className="flex items-center justify-between">
                <label htmlFor="discount" className="font-medium">Discount</label>
                <input
                    type="number"
                    id="discount"
                    value={discount}
                    onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-24 p-1 text-right border rounded-md"
                    />
            </div>
            <div className="flex justify-between text-2xl font-bold text-primary">
                <span>Total</span>
                <span>₵{total.toFixed(2)}</span>
            </div>
            <div className="space-y-2">
                <h3 className="font-medium">Payment Method</h3>
                <div className="grid grid-cols-2 gap-2">
                    {Object.values(PaymentMethod).map(method => (
                        <button key={method} onClick={() => setPaymentMethod(method)}
                        className={`p-2 rounded-lg text-sm transition-colors ${paymentMethod === method ? 'bg-primary text-white' : 'bg-gray-200'}`}>
                            {method}
                        </button>
                    ))}
                </div>
            </div>
            {paymentMethod === PaymentMethod.CREDIT && (
                <div className="space-y-3 pt-2 border-t">
                    <input
                        type="text"
                        placeholder="Customer Name (Required)"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full p-2 border rounded-md"
                    />
                     <input
                        type="tel"
                        placeholder="Customer Phone (Required)"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full p-2 border rounded-md"
                    />
                     <input
                        type="text"
                        placeholder="Customer Location (Optional)"
                        value={customerLocation}
                        onChange={(e) => setCustomerLocation(e.target.value)}
                        className="w-full p-2 border rounded-md"
                    />
                </div>
            )}
            <button
                onClick={handleCompleteSale}
                disabled={cart.length === 0 || (paymentMethod === PaymentMethod.CREDIT && (!customerName || !customerPhone))}
                className="w-full bg-accent text-primary font-bold py-4 px-4 rounded-lg hover:bg-yellow-400 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                Complete Sale
            </button>
        </div>
        {isScannerOpen && <BarcodeScanner onScan={handleScanSuccess} onClose={() => setIsScannerOpen(false)} />}
    </div>
  );
};

export default Sales;