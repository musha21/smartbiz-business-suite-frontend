import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
    Search, 
    ShoppingCart, 
    Plus, 
    Minus, 
    Trash2, 
    User, 
    CreditCard, 
    DollarSign, 
    ChevronRight, 
    X,
    Scan,
    Package,
    Zap,
    History,
    Printer,
    CheckCircle2,
    ArrowLeft,
    UserPlus
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { CircularProgress } from '@mui/material';

import { productService, categoryService, customerService, invoiceService, batchService } from '../../api';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { formatLKR } from '../../utils/formatters';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';

const POSPage = () => {
    const { isDarkMode } = useTheme();
    const { profile } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const searchInputRef = useRef(null);

    // State
    const [cart, setCart] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [invoiceDiscount, setInvoiceDiscount] = useState(0);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [cashAmount, setCashAmount] = useState('');
    const [lastTransaction, setLastTransaction] = useState(null);
    const [invoicePaidStatus, setInvoicePaidStatus] = useState('UNPAID');
    const [isQuickAddMode, setIsQuickAddMode] = useState(false);
    const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
    
    const barcodeBuffer = useRef('');
    const lastKeyTime = useRef(0);

    // Queries
    const { data: products, isLoading: isLoadingProducts } = useQuery({
        queryKey: ['products', 'active'],
        queryFn: productService.getProducts
    });

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: categoryService.getCategories
    });

    const { data: customers } = useQuery({
        queryKey: ['customers'],
        queryFn: () => customerService.getCustomers()
    });

    // Calculations
    const subtotal = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0), [cart]);
    const total = subtotal;

    // Handlers
    const addToCart = (product) => {
        const cartItem = cart.find(item => item.id === product.id);
        const currentQty = cartItem?.quantity || 0;

        if (currentQty >= product.availableStock) {
            toast.error(`Only ${product.availableStock} units available`);
            return;
        }

        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { 
                ...product, 
                quantity: 1,
                discountPercentage: 0,
                discountAmount: 0
            }];
        });
    };

    const removeFromCart = (productId) => {
        setCart(prev => prev.filter(item => item.id !== productId));
    };

    const updateDiscount = (productId, type, value) => {
        setCart(prev => prev.map(item => {
            if (item.id === productId) {
                return {
                    ...item,
                    [type === 'PERCENTAGE' ? 'discountPercentage' : 'discountAmount']: Number(value) || 0
                };
            }
            return item;
        }));
    };

    const updateQuantity = (productId, delta) => {
        const product = products?.find(p => p.id === productId);
        setCart(prev => prev.map(item => {
            if (item.id === productId) {
                const newQty = item.quantity + delta;
                if (newQty > (product?.availableStock || 0)) {
                    toast.error(`Only ${product?.availableStock} units available`);
                    return item;
                }
                return { ...item, quantity: Math.max(1, newQty) };
            }
            return item;
        }));
    };

    const setQuantity = (productId, value) => {
        const qty = parseInt(value);
        const product = products?.find(p => p.id === productId);
        
        setCart(prev => prev.map(item => {
            if (item.id === productId) {
                if (isNaN(qty) || qty < 1) return { ...item, quantity: '' };
                if (qty > (product?.availableStock || 0)) {
                    toast.error(`Only ${product?.availableStock} units available`);
                    return { ...item, quantity: product?.availableStock || 1 };
                }
                return { ...item, quantity: qty };
            }
            return item;
        }));
    };

    const cartCalculations = useMemo(() => {
        const itemsSubtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const itemsDiscount = cart.reduce((sum, item) => {
            const lineSubtotal = item.price * item.quantity;
            const percentageDiscount = (lineSubtotal * (item.discountPercentage / 100)) || 0;
            const flatDiscount = Number(item.discountAmount) || 0;
            return sum + percentageDiscount + flatDiscount;
        }, 0);
        
        const finalSubtotal = itemsSubtotal - itemsDiscount;
        const grandTotal = Math.max(0, finalSubtotal - invoiceDiscount);
        
        return { itemsSubtotal, itemsDiscount, finalSubtotal, grandTotal };
    }, [cart, invoiceDiscount]);

    const { itemsSubtotal, itemsDiscount, finalSubtotal, grandTotal } = cartCalculations;

    const createCustomerMutation = useMutation({
        mutationFn: (data) => customerService.createCustomer(data),
        onSuccess: (data) => {
            toast.success("Customer added successfully");
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            setSelectedCustomer(data);
            setIsQuickAddMode(false);
            setNewCustomer({ name: '', phone: '', email: '' });
            setIsCustomerModalOpen(false);
        }
    });

    const handleQuickAddCustomer = (e) => {
        e.preventDefault();
        if (!newCustomer.name || !newCustomer.phone) {
            toast.error("Name and phone are required");
            return;
        }
        createCustomerMutation.mutate(newCustomer);
    };

    const filteredProducts = useMemo(() => {
        if (!products) return [];
        return products.filter(p => {
            const matchesCategory = selectedCategory === 'All' || p.categoryName === selectedCategory;
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                 p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, selectedCategory, searchQuery]);

    // Barcode Listener
    useEffect(() => {
        const handleKeyPress = (e) => {
            const now = Date.now();
            if (now - lastKeyTime.current > 50) {
                barcodeBuffer.current = '';
            }
            
            if (e.key === 'Enter' && barcodeBuffer.current.length > 3) {
                const sku = barcodeBuffer.current;
                const product = products?.find(p => p.sku === sku);
                if (product) {
                    addToCart(product);
                    toast.success(`Scanned: ${product.name}`, { autoClose: 1000 });
                }
                barcodeBuffer.current = '';
            } else if (e.key.length === 1) {
                barcodeBuffer.current += e.key;
            }
            lastKeyTime.current = now;
        };

        window.addEventListener('keypress', handleKeyPress);
        return () => window.removeEventListener('keypress', handleKeyPress);
    }, [products]);

    // Mutations
    const createInvoiceMutation = useMutation({
        mutationFn: (data) => invoiceService.createInvoice(data),
        onSuccess: (data) => {
            setLastTransaction({
                ...data,
                paidAmount: paymentMethod === 'CASH' ? Number(cashAmount) : grandTotal,
                change: paymentMethod === 'CASH' ? (Number(cashAmount) - grandTotal) : 0
            });
            setInvoicePaidStatus(data.status || 'UNPAID');
            setCart([]);
            setInvoiceDiscount(0);
            setIsCheckoutModalOpen(false);
            setIsSuccessModalOpen(true);
            setCashAmount('');
            queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || "Failed to process transaction");
        }
    });

    const updateInvoiceStatusMutation = useMutation({
        mutationFn: ({ id, status }) => invoiceService.updateInvoiceStatus(id, status),
        onSuccess: () => {
            toast.success("Invoice marked as Paid");
            setInvoicePaidStatus('PAID');
            queryClient.invalidateQueries({ queryKey: ['invoices'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
        },
        onError: () => {
            toast.error("Failed to update invoice status");
        }
    });

    const handleCheckout = () => {
        if (cart.length === 0) return;
        setCashAmount(grandTotal.toString());
        setIsCheckoutModalOpen(true);
    };

    const confirmPayment = async () => {
        if (!selectedCustomer) {
            toast.error("Please select a customer first");
            setIsCheckoutModalOpen(false);
            setIsCustomerModalOpen(true);
            return;
        }

        if (paymentMethod === 'CASH' && Number(cashAmount) < grandTotal) {
            toast.error("Insufficient cash amount");
            return;
        }

        try {
            // Resolve FIFO batches for each item
            const itemsWithBatches = await Promise.all(cart.map(async (item) => {
                const batchId = await batchService.getFifoBatchIdForProduct(item.id, item.quantity);
                
                // Distribute global discount pro-rata across items to ensure backend total matches
                const itemTotal = item.price * item.quantity;
                const shareOfGlobal = itemsSubtotal > 0 ? (itemTotal / itemsSubtotal) * invoiceDiscount : 0;

                return {
                    productId: item.id,
                    batchId: batchId,
                    quantity: item.quantity,
                    unitPrice: item.price,
                    discountPercentage: item.discountPercentage || 0,
                    discountAmount: (item.discountAmount || 0) + shareOfGlobal
                };
            }));

            const payload = {
                customerId: selectedCustomer.id,
                items: itemsWithBatches
            };
            
            createInvoiceMutation.mutate(payload);
        } catch (err) {
            toast.error(err.message || "Stock error: Could not find valid batches for one or more items.");
        }
    };

    const quickCash = (amt) => {
        setCashAmount(prev => (Number(prev) + amt).toString());
    };

    // Shortcut focus
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'F1') {
                e.preventDefault();
                searchInputRef.current?.focus();
            }
            if (e.key === 'F12') {
                e.preventDefault();
                handleCheckout();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [cart, total]);

    if (isLoadingProducts) {
        return (
            <div className="h-screen w-full flex items-center justify-center">
                <CircularProgress color="inherit" />
            </div>
        );
    }

    return (
        <div className={`flex h-screen overflow-hidden font-sans ${isDarkMode ? 'bg-[#0c0d10] text-white' : 'bg-slate-50 text-slate-900'}`}>
            
            {/* 1. Left: Product Gallery */}
            <div className="flex-1 flex flex-col overflow-hidden border-r border-white/5">
                
                <header className={`p-6 border-b ${isDarkMode ? 'bg-[#0c0d10] border-white/5' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center gap-6 mb-6">
                        <div className="relative flex-1 group">
                            <Search className={`absolute left-5 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-600 group-focus-within:text-indigo-400' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={20} />
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Search products or scan (F1)..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className={`w-full pl-14 pr-6 py-4 border rounded-2xl text-sm font-bold outline-none transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-white focus:bg-white/[0.08] focus:ring-1 focus:ring-indigo-500/30' : 'bg-slate-50 border-slate-200 focus:bg-white focus:ring-1 focus:ring-indigo-500/30'}`}
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                <span className={`text-[10px] font-black px-2 py-1 rounded-md ${isDarkMode ? 'bg-white/5 text-slate-500' : 'bg-white text-slate-400 border'}`}>F1</span>
                                <Scan size={18} className="text-indigo-500 animate-pulse" />
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={() => navigate('/dashboard')} className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all hover:bg-rose-500 hover:text-white ${isDarkMode ? 'bg-rose-500/10 border-rose-500/20 text-rose-50' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
                        <button 
                            onClick={() => setSelectedCategory('All')}
                            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedCategory === 'All' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : (isDarkMode ? 'bg-white/5 text-slate-500 hover:text-white' : 'bg-white border border-slate-100 text-slate-400 hover:border-indigo-100 hover:text-indigo-600')}`}
                        >
                            All Categories
                        </button>
                        {categories?.map(cat => (
                            <button 
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.name)}
                                className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedCategory === cat.name ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : (isDarkMode ? 'bg-white/5 text-slate-500 hover:text-white' : 'bg-white border border-slate-100 text-slate-400 hover:border-indigo-100 hover:text-indigo-600')}`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-5 custom-scrollbar">
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                        {filteredProducts.map(product => {
                            const cartItem = cart.find(item => item.id === product.id);
                            const currentStock = (product.availableStock || 0) - (cartItem?.quantity || 0);
                            const isLowStock = currentStock <= (product.lowStockLimit || 0);
                            
                            return (
                                <button 
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    disabled={currentStock <= 0}
                                    className={`group relative flex flex-col p-2.5 rounded-[18px] border text-left transition-all duration-300 hover:scale-[1.03] active:scale-95 ${currentStock <= 0 ? 'opacity-40 grayscale cursor-not-allowed' : (isDarkMode ? 'bg-[#15161c] border-white/5 hover:bg-white/[0.04]' : 'bg-white border-slate-100 hover:border-indigo-200 shadow-sm')}`}
                                >
                                    <div className={`w-full aspect-square rounded-xl flex items-center justify-center mb-2 transition-transform group-hover:scale-105 relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-indigo-500/20 to-purple-500/10' : 'bg-gradient-to-br from-indigo-50 to-white border border-indigo-100'}`}>
                                        <Package size={20} className={`relative z-10 transition-colors ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
                                        <div className="absolute inset-0 bg-indigo-500/5 blur-xl group-hover:blur-2xl transition-all" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className={`font-black text-[10px] uppercase tracking-tight leading-tight mb-0.5 truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{product.name}</h3>
                                        <p className={`text-[7px] font-black uppercase tracking-widest truncate ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>{product.sku || 'No SKU'}</p>
                                    </div>
                                    <div className="mt-2 flex items-end justify-between gap-1">
                                        <div className="min-w-0">
                                            <p className={`text-xs font-black italic tracking-tighter truncate ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>{formatLKR(product.price)}</p>
                                            <p className={`text-[7px] font-bold uppercase tracking-widest mt-0.5 ${isLowStock ? 'text-rose-500' : 'text-emerald-500'}`}>
                                                {currentStock} in stock
                                            </p>
                                        </div>
                                        <div className={`w-7 h-7 shrink-0 rounded-lg flex items-center justify-center border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 group-hover:bg-indigo-600 group-hover:text-white' : 'bg-slate-50 border-slate-100 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white shadow-sm'}`}>
                                            <Plus size={14} />
                                        </div>
                                    </div>
                                    {isLowStock && currentStock > 0 && (
                                        <div className="absolute top-2.5 right-2.5 bg-amber-500 w-1.5 h-1.5 rounded-full animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </main>
            </div>

            {/* 2. Right: Active Cart */}
            <aside className={`w-[480px] border-l flex flex-col h-screen sticky top-0 overflow-hidden ${isDarkMode ? 'bg-[#0c0d10] border-white/5' : 'bg-white border-slate-200 shadow-2xl'}`}>
                {/* Fixed Header */}
                <header className={`p-6 border-b shrink-0 ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                                <ShoppingCart size={20} />
                            </div>
                            <h2 className={`text-xl font-black italic uppercase tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Active Sale</h2>
                        </div>
                        <button 
                            onClick={() => setCart([])}
                            className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${isDarkMode ? 'text-slate-600 hover:text-rose-500 hover:bg-rose-500/5' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'}`}
                        >
                            Clear
                        </button>
                    </div>

                    <button 
                        onClick={() => setIsCustomerModalOpen(true)}
                        className={`w-full p-4 rounded-2xl border flex items-center justify-between group transition-all ${isDarkMode ? 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05]' : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-indigo-100'}`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isDarkMode ? 'bg-white/5 text-slate-500 group-hover:text-indigo-400' : 'bg-white text-slate-400 group-hover:text-indigo-600'}`}>
                                <User size={18} />
                            </div>
                            <div className="text-left">
                                <p className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Customer</p>
                                <p className={`font-black uppercase italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{selectedCustomer?.name || 'Walk-in Customer'}</p>
                            </div>
                        </div>
                        <ChevronRight size={16} className={`transition-transform group-hover:translate-x-1 ${isDarkMode ? 'text-slate-700' : 'text-slate-300'}`} />
                    </button>
                </header>

                {/* Scrollable Items Section */}
                <div className="flex-1 overflow-y-auto px-4 py-2 custom-scrollbar">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-10 grayscale">
                            <ShoppingCart size={80} strokeWidth={1} />
                            <p className="text-sm font-black uppercase tracking-[0.4em]">Empty Cart</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-white/5">
                            {cart.map(item => {
                                const lineSubtotal = item.price * item.quantity;
                                const lineDiscount = (lineSubtotal * (item.discountPercentage / 100)) + (Number(item.discountAmount) || 0);
                                const lineTotal = Math.max(0, lineSubtotal - lineDiscount);

                                return (
                                    <div key={item.id} className="group py-3 flex items-center gap-4 transition-all hover:bg-white/[0.01] px-2 rounded-xl">
                                        {/* Name & Price */}
                                        <div className="flex-1 min-w-0 pr-2">
                                            <h4 className={`font-bold text-[13px] tracking-tight leading-snug ${isDarkMode ? 'text-white/90' : 'text-slate-900'}`}>{item.name}</h4>
                                            <p className={`text-[11px] font-black italic tracking-tighter ${isDarkMode ? 'text-indigo-400/80' : 'text-indigo-600'}`}>{formatLKR(item.price)}</p>
                                        </div>

                                        {/* Inline Discounts */}
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <div className="relative group/input">
                                                <input 
                                                    type="number" 
                                                    placeholder="%" 
                                                    value={item.discountPercentage || ''} 
                                                    onChange={(e) => updateDiscount(item.id, 'PERCENTAGE', e.target.value)}
                                                    className={`w-10 h-8 rounded-lg text-[10px] text-center font-black outline-none border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-emerald-400 placeholder-slate-700 focus:border-emerald-500/30' : 'bg-slate-50 border-slate-100 text-emerald-600 placeholder-slate-300 focus:border-emerald-200'}`}
                                                />
                                                <span className="absolute -top-1.5 -right-1 text-[8px] font-black text-emerald-500/50 bg-inherit px-0.5">%</span>
                                            </div>
                                            <div className="relative group/input">
                                                <input 
                                                    type="number" 
                                                    placeholder="LKR" 
                                                    value={item.discountAmount || ''} 
                                                    onChange={(e) => updateDiscount(item.id, 'AMOUNT', e.target.value)}
                                                    className={`w-14 h-8 rounded-lg text-[10px] text-center font-black outline-none border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-emerald-400 placeholder-slate-700 focus:border-emerald-500/30' : 'bg-slate-50 border-slate-100 text-emerald-600 placeholder-slate-300 focus:border-emerald-200'}`}
                                                />
                                                <span className="absolute -top-1.5 -right-1 text-[8px] font-black text-emerald-500/50 bg-inherit px-0.5">Rs</span>
                                            </div>
                                        </div>

                                        {/* Quantity Controls */}
                                        <div className={`flex items-center shrink-0 rounded-lg border h-8 overflow-hidden ${isDarkMode ? 'bg-black/20 border-white/5' : 'bg-white border-slate-200'}`}>
                                            <button onClick={() => updateQuantity(item.id, -1)} className={`w-7 h-full flex items-center justify-center transition-all ${isDarkMode ? 'hover:bg-white/5 text-slate-500' : 'hover:bg-slate-50 text-slate-400'}`}><Minus size={12} /></button>
                                            <input 
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => setQuantity(item.id, e.target.value)}
                                                onBlur={(e) => {
                                                    if (!e.target.value || parseInt(e.target.value) < 1) {
                                                        setQuantity(item.id, 1);
                                                    }
                                                }}
                                                className={`w-10 h-full text-center font-black italic text-sm bg-transparent outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${isDarkMode ? 'text-white' : 'text-slate-900'}`}
                                            />
                                            <button onClick={() => updateQuantity(item.id, 1)} className={`w-7 h-full flex items-center justify-center transition-all ${isDarkMode ? 'hover:bg-white/5 text-slate-500' : 'hover:bg-slate-50 text-slate-400'}`}><Plus size={12} /></button>
                                        </div>

                                        {/* Line Total */}
                                        <div className="w-24 text-right shrink-0">
                                            <p className={`text-[13px] font-black italic tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                {formatLKR(lineTotal)}
                                            </p>
                                        </div>

                                        {/* Delete Button */}
                                        <button 
                                            onClick={() => removeFromCart(item.id)} 
                                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 transition-all opacity-40 group-hover:opacity-100"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Sticky Bottom Summary */}
                <div className={`p-4 border-t shrink-0 sticky bottom-0 z-20 ${isDarkMode ? 'bg-[#0f1016] border-white/5 shadow-[0_-15px_30px_rgba(0,0,0,0.5)]' : 'bg-white border-slate-100 shadow-[0_-8px_20px_rgba(0,0,0,0.03)]'}`}>
                    {/* 1. Summary Rows */}
                    <div className="space-y-2 mb-4">
                        <div className="flex justify-between items-center px-1">
                            <span className={`text-[11px] font-semibold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                Total Items ({cart.length})
                            </span>
                            <span className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                {formatLKR(itemsSubtotal)}
                            </span>
                        </div>
                        
                        {itemsDiscount > 0 && (
                            <div className="flex justify-between items-center px-1">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-500/80">Item Savings</span>
                                <span className="text-sm font-bold text-emerald-500">-{formatLKR(itemsDiscount)}</span>
                            </div>
                        )}

                        <div className="flex justify-between items-center px-1 group">
                            <span className={`text-[11px] font-semibold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                Manual Discount
                            </span>
                            <div className="flex items-center gap-1.5">
                                <span className={`text-[10px] font-bold ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Rs.</span>
                                <input 
                                    type="number"
                                    value={invoiceDiscount || ''}
                                    onChange={(e) => setInvoiceDiscount(Number(e.target.value) || 0)}
                                    placeholder="0"
                                    className={`w-20 text-right bg-transparent border-b border-dashed outline-none font-bold text-sm transition-colors ${isDarkMode ? 'border-white/10 text-white focus:border-indigo-500' : 'border-slate-200 text-slate-900 focus:border-indigo-400'}`}
                                />
                            </div>
                        </div>
                    </div>

                    {/* 2. Divider */}
                    <div className={`h-px mb-4 ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`} />

                    {/* 3. Total + Pay Action */}
                    <div className="flex items-center justify-between gap-4 px-1">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-1.5 mb-1">
                                <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Payable</p>
                                <span className={`text-[8px] font-black px-1 py-0.5 rounded-md ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-indigo-50 text-indigo-600 border border-indigo-100'}`}>
                                    LKR
                                </span>
                            </div>
                            <h3 className={`text-2xl font-extrabold tracking-tight leading-none ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                                {formatLKR(grandTotal)}
                            </h3>
                        </div>

                        <button 
                            onClick={handleCheckout}
                            disabled={cart.length === 0 || createInvoiceMutation.isPending}
                            className={`flex-1 h-12 rounded-[14px] font-bold uppercase tracking-wider text-sm transition-all flex items-center justify-center gap-2.5 active:scale-[0.98] ${
                                cart.length === 0 
                                ? (isDarkMode ? 'bg-white/5 text-slate-700 cursor-not-allowed opacity-50' : 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50') 
                                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-600/20'
                            }`}
                        >
                            {createInvoiceMutation.isPending ? (
                                <CircularProgress size={18} color="inherit" />
                            ) : (
                                <>
                                    <CreditCard size={18} />
                                    <span>Pay Now</span>
                                    <span className="text-[9px] opacity-40 font-bold ml-1 border border-white/30 px-1.5 py-0.5 rounded-md">F12</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </aside>

            {/* Checkout Modal */}
            <Modal
                isOpen={isCheckoutModalOpen}
                onClose={() => setIsCheckoutModalOpen(false)}
                title="Complete Transaction"
                dark={isDarkMode}
                onSubmit={confirmPayment}
                footer={
                    <div className="flex flex-col gap-4 w-full">
                        <button 
                            type="submit" 
                            disabled={createInvoiceMutation.isPending}
                            className="bg-indigo-600 text-white py-6 rounded-[28px] font-black text-lg uppercase italic tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-3"
                        >
                            {createInvoiceMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Confirm & Collect'}
                        </button>
                    </div>
                }
            >
                <div className="space-y-10 py-6">
                    <div className="text-center">
                        <p className={`text-[10px] font-black uppercase tracking-[0.3em] mb-2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Amount Payable</p>
                        <h2 className="text-6xl font-black italic tracking-tighter text-indigo-500">{formatLKR(grandTotal)}</h2>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button 
                            type="button"
                            onClick={() => setPaymentMethod('CASH')}
                            className={`p-6 rounded-[28px] border flex flex-col items-center gap-4 transition-all ${paymentMethod === 'CASH' ? 'bg-emerald-600 text-white border-emerald-600 shadow-xl shadow-emerald-600/20' : (isDarkMode ? 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10' : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-white hover:border-emerald-200')}`}
                        >
                            <DollarSign size={32} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Cash</span>
                        </button>
                        <button 
                            type="button"
                            onClick={() => setPaymentMethod('CARD')}
                            className={`p-6 rounded-[28px] border flex flex-col items-center gap-4 transition-all ${paymentMethod === 'CARD' ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-600/20' : (isDarkMode ? 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10' : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-white hover:border-indigo-200')}`}
                        >
                            <CreditCard size={32} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Card / Digital</span>
                        </button>
                    </div>

                    {paymentMethod === 'CASH' && (
                        <div className="space-y-6 animate-in slide-in-from-top-4 duration-300">
                            <div className="flex gap-2 justify-center">
                                {[500, 1000, 5000].map(amt => (
                                    <button 
                                        key={amt}
                                        type="button"
                                        onClick={() => quickCash(amt)}
                                        className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${isDarkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-slate-50 border-slate-200 hover:bg-white shadow-sm'}`}
                                    >
                                        +{amt}
                                    </button>
                                ))}
                                <button type="button" onClick={() => setCashAmount(grandTotal.toString())} className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${isDarkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-slate-50 border-slate-200 hover:bg-white shadow-sm'}`}>Exact</button>
                            </div>
                            <Input 
                                dark={isDarkMode}
                                label="Cash Received"
                                type="number"
                                value={cashAmount}
                                onChange={(e) => setCashAmount(e.target.value)}
                                placeholder="Enter amount..."
                                autoFocus
                            />
                            {Number(cashAmount) > grandTotal && (
                                <div className="text-center p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">Return Change</p>
                                    <p className="text-2xl font-black italic tracking-tighter text-emerald-500">{formatLKR(Number(cashAmount) - grandTotal)}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Modal>

            {/* Success Modal */}
            <Modal
                isOpen={isSuccessModalOpen}
                onClose={() => setIsSuccessModalOpen(false)}
                title="Transaction Complete"
                dark={isDarkMode}
                footer={
                    <div className="flex flex-col gap-3">
                        {invoicePaidStatus !== 'PAID' && (
                            <button
                                onClick={() => updateInvoiceStatusMutation.mutate({
                                    id: lastTransaction?.id || lastTransaction?.invoiceId,
                                    status: 'PAID'
                                })}
                                disabled={updateInvoiceStatusMutation.isPending}
                                className={`w-full py-5 rounded-[24px] font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 flex items-center justify-center gap-2 transition-all ${
                                    isDarkMode
                                        ? 'bg-emerald-600/90 text-white hover:bg-emerald-500 shadow-emerald-600/20'
                                        : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/20'
                                }`}
                            >
                                {updateInvoiceStatusMutation.isPending ? (
                                    <CircularProgress size={16} color="inherit" />
                                ) : (
                                    <><CheckCircle2 size={16} /> Mark as Paid</>
                                )}
                            </button>
                        )}
                        <button
                            onClick={() => setIsSuccessModalOpen(false)}
                            className="w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-2"
                        >
                            <Zap size={16} /> New Transaction
                        </button>
                        <button className={`w-full py-4 rounded-[20px] font-black text-[10px] uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-500 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-indigo-600'}`}>
                            <Printer size={16} className="inline mr-2" /> Print Last Receipt
                        </button>
                    </div>
                }
            >
                <div className="text-center py-8 space-y-8">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center mx-auto relative z-10">
                            <CheckCircle2 size={48} className="text-emerald-500" />
                        </div>
                        <div className="absolute inset-0 bg-emerald-500/20 blur-3xl rounded-full scale-150 animate-pulse" />
                    </div>
                    
                    <div>
                        <p className={`text-[10px] font-black uppercase tracking-[0.3em] mb-2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Invoice Generated</p>
                        <h3 className="text-2xl font-black italic uppercase tracking-tighter">#{lastTransaction?.invoiceNumber}</h3>
                    </div>

                    {lastTransaction?.change > 0 && (
                        <div className={`p-6 rounded-[32px] border ${isDarkMode ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-emerald-50 border-emerald-100'}`}>
                            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">Return Change to Customer</p>
                            <p className="text-4xl font-black italic tracking-tighter text-emerald-600">{formatLKR(lastTransaction.change)}</p>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                            <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Total Paid</p>
                            <p className="font-black text-sm">{formatLKR(lastTransaction?.paidAmount)}</p>
                        </div>
                        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                            <p className={`text-[8px] font-black uppercase tracking-widest mb-1 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Payment</p>
                            <p className="font-black text-sm uppercase">{paymentMethod}</p>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Customer Modal */}
            <Modal
                isOpen={isCustomerModalOpen}
                onClose={() => setIsCustomerModalOpen(false)}
                title="Select Customer"
                dark={isDarkMode}
            >
                <div className="space-y-6 max-h-[500px] overflow-y-auto custom-scrollbar p-1">
                    <div className="relative group mb-6">
                        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`} size={16} />
                        <input 
                            placeholder="Search by name or phone..."
                            className={`w-full pl-12 pr-4 py-3 border rounded-xl text-sm outline-none transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-white focus:bg-white/10' : 'bg-slate-50 border-slate-100 focus:bg-white'}`}
                        />
                    </div>

                    <button 
                        onClick={() => setIsQuickAddMode(!isQuickAddMode)}
                        className={`w-full py-4 rounded-xl border-2 border-dashed flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-[0.2em] transition-all ${isQuickAddMode ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : 'bg-indigo-500/5 border-indigo-500/20 text-indigo-500 hover:bg-indigo-500/10'}`}
                    >
                        {isQuickAddMode ? <X size={16} /> : <UserPlus size={16} />}
                        {isQuickAddMode ? 'Cancel' : 'Quick Add Customer'}
                    </button>

                    {isQuickAddMode && (
                        <form onSubmit={handleQuickAddCustomer} className={`p-4 rounded-2xl space-y-4 border animate-in slide-in-from-top-4 duration-300 ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'}`}>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1">Full Name</label>
                                    <input 
                                        autoFocus
                                        value={newCustomer.name}
                                        onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                                        placeholder="Enter name"
                                        className={`w-full px-4 py-2.5 rounded-lg text-xs font-bold outline-none border ${isDarkMode ? 'bg-black/20 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1">Phone Number</label>
                                    <input 
                                        value={newCustomer.phone}
                                        onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                                        placeholder="07XXXXXXXX"
                                        className={`w-full px-4 py-2.5 rounded-lg text-xs font-bold outline-none border ${isDarkMode ? 'bg-black/20 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                                    />
                                </div>
                            </div>
                            <button 
                                type="submit"
                                disabled={createCustomerMutation.isPending}
                                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-500 transition-all flex items-center justify-center gap-2"
                            >
                                {createCustomerMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <><Plus size={16} /> Create & Select</>}
                            </button>
                        </form>
                    )}

                    <div className="space-y-2">
                        <button 
                            onClick={() => { setSelectedCustomer(null); setIsCustomerModalOpen(false); }}
                            className={`w-full p-4 rounded-xl text-left flex items-center justify-between transition-all ${!selectedCustomer ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : (isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-50 hover:bg-slate-100')}`}
                        >
                            <span className="font-black uppercase text-xs">Walk-in Customer (Guest)</span>
                            {!selectedCustomer && <History size={16} />}
                        </button>
                        {customers?.map(cust => (
                            <button 
                                key={cust.id}
                                onClick={() => { setSelectedCustomer(cust); setIsCustomerModalOpen(false); }}
                                className={`w-full p-4 rounded-xl text-left flex items-center justify-between transition-all ${selectedCustomer?.id === cust.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : (isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-50 hover:bg-slate-100')}`}
                            >
                                <div>
                                    <p className="font-black uppercase text-xs">{cust.name}</p>
                                    <p className={`text-[9px] font-bold tracking-widest ${selectedCustomer?.id === cust.id ? 'text-indigo-100' : 'text-slate-500'}`}>{cust.phone}</p>
                                </div>
                                {selectedCustomer?.id === cust.id && <Zap size={16} />}
                            </button>
                        ))}
                    </div>
                </div>
            </Modal>

        </div>
    );
};

export default POSPage;
