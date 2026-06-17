import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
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
    UserPlus,
    Users,
    Maximize2,
    Minimize2,
    Monitor,
    HelpCircle
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { CircularProgress } from '@mui/material';

import { productService, categoryService, customerService, invoiceService, batchService, walkInService } from '../../api';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { useCurrentSession } from '../../hooks/useCashRegister';
import { useFullscreen } from '../../hooks/useFullscreen';
import { getToken } from '../../api/tokenProvider';

function parseJwt(token) {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return {}; }
}

const POSPage = () => {
    const { formatCurrency, currencySymbol } = useCurrency();
    const { isDarkMode } = useTheme();
    const { profile, user } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const searchInputRef = useRef(null);
    const cartListRef = useRef(null);
    const qtyInputRef = useRef(null);
    const discountPctInputRef = useRef(null);
    const discountAmtInputRef = useRef(null);
    const newCustomerNameInputRef = useRef(null);
    const cashInputRef = useRef(null);
    const manualDiscountInputRef = useRef(null);

    const jwtPayload = parseJwt(getToken() || '');
    const businessId = profile?.id || user?.businessId || jwtPayload?.businessId;
    const { data: currentSessionData } = useCurrentSession(businessId);
    const currentSession = currentSessionData?.data;

    // Fullscreen hook
    const { isFullscreen, toggleFullscreen, exitFullscreen } = useFullscreen();

    // State
    const [cart, setCart] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [invoiceDiscount, setInvoiceDiscount] = useState(0);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
    const [checkoutFocusSection, setCheckoutFocusSection] = useState('PAYMENT_METHOD'); // 'PAYMENT_METHOD', 'QUICK_CASH', 'CASH_INPUT'
    const [highlightedQuickCashIndex, setHighlightedQuickCashIndex] = useState(-1);
    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [cashAmount, setCashAmount] = useState('');
    const [lastTransaction, setLastTransaction] = useState(null);
    const [invoicePaidStatus, setInvoicePaidStatus] = useState('UNPAID');
    const [isQuickAddMode, setIsQuickAddMode] = useState(false);
    const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
    const [applyStoreCredit, setApplyStoreCredit] = useState(false);
    const [keepExcessAsCredit, setKeepExcessAsCredit] = useState(false);
    
    // Search dropdown state
    const [showSearchDropdown, setShowSearchDropdown] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const searchDropdownRef = useRef(null);
    
    // Track if checkout was pending when customer modal opened
    const [pendingCheckout, setPendingCheckout] = useState(false);
    
    // Product detail modal state (for qty/discount popup)
    const [productDetailModal, setProductDetailModal] = useState({
        isOpen: false,
        product: null,
        quantity: 1,
        discountPercentage: 0,
        discountAmount: 0
    });
    
    // Customer search dropdown state
    const [customerSearchQuery, setCustomerSearchQuery] = useState('');
    const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
    const [highlightedCustomerIndex, setHighlightedCustomerIndex] = useState(-1);
    const customerSearchInputRef = useRef(null);
    const phoneInputRef = useRef(null);
    
    // Use ref for cart to avoid re-registering keyboard shortcuts
    const cartRef = useRef(cart);
    useEffect(() => {
        cartRef.current = cart;
    }, [cart]);
    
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

    // Filter customers for search dropdown
    const filteredCustomers = useMemo(() => {
        if (!customers) return [];
        if (!customerSearchQuery.trim()) return customers.slice(0, 5);
        return customers.filter(c => 
            c.name?.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
            c.phone?.includes(customerSearchQuery) ||
            c.email?.toLowerCase().includes(customerSearchQuery.toLowerCase())
        ).slice(0, 5);
    }, [customers, customerSearchQuery]);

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

    const appliedCredit = useMemo(() => {
        if (!applyStoreCredit || !selectedCustomer) return 0;
        return Math.min(grandTotal, selectedCustomer.creditBalance || 0);
    }, [applyStoreCredit, selectedCustomer, grandTotal]);

    const remainingDue = useMemo(() => {
        return Math.max(0, grandTotal - appliedCredit);
    }, [grandTotal, appliedCredit]);

    const createCustomerMutation = useMutation({
        mutationFn: (data) => customerService.createCustomer(data),
        onSuccess: (data) => {
            toast.success("Customer added successfully");
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            // Use handleCustomerSelect to properly handle pending checkout flow
            handleCustomerSelect(data);
            setIsQuickAddMode(false);
            setNewCustomer({ name: '', phone: '', email: '' });
        }
    });

    const createWalkInMutation = useMutation({
        mutationFn: (name) => walkInService.createWalkInCustomer(name),
        onSuccess: (data) => {
            toast.success(`Walk-in ${data.displayId || data.name} created`);
            queryClient.invalidateQueries({ queryKey: ['walkInCustomers'] });
            // Use handleCustomerSelect to properly handle pending checkout flow
            handleCustomerSelect(data);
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
        onSuccess: async (createdInvoice) => {
            const invoiceId = createdInvoice.id || createdInvoice.invoiceId;
            const actualAmountPaid = remainingDue > 0 
                ? (paymentMethod === 'CASH' ? (keepExcessAsCredit ? Number(cashAmount) : remainingDue) : remainingDue) 
                : 0;

            const payPayload = {
                amountPaid: actualAmountPaid,
                creditApplied: appliedCredit,
                paymentMethod: remainingDue > 0 ? paymentMethod : 'CUSTOMER_CREDIT',
                cashRegisterSessionId: currentSession?.id
            };

            try {
                const paidInvoice = await invoiceService.payInvoice(invoiceId, payPayload);
                
                queryClient.invalidateQueries({ queryKey: ['customers'] });
                queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
                queryClient.invalidateQueries({ queryKey: ['products'] });

                setLastTransaction({
                    ...paidInvoice,
                    paidAmount: actualAmountPaid,
                    change: paymentMethod === 'CASH' ? Math.max(0, Number(cashAmount) - remainingDue) : 0,
                    keepExcessAsCredit: keepExcessAsCredit
                });
                
                if (paidInvoice.customer) {
                    setSelectedCustomer(paidInvoice.customer);
                    localStorage.setItem('pos_selected_customer', JSON.stringify(paidInvoice.customer));
                }

                setInvoicePaidStatus(paidInvoice.status || 'PAID');
                setCart([]);
                setInvoiceDiscount(0);
                setIsCheckoutModalOpen(false);
                setIsSuccessModalOpen(true);
                setCashAmount('');
            } catch (err) {
                console.error("Payment failed", err);
                toast.error(err?.response?.data?.message || "Failed to process payment. Invoice created as UNPAID.");
                
                setLastTransaction({
                    ...createdInvoice,
                    paidAmount: actualAmountPaid,
                    change: paymentMethod === 'CASH' ? Math.max(0, Number(cashAmount) - remainingDue) : 0,
                    keepExcessAsCredit: keepExcessAsCredit
                });
                setInvoicePaidStatus('UNPAID');
                setCart([]);
                setInvoiceDiscount(0);
                setIsCheckoutModalOpen(false);
                setIsSuccessModalOpen(true);
                setCashAmount('');
                queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
            }
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || "Failed to process transaction");
        }
    });

    const updateInvoiceStatusMutation = useMutation({
        mutationFn: ({ id, amountPaid, creditApplied, paymentMethod }) => 
            invoiceService.payInvoice(id, { 
                amountPaid: amountPaid !== undefined ? amountPaid : remainingDue, 
                creditApplied: creditApplied !== undefined ? creditApplied : appliedCredit,
                paymentMethod: paymentMethod || (remainingDue > 0 ? 'CASH' : 'CUSTOMER_CREDIT'),
                cashRegisterSessionId: currentSession?.id 
            }),
        onSuccess: (data) => {
            toast.success("Invoice paid successfully");
            setInvoicePaidStatus('PAID');
            queryClient.invalidateQueries({ queryKey: ['invoices'] });
            queryClient.invalidateQueries({ queryKey: ['customers'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
            
            if (data.customer) {
                setSelectedCustomer(data.customer);
                localStorage.setItem('pos_selected_customer', JSON.stringify(data.customer));
            }
            
            setIsSuccessModalOpen(false);
            setSelectedCustomer(null);
            localStorage.removeItem('pos_selected_customer');
            setCart([]);
            setInvoiceDiscount(0);
            setCashAmount('');
            setLastTransaction(null);
            navigate('/pos');
        },
        onError: (err) => {
            toast.error(err?.response?.data?.message || "Failed to update invoice status");
        }
    });

    const handleCheckout = useCallback(() => {
        if (cart.length === 0) return;
        
        if (!currentSession) {
            toast.error("No active register session. Please open a register first.");
            return;
        }

        // Require customer selection - no walk-in sales allowed
        if (!selectedCustomer) {
            setPendingCheckout(true);
            setIsCustomerModalOpen(true);
            toast.error("Please select a customer first - Customer is required for every purchase");
            return;
        }
        
        setApplyStoreCredit(false);
        setKeepExcessAsCredit(false);
        setCashAmount(grandTotal.toString());
        setCheckoutFocusSection('PAYMENT_METHOD');
        setHighlightedQuickCashIndex(-1);
        setIsCheckoutModalOpen(true);
    }, [cart.length, selectedCustomer, grandTotal, setPendingCheckout, setIsCustomerModalOpen, setCashAmount, setIsCheckoutModalOpen, currentSession, setKeepExcessAsCredit]);

    const confirmPayment = async () => {
        if (!selectedCustomer) {
            toast.error("Please select a customer first");
            setIsCheckoutModalOpen(false);
            setIsCustomerModalOpen(true);
            return;
        }

        if (paymentMethod === 'CASH' && Number(cashAmount) < remainingDue) {
            toast.error("Insufficient cash amount");
            return;
        }

        if (paymentMethod === 'CUSTOMER_CREDIT' && (!selectedCustomer || (selectedCustomer.creditBalance || 0) < grandTotal)) {
            toast.error("Insufficient customer credit balance");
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
                cashRegisterSessionId: currentSession?.id,
                items: itemsWithBatches
            };
            
            createInvoiceMutation.mutate(payload);
        } catch (err) {
            toast.error(err.message || "Stock error: Could not find valid batches for one or more items.");
        }
    };

    const quickCash = (amt) => {
        setCashAmount(amt.toString());
    };
    
    // Confirm product detail popup and add to cart
    const confirmProductDetail = () => {
        const { product, quantity, discountPercentage, discountAmount } = productDetailModal;
        if (!product) return;
        
        // Add to cart with specified details
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => item.id === product.id ? { 
                    ...item, 
                    quantity: item.quantity + quantity,
                    discountPercentage,
                    discountAmount
                } : item);
            }
            return [...prev, { 
                ...product, 
                quantity,
                discountPercentage,
                discountAmount
            }];
        });
        
        // Close modal, clear search, focus back to search
        setProductDetailModal({ isOpen: false, product: null, quantity: 1, discountPercentage: 0, discountAmount: 0 });
        setSearchQuery('');
        setTimeout(() => searchInputRef.current?.focus(), 100);
    };
    
    // Close product detail modal without adding
    const cancelProductDetail = () => {
        setProductDetailModal({ isOpen: false, product: null, quantity: 1, discountPercentage: 0, discountAmount: 0 });
        searchInputRef.current?.focus();
    };
    
    // Handle customer selection with pending checkout check
    const handleCustomerSelect = useCallback((customer) => {
        setSelectedCustomer(customer);
        setIsCustomerModalOpen(false);
        
        // If checkout was pending, open checkout modal now
        if (pendingCheckout) {
            setPendingCheckout(false);
            setTimeout(() => {
                setCashAmount(grandTotal.toString());
                setCheckoutFocusSection('PAYMENT_METHOD');
                setHighlightedQuickCashIndex(-1);
                setIsCheckoutModalOpen(true);
            }, 100);
        } else {
            setTimeout(() => manualDiscountInputRef.current?.focus(), 150);
        }
    }, [setSelectedCustomer, setIsCustomerModalOpen, pendingCheckout, setPendingCheckout, grandTotal, setCashAmount, setIsCheckoutModalOpen]);

    // Keyboard shortcuts - Global POS shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Log for debugging
            console.log('[POS] Key pressed:', e.key, '| Code:', e.code);
            
            // F1 - Focus search
            if (e.key === 'F1' || e.code === 'F1') {
                e.preventDefault();
                console.log('[POS] F1 pressed - focusing search');
                searchInputRef.current?.focus();
                setShowSearchDropdown(true);
                return;
            }
            
            // F2 - Open customer modal
            if (e.key === 'F2' || e.code === 'F2') {
                e.preventDefault();
                console.log('[POS] F2 pressed - opening customer modal');
                setIsCustomerModalOpen(true);
                return;
            }
            
            // F12 - Checkout (only if cart has items AND customer selected)
            if ((e.key === 'F12' || e.code === 'F12') && cartRef.current.length > 0) {
                e.preventDefault();
                console.log('[POS] F12 pressed - checking customer');
                if (!selectedCustomer) {
                    toast.error("Please select a customer first");
                    setIsCustomerModalOpen(true);
                    return;
                }
                handleCheckout();
                return;
            }
            
            // ESC - Close dropdowns/modals
            if (e.key === 'Escape') {
                console.log('[POS] ESC pressed');
                setShowSearchDropdown(false);
                setHighlightedIndex(-1);
                // Also close checkout modal if open
                if (isCheckoutModalOpen) {
                    setIsCheckoutModalOpen(false);
                }
                return;
            }
            
            // TAB from search to cart (when not in dropdown)
            if (e.key === 'Tab' && document.activeElement === searchInputRef.current && !showSearchDropdown) {
                if (cartRef.current.length > 0) {
                    e.preventDefault();
                    // Focus first cart item
                    const firstCartItem = cartListRef.current?.querySelector('[data-cart-item]');
                    if (firstCartItem) {
                        firstCartItem.focus();
                        firstCartItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }
            }
            
            // Customer dropdown navigation (when customer modal is open)
            if (isCustomerModalOpen && showCustomerDropdown && customerSearchQuery) {
                const maxCustomerIndex = Math.min(filteredCustomers.length - 1, 4);
                
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setHighlightedCustomerIndex(prev => (prev < maxCustomerIndex ? prev + 1 : 0));
                    return;
                }
                
                if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setHighlightedCustomerIndex(prev => (prev > 0 ? prev - 1 : maxCustomerIndex));
                    return;
                }
                
                if (e.key === 'Enter' && highlightedCustomerIndex >= 0) {
                    e.preventDefault();
                    const customer = filteredCustomers[highlightedCustomerIndex];
                    if (customer) {
                        handleCustomerSelect(customer);
                        setShowCustomerDropdown(false);
                        setHighlightedCustomerIndex(-1);
                    }
                    return;
                }
            }
        };
        
        window.addEventListener('keydown', handleKeyDown);
        console.log('[POS] Keyboard shortcuts registered');
        
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            console.log('[POS] Keyboard shortcuts unregistered');
        };
    }, [total, showSearchDropdown, searchQuery, filteredProducts, highlightedIndex, isCheckoutModalOpen, handleCheckout, isCustomerModalOpen, showCustomerDropdown, customerSearchQuery, filteredCustomers, highlightedCustomerIndex]);

    // ── Checkout Modal keyboard navigation ──────────────────────────────────
    const QUICK_CASH_AMOUNTS = [500, 1000, 2000, 5000];
    const confirmPaymentRef = useRef(confirmPayment);
    useEffect(() => { confirmPaymentRef.current = confirmPayment; });

    useEffect(() => {
        if (!isCheckoutModalOpen) return;

        const handleCheckoutKey = (e) => {
            // ── PAYMENT_METHOD section ─────────────────────────────────────
            if (checkoutFocusSection === 'PAYMENT_METHOD') {
                const methods = ['CASH', 'CARD', 'CUSTOMER_CREDIT'];
                const currentIdx = methods.indexOf(paymentMethod);

                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setPaymentMethod(methods[(currentIdx + 1) % methods.length]);
                    return;
                }
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setPaymentMethod(methods[(currentIdx - 1 + methods.length) % methods.length]);
                    return;
                }
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (paymentMethod === 'CASH') {
                        setCheckoutFocusSection('QUICK_CASH');
                        setHighlightedQuickCashIndex(0);
                    } else {
                        // CARD / CUSTOMER_CREDIT — confirm immediately
                        confirmPaymentRef.current();
                    }
                    return;
                }
            }

            // ── QUICK_CASH section ─────────────────────────────────────────
            if (checkoutFocusSection === 'QUICK_CASH') {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setHighlightedQuickCashIndex(prev => Math.min(prev + 1, QUICK_CASH_AMOUNTS.length - 1));
                    return;
                }
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setHighlightedQuickCashIndex(prev => Math.max(prev - 1, 0));
                    return;
                }
                if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setCheckoutFocusSection('PAYMENT_METHOD');
                    setHighlightedQuickCashIndex(-1);
                    return;
                }
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setCheckoutFocusSection('CASH_INPUT');
                    setHighlightedQuickCashIndex(-1);
                    setTimeout(() => cashInputRef.current?.focus(), 30);
                    return;
                }
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (highlightedQuickCashIndex >= 0) {
                        setCashAmount(QUICK_CASH_AMOUNTS[highlightedQuickCashIndex].toString());
                    }
                    setCheckoutFocusSection('CASH_INPUT');
                    setHighlightedQuickCashIndex(-1);
                    setTimeout(() => cashInputRef.current?.focus(), 30);
                    return;
                }
            }

            // ── CASH_INPUT section ─────────────────────────────────────────
            if (checkoutFocusSection === 'CASH_INPUT') {
                if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    cashInputRef.current?.blur();
                    setCheckoutFocusSection('QUICK_CASH');
                    setHighlightedQuickCashIndex(0);
                    return;
                }
                // Enter: confirm payment (handled by onKeyDown on the input)
            }
        };

        window.addEventListener('keydown', handleCheckoutKey);
        return () => window.removeEventListener('keydown', handleCheckoutKey);
    }, [isCheckoutModalOpen, checkoutFocusSection, paymentMethod, highlightedQuickCashIndex]);

    // ── Success Modal keyboard: Enter → Mark as Paid or New Transaction ─────
    useEffect(() => {
        if (!isSuccessModalOpen) return;

        const handleSuccessKey = (e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();

            if (invoicePaidStatus !== 'PAID') {
                // Trigger "Mark as Paid"
                updateInvoiceStatusMutation.mutate({
                    id: lastTransaction?.id || lastTransaction?.invoiceId,
                    amountPaid: remainingDue > 0
                        ? (paymentMethod === 'CASH'
                            ? (keepExcessAsCredit ? Number(cashAmount) : remainingDue)
                            : remainingDue)
                        : 0,
                    creditApplied: appliedCredit,
                    paymentMethod: remainingDue > 0 ? paymentMethod : 'CUSTOMER_CREDIT'
                });
            } else {
                // Trigger "New Transaction"
                setIsSuccessModalOpen(false);
                localStorage.removeItem('pos_selected_customer');
                setCart([]);
                setInvoiceDiscount(0);
                setCashAmount('');
                setLastTransaction(null);
                walkInService.getDefaultWalkIn()
                    .then(c => setSelectedCustomer(c))
                    .catch(() => setSelectedCustomer(null));
            }
        };

        window.addEventListener('keydown', handleSuccessKey);
        return () => window.removeEventListener('keydown', handleSuccessKey);
    }, [isSuccessModalOpen, invoicePaidStatus, lastTransaction, remainingDue, paymentMethod, keepExcessAsCredit, cashAmount, appliedCredit]);


    // Auto-focus search bar on page load
    useEffect(() => {
        const timer = setTimeout(() => {
            searchInputRef.current?.focus();
            console.log('[POS] Search bar focused on mount');
        }, 100);
        return () => clearTimeout(timer);
    }, []);

    // Load saved customer from localStorage on mount;
    // if none saved, auto-select the permanent default walk-in customer
    useEffect(() => {
        const savedCustomer = localStorage.getItem('pos_selected_customer');
        if (savedCustomer) {
            try {
                const customer = JSON.parse(savedCustomer);
                setSelectedCustomer(customer);
                console.log('[POS] Restored customer from localStorage:', customer.name);
                return;
            } catch (e) {
                localStorage.removeItem('pos_selected_customer');
            }
        }
        // No saved customer — auto-select the default walk-in
        walkInService.getDefaultWalkIn()
            .then(customer => {
                setSelectedCustomer(customer);
                console.log('[POS] Auto-selected default walk-in customer');
            })
            .catch(err => console.warn('[POS] Could not load default walk-in:', err));
    }, []);

    // Save customer to localStorage when selected
    useEffect(() => {
        if (selectedCustomer) {
            localStorage.setItem('pos_selected_customer', JSON.stringify(selectedCustomer));
            console.log('[POS] Saved customer to localStorage:', selectedCustomer.name);
        }
    }, [selectedCustomer]);

    // Walk-In customers cannot keep credit — force Return Change mode whenever a walk-in is active
    useEffect(() => {
        if (selectedCustomer?.customerType === 'WALK_IN') {
            setKeepExcessAsCredit(false);
        }
    }, [selectedCustomer]);

    // Sync cashAmount when remainingDue changes during checkout
    useEffect(() => {
        if (isCheckoutModalOpen) {
            setCashAmount(remainingDue.toString());
            if (remainingDue === 0) {
                setPaymentMethod('CUSTOMER_CREDIT');
            } else if (paymentMethod === 'CUSTOMER_CREDIT') {
                setPaymentMethod('CASH');
            }
        }
    }, [isCheckoutModalOpen, remainingDue]);

    if (isLoadingProducts) {
        return (
            <div className="h-screen w-full flex items-center justify-center">
                <CircularProgress color="inherit" />
            </div>
        );
    }

    return (
        <div className={`flex h-screen overflow-hidden font-sans ${isDarkMode ? 'bg-[#0c0d10] text-white' : 'bg-slate-50 text-slate-900'}`}>

            {/* 1. LEFT: Active Cart */}
            <aside className={`w-[580px] border-r flex flex-col h-screen sticky top-0 overflow-hidden ${isDarkMode ? 'bg-[#0c0d10] border-white/5' : 'bg-white border-slate-200 shadow-2xl'}`}>
                {/* Fixed Header */}
                <header className={`p-4 border-b shrink-0 ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                                <ShoppingCart size={18} />
                            </div>
                            <h2 className={`text-lg font-black italic uppercase tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Active Sale</h2>
                            {cart.length > 0 && (
                                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center shadow-lg shadow-indigo-600/30">
                                    {cart.length}
                                </span>
                            )}
                        </div>
                        <button
                            onClick={() => setCart([])}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${isDarkMode ? 'text-slate-600 hover:text-rose-500 hover:bg-rose-500/5' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'}`}
                        >
                            Clear
                        </button>
                    </div>

                    <button
                        onClick={() => setIsCustomerModalOpen(true)}
                        className={`w-full p-3 rounded-2xl border flex items-center justify-between group transition-all ${isDarkMode ? 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05]' : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-indigo-100'}`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${isDarkMode ? 'bg-white/5 text-slate-500 group-hover:text-indigo-400' : 'bg-white text-slate-400 group-hover:text-indigo-600'}`}>
                                <User size={16} />
                            </div>
                            <div className="text-left flex-1">
                                <p className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Customer</p>
                                <div className="flex items-center justify-between gap-2">
                                    <p className={`font-black uppercase italic text-sm ${selectedCustomer ? (isDarkMode ? 'text-white' : 'text-slate-900') : 'text-rose-500'}`}>
                                        {selectedCustomer?.name || 'Select Customer Required'}
                                    </p>
                                    {selectedCustomer && selectedCustomer.creditBalance !== undefined && (
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${isDarkMode ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                                            Credit: {formatCurrency(selectedCustomer.creditBalance)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <ChevronRight size={14} className={`transition-transform group-hover:translate-x-1 ${isDarkMode ? 'text-slate-700' : 'text-slate-300'}`} />
                    </button>
                </header>

                {/* Sticky mini-total bar — visible when cart has items */}
                {cart.length > 0 && (
                    <div className={`px-4 py-2 flex items-center justify-between border-b shrink-0 ${isDarkMode ? 'bg-[#0c0d10] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>{cart.length} item{cart.length !== 1 ? 's' : ''}</span>
                        <span className={`text-sm font-black italic tracking-tighter ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>{formatCurrency(grandTotal)}</span>
                    </div>
                )}

                {/* Scrollable Items Section - compact to fit 20+ items */}
                <div className="flex-1 overflow-y-auto px-3 py-1 custom-scrollbar">
                    {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-10 grayscale">
                            <ShoppingCart size={80} strokeWidth={1} />
                            <p className="text-sm font-black uppercase tracking-[0.4em]">Empty Cart</p>
                        </div>
                    ) : (
                        <div ref={cartListRef} className="divide-y divide-white/5">
                            {cart.map(item => {
                                const lineSubtotal = item.price * item.quantity;
                                const lineDiscount = (lineSubtotal * (item.discountPercentage / 100)) + (Number(item.discountAmount) || 0);
                                const lineTotal = Math.max(0, lineSubtotal - lineDiscount)

                                return (
                                    <div
                                        key={item.id}
                                        data-cart-item
                                        tabIndex={0}
                                        className="group py-1 flex items-center gap-2 transition-all hover:bg-white/[0.01] px-1 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/30"
                                    >
                                        {/* Name & Price */}
                                        <div className="flex-1 min-w-0 pr-1">
                                            <h4 className={`font-bold text-[11px] tracking-tight leading-tight truncate ${isDarkMode ? 'text-white/90' : 'text-slate-900'}`}>{item.name}</h4>
                                            <p className={`text-[9px] font-black italic tracking-tighter ${isDarkMode ? 'text-indigo-400/80' : 'text-indigo-600'}`}>{formatCurrency(item.price)}</p>
                                        </div>

                                        {/* Inline Discounts */}
                                        <div className="flex items-center gap-0.5 shrink-0">
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    placeholder="%"
                                                    value={item.discountPercentage || ''}
                                                    onChange={(e) => updateDiscount(item.id, 'PERCENTAGE', e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            // Move to Discount Amount in same row
                                                            e.target.closest('[data-cart-item]')
                                                                ?.querySelectorAll('input[type="number"]')?.[1]
                                                                ?.focus();
                                                        }
                                                    }}
                                                    className={`w-8 h-6 rounded-md text-[9px] text-center font-black outline-none border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-emerald-400 placeholder-slate-700 focus:border-emerald-500/30' : 'bg-slate-50 border-slate-100 text-emerald-600 placeholder-slate-300 focus:border-emerald-200'}`}
                                                />
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    placeholder={currencySymbol}
                                                    value={item.discountAmount || ''}
                                                    onChange={(e) => updateDiscount(item.id, 'AMOUNT', e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            // Move to Qty in same row
                                                            e.target.closest('[data-cart-item]')
                                                                ?.querySelectorAll('input[type="number"]')?.[2]
                                                                ?.focus();
                                                        }
                                                    }}
                                                    className={`w-10 h-6 rounded-md text-[9px] text-center font-black outline-none border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-emerald-400 placeholder-slate-700 focus:border-emerald-500/30' : 'bg-slate-50 border-slate-100 text-emerald-600 placeholder-slate-300 focus:border-emerald-200'}`}
                                                />
                                            </div>
                                        </div>

                                        {/* Quantity Controls */}
                                        <div className={`flex items-center shrink-0 rounded-md border h-6 overflow-hidden ${isDarkMode ? 'bg-black/20 border-white/5' : 'bg-white border-slate-200'}`}>
                                            <button onClick={() => updateQuantity(item.id, -1)} className={`w-5 h-full flex items-center justify-center transition-all ${isDarkMode ? 'hover:bg-white/5 text-slate-500' : 'hover:bg-slate-50 text-slate-400'}`}><Minus size={10} /></button>
                                            <input
                                                type="number"
                                                value={item.quantity}
                                                onChange={(e) => setQuantity(item.id, e.target.value)}
                                                onBlur={(e) => { if (!e.target.value || parseInt(e.target.value) < 1) setQuantity(item.id, 1); }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        // Move to the next cart row's Disc% input, or Invoice Discount
                                                        const allRows = cartListRef.current?.querySelectorAll('[data-cart-item]');
                                                        const rowsArray = allRows ? Array.from(allRows) : [];
                                                        const currentRow = e.target.closest('[data-cart-item]');
                                                        const currentRowIndex = rowsArray.indexOf(currentRow);
                                                        if (currentRowIndex < rowsArray.length - 1) {
                                                            // Focus first input (Disc%) of next row
                                                            rowsArray[currentRowIndex + 1]
                                                                ?.querySelectorAll('input[type="number"]')?.[0]
                                                                ?.focus();
                                                        } else {
                                                            // Last row — move to Invoice Discount
                                                            document.querySelector('input[placeholder="0"]')?.focus();
                                                        }
                                                    }
                                                }}
                                                className={`w-7 h-full text-center font-black italic text-[11px] bg-transparent outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${isDarkMode ? 'text-white' : 'text-slate-900'}`}
                                            />
                                            <button onClick={() => updateQuantity(item.id, 1)} className={`w-5 h-full flex items-center justify-center transition-all ${isDarkMode ? 'hover:bg-white/5 text-slate-500' : 'hover:bg-slate-50 text-slate-400'}`}><Plus size={10} /></button>
                                        </div>

                                        {/* Line Total */}
                                        <div className="w-16 text-right shrink-0">
                                            <p className={`text-[11px] font-black italic tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                                {formatCurrency(lineTotal)}
                                            </p>
                                        </div>

                                        {/* Delete Button */}
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="w-6 h-6 rounded-md flex items-center justify-center text-slate-600 hover:text-rose-500 hover:bg-rose-500/10 transition-all opacity-40 group-hover:opacity-100"
                                        >
                                            <Trash2 size={12} />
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
                    <div className="space-y-1.5 mb-3">
                        <div className="flex justify-between items-center px-1">
                            <span className={`text-[11px] font-semibold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                Total Items ({cart.length})
                            </span>
                            <span className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                {formatCurrency(itemsSubtotal)}
                            </span>
                        </div>

                        {itemsDiscount > 0 && (
                            <div className="flex justify-between items-center px-1">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-500/80">Item Savings</span>
                                <span className="text-sm font-bold text-emerald-500">-{formatCurrency(itemsDiscount)}</span>
                            </div>
                        )}

                        <div className="flex justify-between items-center px-1 group">
                            <span className={`text-[11px] font-semibold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                Manual Discount
                            </span>
                            <div className="flex items-center gap-1.5">
                                <span className={`text-[10px] font-bold ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>{currencySymbol}</span>
                                <input
                                    ref={manualDiscountInputRef}
                                    type="number"
                                    value={invoiceDiscount || ''}
                                    onChange={(e) => setInvoiceDiscount(Number(e.target.value) || 0)}
                                    placeholder="0"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            // Enter on Invoice Discount → trigger checkout
                                            if (cart.length > 0) handleCheckout();
                                        }
                                    }}
                                    className={`w-20 text-right bg-transparent border-b border-dashed outline-none font-bold text-sm transition-colors ${isDarkMode ? 'border-white/10 text-white focus:border-indigo-500' : 'border-slate-200 text-slate-900 focus:border-indigo-400'}`}
                                />
                            </div>
                        </div>
                    </div>

                    {/* 2. Divider */}
                    <div className={`h-px mb-3 ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`} />

                    {/* 3. Total + Pay Action */}
                    <div className="flex items-center justify-between gap-4 px-1">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-1.5 mb-1">
                                <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Payable</p>
                                <span className={`text-[8px] font-black px-1 py-0.5 rounded-md ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-indigo-50 text-indigo-600 border border-indigo-100'}`}>
                                    {currencySymbol}
                                </span>
                            </div>
                            <h3 className={`text-2xl font-extrabold tracking-tight leading-none ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>
                                {formatCurrency(grandTotal)}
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

            {/* 2. RIGHT: Product Gallery */}
            <div className="flex-1 flex flex-col overflow-hidden">

                <header className={`p-3 border-b ${isDarkMode ? 'bg-[#0c0d10] border-white/5' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center gap-4 mb-3">
                        <div className="relative flex-1 group" ref={searchDropdownRef}>
                            <Search className={`absolute left-5 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-600 group-focus-within:text-indigo-400' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={20} />
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Search products or scan (F1)..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setShowSearchDropdown(e.target.value.length > 0);
                                    setHighlightedIndex(-1);
                                }}
                                onFocus={() => searchQuery && setShowSearchDropdown(true)}
                                onBlur={() => setTimeout(() => setShowSearchDropdown(false), 200)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        if (showSearchDropdown && searchQuery && filteredProducts.length > 0) {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            const product =
                                                highlightedIndex >= 0
                                                    ? filteredProducts[highlightedIndex]
                                                    : filteredProducts[0];
                                            if (product) {
                                                setProductDetailModal({
                                                    isOpen: true,
                                                    product,
                                                    quantity: 1,
                                                    discountPercentage: 0,
                                                    discountAmount: 0
                                                });
                                                setShowSearchDropdown(false);
                                                setHighlightedIndex(-1);
                                                setTimeout(() => qtyInputRef.current?.focus(), 150);
                                            }
                                        } else if (!searchQuery || searchQuery.trim() === '') {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setIsCustomerModalOpen(true);
                                        }
                                        return;
                                    }

                                    if (!showSearchDropdown || !searchQuery) return;
                                    const maxIndex = Math.min(filteredProducts.length - 1, 4);

                                    if (e.key === 'ArrowDown') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setHighlightedIndex(prev => (prev < maxIndex ? prev + 1 : 0));
                                        return;
                                    }
                                    if (e.key === 'ArrowUp') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setHighlightedIndex(prev => (prev > 0 ? prev - 1 : maxIndex));
                                        return;
                                    }
                                }}
                                className={`w-full pl-14 pr-6 py-2.5 border rounded-2xl text-sm font-bold outline-none transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-white focus:bg-white/[0.08] focus:ring-1 focus:ring-indigo-500/30' : 'bg-slate-50 border-slate-200 focus:bg-white focus:ring-1 focus:ring-indigo-500/30'}`}
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                <span className={`text-[10px] font-black px-2 py-1 rounded-md ${isDarkMode ? 'bg-white/5 text-slate-500' : 'bg-white text-slate-400 border'}`}>F1</span>
                                <Scan size={18} className="text-indigo-500 animate-pulse" />
                            </div>
                            
                            {/* Search Dropdown */}
                            {showSearchDropdown && searchQuery && filteredProducts.length > 0 && (
                                <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl border shadow-xl z-50 max-h-64 overflow-y-auto ${isDarkMode ? 'bg-[#0c0d10] border-white/10' : 'bg-white border-slate-200'}`}>
                                    {filteredProducts.slice(0, 5).map((product, index) => (
                                        <div
                                            key={product.id}
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                // Open product detail popup instead of direct add
                                                setProductDetailModal({
                                                    isOpen: true,
                                                    product,
                                                    quantity: 1,
                                                    discountPercentage: 0,
                                                    discountAmount: 0
                                                });
                                                setShowSearchDropdown(false);
                                                setHighlightedIndex(-1);
                                                // Focus qty input after modal opens
                                                setTimeout(() => qtyInputRef.current?.focus(), 100);
                                            }}
                                            className={`flex items-center gap-3 p-3 cursor-pointer transition-all ${
                                                highlightedIndex === index 
                                                    ? (isDarkMode ? 'bg-indigo-500/20' : 'bg-indigo-50') 
                                                    : (isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50')
                                            } ${index === 0 ? 'rounded-t-2xl' : ''} ${index === Math.min(filteredProducts.length - 1, 4) ? 'rounded-b-2xl' : ''}`}
                                        >
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                                                <Package size={16} className="text-indigo-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm font-bold truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{product.name}</p>
                                                <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>SKU: {product.sku}</p>
                                            </div>
                                            <p className="text-sm font-black text-indigo-500">{formatCurrency(product.price)}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setIsShortcutsModalOpen(true)}
                                title="Keyboard Shortcuts"
                                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${isDarkMode ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-indigo-600' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-indigo-600 hover:text-white'}`}
                            >
                                <HelpCircle size={18} />
                            </button>
                            {!isFullscreen && (
                                <button
                                    onClick={toggleFullscreen}
                                    title="Enter Fullscreen"
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${isDarkMode ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-indigo-600' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-indigo-600 hover:text-white'}`}
                                >
                                    <Maximize2 size={18} />
                                </button>
                            )}
                            <button onClick={() => navigate('/dashboard')} className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all hover:bg-rose-500 hover:text-white ${isDarkMode ? 'bg-rose-500/10 border-rose-500/20 text-rose-50' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
                                <X size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                        <button
                            onClick={() => setSelectedCategory('All')}
                            className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedCategory === 'All' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : (isDarkMode ? 'bg-white/5 text-slate-500 hover:text-white' : 'bg-white border border-slate-100 text-slate-400 hover:border-indigo-100 hover:text-indigo-600')}`}
                        >
                            All
                        </button>
                        {categories?.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.name)}
                                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${selectedCategory === cat.name ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : (isDarkMode ? 'bg-white/5 text-slate-500 hover:text-white' : 'bg-white border border-slate-100 text-slate-400 hover:border-indigo-100 hover:text-indigo-600')}`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-3 custom-scrollbar">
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
                                            <p className={`text-xs font-black italic tracking-tighter truncate ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>{formatCurrency(product.price)}</p>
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

            {/* Checkout Modal */}
            <Modal
                isOpen={isCheckoutModalOpen}
                onClose={() => setIsCheckoutModalOpen(false)}
                title="Complete Transaction"
                dark={isDarkMode}
                onSubmit={confirmPayment}
                noScroll={true}
                footer={
                    <div className="flex flex-col gap-2 w-full">
                        <button 
                            type="submit" 
                            disabled={createInvoiceMutation.isPending}
                            className="bg-indigo-600 text-white py-4 rounded-[20px] font-black text-sm uppercase italic tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-3"
                        >
                            {createInvoiceMutation.isPending ? <CircularProgress size={18} color="inherit" /> : 'Confirm & Collect'}
                        </button>
                    </div>
                }
            >
                <div className="space-y-4 py-2">
                    <div className="text-center">
                        <p className={`text-[9px] font-black uppercase tracking-[0.3em] mb-1 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                            {appliedCredit > 0 ? 'Remaining Due' : 'Amount Payable'}
                        </p>
                        <h2 className="text-4xl font-black italic tracking-tighter text-indigo-500">{formatCurrency(remainingDue)}</h2>
                        {appliedCredit > 0 && (
                            <p className="text-[8px] font-bold text-amber-500 mt-1 uppercase tracking-wider">
                                (Store Credit of {formatCurrency(appliedCredit)} Applied to original {formatCurrency(grandTotal)})
                            </p>
                        )}
                    </div>

                    {selectedCustomer && (selectedCustomer.creditBalance || 0) > 0 && (
                        <div className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-slate-50 border-slate-100 shadow-sm'}`}>
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    id="apply-credit-checkbox"
                                    checked={applyStoreCredit}
                                    onChange={(e) => setApplyStoreCredit(e.target.checked)}
                                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500/50 cursor-pointer"
                                />
                                <label htmlFor="apply-credit-checkbox" className="cursor-pointer text-left">
                                    <p className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                                        Apply Customer Credit
                                    </p>
                                    <p className={`text-[8px] font-bold ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
                                        Available balance: {formatCurrency(selectedCustomer.creditBalance)}
                                    </p>
                                </label>
                            </div>
                            {applyStoreCredit && (
                                <span className="text-xs font-black italic text-amber-500">
                                    -{formatCurrency(appliedCredit)}
                                </span>
                            )}
                        </div>
                    )}

                    {/* Keyboard hint */}
                    {checkoutFocusSection === 'PAYMENT_METHOD' && (
                        <p className={`text-[9px] font-bold text-center tracking-widest uppercase mb-1 ${isDarkMode ? 'text-indigo-400/60' : 'text-indigo-400'}`}>
                            ← → to switch &nbsp;·&nbsp; Enter to confirm
                        </p>
                    )}
                    <div className="grid grid-cols-3 gap-3">
                        <button 
                            type="button"
                            onClick={() => { setPaymentMethod('CASH'); setCheckoutFocusSection('PAYMENT_METHOD'); }}
                            className={`p-3 rounded-[16px] border flex flex-col items-center justify-center gap-2 transition-all ${
                                paymentMethod === 'CASH'
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xl shadow-emerald-600/20'
                                    : (isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10' : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-white hover:border-emerald-200')
                            } ${checkoutFocusSection === 'PAYMENT_METHOD' && paymentMethod === 'CASH' ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-transparent' : ''}`}
                        >
                            <DollarSign size={20} />
                            <span className="text-[9px] font-black uppercase tracking-widest">Cash</span>
                        </button>
                        <button 
                            type="button"
                            onClick={() => { setPaymentMethod('CARD'); setCheckoutFocusSection('PAYMENT_METHOD'); }}
                            className={`p-3 rounded-[16px] border flex flex-col items-center justify-center gap-2 transition-all ${
                                paymentMethod === 'CARD'
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-600/20'
                                    : (isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10' : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-white hover:border-indigo-200')
                            } ${checkoutFocusSection === 'PAYMENT_METHOD' && paymentMethod === 'CARD' ? 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-transparent' : ''}`}
                        >
                            <CreditCard size={20} />
                            <span className="text-[9px] font-black uppercase tracking-widest">Card</span>
                        </button>
                        <button 
                            type="button"
                            disabled={!selectedCustomer || (selectedCustomer.creditBalance || 0) < grandTotal}
                            onClick={() => { setPaymentMethod('CUSTOMER_CREDIT'); setCheckoutFocusSection('PAYMENT_METHOD'); }}
                            className={`p-3 rounded-[16px] border flex flex-col items-center justify-center gap-2 transition-all ${
                                paymentMethod === 'CUSTOMER_CREDIT' 
                                    ? 'bg-amber-600 text-white border-amber-600 shadow-xl shadow-amber-600/20' 
                                    : (!selectedCustomer || (selectedCustomer.creditBalance || 0) < grandTotal)
                                        ? 'opacity-40 cursor-not-allowed bg-transparent border-white/5 text-slate-600'
                                        : (isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10' : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-white hover:border-amber-200')
                            } ${checkoutFocusSection === 'PAYMENT_METHOD' && paymentMethod === 'CUSTOMER_CREDIT' ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-transparent' : ''}`}
                        >
                            <Zap size={20} />
                            <span className="text-[9px] font-black uppercase tracking-widest">Credit</span>
                            <span className="text-[8px] font-bold text-amber-500">
                                {selectedCustomer ? formatCurrency(selectedCustomer.creditBalance || 0) : '0.00'}
                            </span>
                        </button>
                    </div>

                    {paymentMethod === 'CASH' && (
                        <div className="space-y-4 animate-in slide-in-from-top-4 duration-300">
                            {/* Quick Cash buttons */}
                            <div>
                                {checkoutFocusSection === 'QUICK_CASH' && (
                                    <p className={`text-[8px] font-bold text-center tracking-widest uppercase mb-1.5 ${isDarkMode ? 'text-indigo-400/60' : 'text-indigo-400'}`}>
                                        ← → switch &nbsp;·&nbsp; ↑ back &nbsp;·&nbsp; ↓/Enter cash
                                    </p>
                                )}
                                <div className="flex gap-1.5 justify-center">
                                    {[500, 1000, 2000, 5000].map((amt, idx) => (
                                        <button 
                                            key={amt}
                                            type="button"
                                            onClick={() => { quickCash(amt); setCheckoutFocusSection('CASH_INPUT'); setHighlightedQuickCashIndex(-1); setTimeout(() => cashInputRef.current?.focus(), 30); }}
                                            className={`px-3 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-wider transition-all ${
                                                highlightedQuickCashIndex === idx
                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md scale-105'
                                                    : (isDarkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-slate-50 border-slate-200 hover:bg-white shadow-sm')
                                            }`}
                                        >
                                            {amt}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => { setCashAmount(grandTotal.toString()); setCheckoutFocusSection('CASH_INPUT'); setTimeout(() => cashInputRef.current?.focus(), 30); }}
                                        className={`px-3 py-1.5 rounded-lg border text-[9px] font-black uppercase tracking-wider transition-all ${isDarkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-slate-50 border-slate-200 hover:bg-white shadow-sm'}`}
                                    >
                                        Exact
                                    </button>
                                </div>
                            </div>
                            {/* Cash Input */}
                            {checkoutFocusSection === 'CASH_INPUT' && (
                                <p className={`text-[8px] font-bold text-center tracking-widest uppercase -mb-1.5 ${isDarkMode ? 'text-indigo-400/60' : 'text-indigo-400'}`}>
                                    ↑ back &nbsp;·&nbsp; Enter confirm
                                </p>
                            )}
                            <Input 
                                ref={cashInputRef}
                                dark={isDarkMode}
                                label="Cash Received"
                                type="number"
                                value={cashAmount}
                                onChange={(e) => setCashAmount(e.target.value)}
                                onFocus={() => setCheckoutFocusSection('CASH_INPUT')}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        confirmPayment();
                                    }
                                }}
                                placeholder="Enter amount..."
                                className="py-2.5 px-4"
                            />
                            {Number(cashAmount) > remainingDue && (
                                <div className="space-y-4">
                                    {/* Summary box — always green for walk-in, toggles for regular */}
                                    <div className={`text-center p-4 rounded-2xl border transition-all ${
                                        selectedCustomer?.customerType === 'WALK_IN'
                                            ? 'bg-emerald-500/10 border-emerald-500/20'
                                            : (keepExcessAsCredit ? 'bg-amber-500/10 border-amber-500/20' : 'bg-emerald-500/10 border-emerald-500/20')
                                    }`}>
                                        <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                                            selectedCustomer?.customerType === 'WALK_IN'
                                                ? 'text-emerald-500'
                                                : (keepExcessAsCredit ? 'text-amber-500' : 'text-emerald-500')
                                        }`}>
                                            {(selectedCustomer?.customerType !== 'WALK_IN' && keepExcessAsCredit)
                                                ? 'Excess Stored as Credit'
                                                : 'Change to Return'}
                                        </p>
                                        <p className={`text-2xl font-black italic tracking-tighter ${
                                            selectedCustomer?.customerType === 'WALK_IN'
                                                ? 'text-emerald-500'
                                                : (keepExcessAsCredit ? 'text-amber-500' : 'text-emerald-500')
                                        }`}>{formatCurrency(Number(cashAmount) - remainingDue)}</p>
                                        <p className={`text-[10px] font-bold mt-1 ${
                                            selectedCustomer?.customerType === 'WALK_IN'
                                                ? 'text-emerald-400/80'
                                                : (keepExcessAsCredit ? 'text-amber-400/80' : 'text-emerald-400/80')
                                        }`}>
                                            {(selectedCustomer?.customerType !== 'WALK_IN' && keepExcessAsCredit)
                                                ? `Excess payment of ${formatCurrency(Number(cashAmount) - remainingDue)} will be added to Customer Credit.`
                                                : `Cashier must physically return ${formatCurrency(Number(cashAmount) - remainingDue)} change.`
                                            }
                                        </p>
                                    </div>

                                    {/* Walk-In notice — shown instead of the 2-button choice */}
                                    {selectedCustomer?.customerType === 'WALK_IN' && (
                                        <div className={`flex items-start gap-3 p-3 rounded-xl border ${
                                            isDarkMode
                                                ? 'bg-sky-500/5 border-sky-500/20 text-sky-400'
                                                : 'bg-sky-50 border-sky-200 text-sky-600'
                                        }`}>
                                            <span className="text-sm mt-0.5 shrink-0">ℹ️</span>
                                            <p className="text-[10px] font-bold leading-relaxed">
                                                Walk-In customers cannot store credit. Change must be physically returned to the customer.
                                            </p>
                                        </div>
                                    )}

                                    {/* Choice buttons — only for REGULAR customers */}
                                    {selectedCustomer?.customerType !== 'WALK_IN' && (
                                        <div className="grid grid-cols-2 gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setKeepExcessAsCredit(false)}
                                                className={`p-2.5 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
                                                    !keepExcessAsCredit
                                                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md font-black'
                                                        : (isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-white hover:border-emerald-200')
                                                }`}
                                            >
                                                <span className="text-[9px] font-black uppercase tracking-widest">Return Change</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setKeepExcessAsCredit(true)}
                                                className={`p-2.5 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${
                                                    keepExcessAsCredit
                                                        ? 'bg-amber-600 text-white border-amber-600 shadow-md font-black'
                                                        : (isDarkMode ? 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-white hover:border-amber-200')
                                                }`}
                                            >
                                                <span className="text-[9px] font-black uppercase tracking-widest">Keep as Credit</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Modal>

            {/* Success Modal */}
            <Modal
                isOpen={isSuccessModalOpen}
                onClose={() => {
                    setIsSuccessModalOpen(false);
                    // Reset to default walk-in for the next transaction
                    localStorage.removeItem('pos_selected_customer');
                    setCart([]);
                    setInvoiceDiscount(0);
                    setCashAmount('');
                    setLastTransaction(null);
                    walkInService.getDefaultWalkIn()
                        .then(c => setSelectedCustomer(c))
                        .catch(() => setSelectedCustomer(null));
                }}
                title="Transaction Complete"
                dark={isDarkMode}
                noScroll={true}
                footer={
                    <div className="flex flex-col gap-2">
                        {invoicePaidStatus !== 'PAID' && (
                            <button
                                onClick={() => updateInvoiceStatusMutation.mutate({
                                    id: lastTransaction?.id || lastTransaction?.invoiceId,
                                    amountPaid: remainingDue > 0 ? (paymentMethod === 'CASH' ? (keepExcessAsCredit ? Number(cashAmount) : remainingDue) : remainingDue) : 0,
                                    creditApplied: appliedCredit,
                                    paymentMethod: remainingDue > 0 ? paymentMethod : 'CUSTOMER_CREDIT'
                                })}
                                disabled={updateInvoiceStatusMutation.isPending}
                                className={`w-full py-3.5 rounded-[16px] font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 flex items-center justify-center gap-2 transition-all ${
                                    isDarkMode
                                        ? 'bg-emerald-600/90 text-white hover:bg-emerald-500 shadow-emerald-600/20'
                                        : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-emerald-500/20'
                                }`}
                            >
                                {updateInvoiceStatusMutation.isPending ? (
                                    <CircularProgress size={16} color="inherit" />
                                ) : (
                                    <><CheckCircle2 size={14} /> Mark as Paid</>
                                )}
                            </button>
                        )}
                        <button
                            onClick={() => {
                                setIsSuccessModalOpen(false);
                                // Reset to default walk-in for the next transaction
                                localStorage.removeItem('pos_selected_customer');
                                setCart([]);
                                setInvoiceDiscount(0);
                                setCashAmount('');
                                setLastTransaction(null);
                                walkInService.getDefaultWalkIn()
                                    .then(c => setSelectedCustomer(c))
                                    .catch(() => setSelectedCustomer(null));
                            }}
                            className="w-full bg-indigo-600 text-white py-3.5 rounded-[16px] font-black text-xs uppercase tracking-widest hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-2"
                        >
                            <Zap size={14} /> New Transaction
                        </button>
                        <button 
                            onClick={async () => {
                                const id = lastTransaction?.id || lastTransaction?.invoiceId;
                                if (id) {
                                    try {
                                        await invoiceService.printPdf(id);
                                    } catch (err) {
                                        toast.error("Failed to generate printable receipt");
                                    }
                                } else {
                                    toast.error("No transaction found to print");
                                }
                            }}
                            className={`w-full py-2.5 rounded-[14px] font-black text-[9px] uppercase tracking-widest border transition-all ${isDarkMode ? 'bg-white/5 border-white/5 text-slate-500 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-indigo-600'}`}
                        >
                            <Printer size={12} className="inline mr-1.5" /> Print Last Receipt
                        </button>
                    </div>
                }
            >
                <div className="text-center py-2 space-y-4">
                    <div className="relative">
                        <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center mx-auto relative z-10">
                            <CheckCircle2 size={28} className="text-emerald-500" />
                        </div>
                    </div>
                    
                    <div>
                        <p className={`text-[8px] font-black uppercase tracking-[0.3em] mb-0.5 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>Invoice Generated</p>
                        <h3 className="text-lg font-black italic uppercase tracking-tighter">#{lastTransaction?.invoiceNumber}</h3>
                    </div>
 
                    {lastTransaction?.change > 0 && (
                        lastTransaction.keepExcessAsCredit ? (
                            <div className={`p-3 rounded-2xl border ${isDarkMode ? 'bg-amber-500/5 border-amber-500/10' : 'bg-amber-50 border-amber-100'}`}>
                                <p className="text-[9px] font-black uppercase tracking-widest text-amber-500 mb-0.5">Excess Stored as Credit</p>
                                <p className="text-2xl font-black italic tracking-tighter text-amber-600">{formatCurrency(lastTransaction.change)}</p>
                            </div>
                        ) : (
                            <div className={`p-3 rounded-2xl border ${isDarkMode ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-emerald-50 border-emerald-100'}`}>
                                <p className="text-[9px] font-black uppercase tracking-widest text-emerald-500 mb-0.5">Return Change to Customer</p>
                                <p className="text-2xl font-black italic tracking-tighter text-emerald-600">{formatCurrency(lastTransaction.change)}</p>
                            </div>
                        )
                    )}
                    {paymentMethod === 'CUSTOMER_CREDIT' && lastTransaction?.customer && (
                        <div className={`p-3 rounded-2xl border ${isDarkMode ? 'bg-amber-500/5 border-amber-500/10' : 'bg-amber-50 border-amber-100'}`}>
                            <p className="text-[9px] font-black uppercase tracking-widest text-amber-500 mb-0.5">Remaining Customer Credit</p>
                            <p className="text-2xl font-black italic tracking-tighter text-amber-600">
                                {formatCurrency(lastTransaction.customer.creditBalance || 0)}
                            </p>
                        </div>
                    )}
 
                    <div className={`p-3.5 rounded-2xl border text-left space-y-1.5 ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                        <div className="flex justify-between text-xs">
                            <span className={isDarkMode ? 'text-slate-500' : 'text-slate-400'}>Grand Total</span>
                            <span className="font-bold">{formatCurrency(lastTransaction?.totalAmount || grandTotal)}</span>
                        </div>
                        {lastTransaction?.creditApplied > 0 && (
                            <div className="flex justify-between text-xs text-amber-500 font-bold">
                                <span>Store Credit Applied</span>
                                <span>-{formatCurrency(lastTransaction.creditApplied)}</span>
                            </div>
                        )}
                        {lastTransaction?.amountPaid > 0 && (
                            <div className="flex justify-between text-xs">
                                <span>Paid via {lastTransaction?.paymentMethod || paymentMethod}</span>
                                <span className="font-bold">{formatCurrency(lastTransaction.amountPaid)}</span>
                            </div>
                        )}
                        {lastTransaction?.customer?.creditBalance !== undefined && (
                            <div className="flex justify-between text-xs border-t pt-2 border-dashed border-slate-500/20">
                                <span className={isDarkMode ? 'text-slate-500' : 'text-slate-400'}>Remaining Credit</span>
                                <span className="font-bold text-amber-500">{formatCurrency(lastTransaction.customer.creditBalance)}</span>
                            </div>
                        )}
                    </div>
                </div>
            </Modal>

            {/* Product Detail Modal */}
            <Modal
                isOpen={productDetailModal.isOpen}
                onClose={cancelProductDetail}
                title="Add Product"
                dark={isDarkMode}
                noScroll={true}
                footer={
                    <div className="flex gap-2">
                        <button
                            onClick={cancelProductDetail}
                            className={`flex-1 py-2.5 rounded-xl font-bold text-xs transition-all ${isDarkMode ? 'bg-white/5 text-slate-400 hover:bg-white/10' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={confirmProductDetail}
                            className="flex-1 py-2.5 rounded-xl font-bold text-xs bg-indigo-600 text-white hover:bg-indigo-500 transition-all"
                        >
                            Add to Cart
                        </button>
                    </div>
                }
            >
                <div className="py-2 space-y-3">
                    {productDetailModal.product && (
                        <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-50'}`}>
                            <p className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{productDetailModal.product.name}</p>
                            <p className="text-indigo-500 font-black">{formatCurrency(productDetailModal.product.price)}</p>
                            <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>Stock: {productDetailModal.product.availableStock}</p>
                        </div>
                    )}
                    
                    <Input
                        ref={qtyInputRef}
                        dark={isDarkMode}
                        label="Quantity"
                        type="number"
                        min="1"
                        value={productDetailModal.quantity}
                        onChange={(e) => setProductDetailModal(prev => ({ ...prev, quantity: Math.max(1, parseInt(e.target.value) || 1) }))}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                e.stopPropagation();
                                discountPctInputRef.current?.focus();
                            }
                        }}
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            ref={discountPctInputRef}
                            dark={isDarkMode}
                            label="Discount %"
                            type="number"
                            min="0"
                            max="100"
                            value={productDetailModal.discountPercentage}
                            onChange={(e) => setProductDetailModal(prev => ({ ...prev, discountPercentage: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)) }))}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    discountAmtInputRef.current?.focus();
                                }
                            }}
                        />
                        <Input
                            ref={discountAmtInputRef}
                            dark={isDarkMode}
                            label="Discount Amount"
                            type="number"
                            min="0"
                            value={productDetailModal.discountAmount}
                            onChange={(e) => setProductDetailModal(prev => ({ ...prev, discountAmount: Math.max(0, parseFloat(e.target.value) || 0) }))}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    confirmProductDetail();
                                }
                            }}
                        />
                    </div>
                    
                    {productDetailModal.product && (
                        <div className={`p-3 rounded-lg text-center ${isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-50'}`}>
                            <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>Line Total</p>
                            <p className="text-xl font-black text-emerald-500">
                                {formatCurrency(
                                    (productDetailModal.product.price * productDetailModal.quantity) - 
                                    ((productDetailModal.product.price * productDetailModal.quantity) * (productDetailModal.discountPercentage / 100)) - 
                                    productDetailModal.discountAmount
                                )}
                            </p>
                        </div>
                    )}
                </div>
            </Modal>

            {/* Customer Modal */}
            <Modal
                isOpen={isCustomerModalOpen}
                onClose={() => {
                    setIsCustomerModalOpen(false);
                    setTimeout(() => manualDiscountInputRef.current?.focus(), 150);
                }}
                title="Select Customer"
                dark={isDarkMode}
                noScroll={true}
            >
                <div className="py-2 space-y-2.5">
                    {/* Customer Search */}
                    <div className="relative">
                        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`} size={18} />
                        <input
                            ref={customerSearchInputRef}
                            type="text"
                            placeholder="Search customers..."
                            value={customerSearchQuery}
                            onChange={(e) => {
                                setCustomerSearchQuery(e.target.value);
                                setShowCustomerDropdown(e.target.value.length > 0);
                                setHighlightedCustomerIndex(-1);
                            }}
                            onFocus={() => setShowCustomerDropdown(customerSearchQuery.length > 0)}
                            onBlur={() => setTimeout(() => setShowCustomerDropdown(false), 200)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if (showCustomerDropdown && customerSearchQuery) {
                                        const customer = highlightedCustomerIndex >= 0
                                            ? filteredCustomers[highlightedCustomerIndex]
                                            : filteredCustomers[0];
                                        if (customer) {
                                            handleCustomerSelect(customer);
                                            setShowCustomerDropdown(false);
                                            setCustomerSearchQuery('');
                                            setHighlightedCustomerIndex(-1);
                                        } else {
                                            // No customer found, toggle Quick Add and focus
                                            setNewCustomer({ 
                                                name: customerSearchQuery, 
                                                phone: '', 
                                                email: '' 
                                            });
                                            setIsQuickAddMode(true);
                                            setShowCustomerDropdown(false);
                                            setTimeout(() => phoneInputRef.current?.focus(), 150);
                                        }
                                    } else {
                                        // Empty query, close the modal and focus manual discount
                                        setIsCustomerModalOpen(false);
                                        setTimeout(() => manualDiscountInputRef.current?.focus(), 150);
                                    }
                                }
                            }}
                            className={`w-full pl-12 pr-4 py-3 rounded-xl text-sm font-bold outline-none transition-all ${isDarkMode ? 'bg-white/5 border border-white/10 text-white focus:bg-white/[0.08]' : 'bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white'}`}
                        />
                        
                        {/* Customer Search Dropdown */}
                        {showCustomerDropdown && customerSearchQuery && (
                            <div className={`absolute top-full left-0 right-0 mt-2 rounded-2xl border shadow-xl z-50 max-h-48 overflow-y-auto ${isDarkMode ? 'bg-[#0c0d10] border-white/10' : 'bg-white border-slate-200'}`}>
                                {filteredCustomers.length > 0 ? (
                                    filteredCustomers.map((customer, index) => (
                                        <div
                                            key={customer.id}
                                            onMouseDown={(e) => {
                                                e.preventDefault();
                                                handleCustomerSelect(customer);
                                                setShowCustomerDropdown(false);
                                                setCustomerSearchQuery('');
                                            }}
                                            className={`flex items-center gap-3 p-3 cursor-pointer transition-all ${
                                                highlightedCustomerIndex === index
                                                    ? (isDarkMode ? 'bg-indigo-500/20' : 'bg-indigo-50')
                                                    : (isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50')
                                            } ${index === 0 ? 'rounded-t-2xl' : ''} ${index === filteredCustomers.length - 1 ? 'rounded-b-2xl' : ''}`}
                                        >
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}>
                                                <User size={16} className="text-indigo-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{customer.name}</p>
                                                <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>{customer.phone || 'No phone'}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className={`p-4 text-center ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                        <p className="text-sm">No customers found</p>
                                        <p className="text-xs mt-1">Try a different search or add new</p>
                                    </div>
                                )}
                                
                                {/* Add New Customer Option */}
                                <div
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        setNewCustomer({ 
                                            name: customerSearchQuery, 
                                            phone: '', 
                                            email: '' 
                                        });
                                        setIsQuickAddMode(true);
                                        setShowCustomerDropdown(false);
                                        if (customerSearchQuery) {
                                            setTimeout(() => phoneInputRef.current?.focus(), 100);
                                        } else {
                                            setTimeout(() => newCustomerNameInputRef.current?.focus(), 100);
                                        }
                                    }}
                                    className={`flex items-center gap-3 p-3 cursor-pointer transition-all border-t ${isDarkMode ? 'border-white/10 hover:bg-emerald-500/10' : 'border-slate-100 hover:bg-emerald-50'} ${filteredCustomers.length === 0 ? 'rounded-t-2xl' : ''} rounded-b-2xl`}
                                >
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-100'}`}>
                                        <Plus size={16} className="text-emerald-500" />
                                    </div>
                                    <div className="flex-1">
                                        <p className={`text-sm font-bold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>Add New Customer</p>
                                        <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                            {customerSearchQuery ? `Create "${customerSearchQuery}"` : 'Create new customer'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quick Add / Walk-In Buttons */}
                    <button
                        onClick={() => setIsQuickAddMode(!isQuickAddMode)}
                        className={`w-full py-2.5 rounded-lg border-2 border-dashed flex items-center justify-center gap-2 font-black text-[9px] uppercase tracking-wider transition-all ${isQuickAddMode ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : 'bg-indigo-500/5 border-indigo-500/20 text-indigo-500 hover:bg-indigo-500/10'}`}
                    >
                        {isQuickAddMode ? <X size={14} /> : <UserPlus size={14} />}
                        {isQuickAddMode ? 'Cancel' : 'Quick Add Customer'}
                    </button>

                    <button
                        onClick={() => createWalkInMutation.mutate()}
                        disabled={createWalkInMutation.isPending}
                        className={`w-full py-2.5 rounded-lg border-2 border-dashed flex items-center justify-center gap-2 font-black text-[9px] uppercase tracking-wider transition-all ${isDarkMode ? 'bg-amber-500/5 border-amber-500/20 text-amber-500 hover:bg-amber-500/10' : 'bg-amber-50 border-amber-200 text-amber-600 hover:bg-amber-100'}`}
                    >
                        {createWalkInMutation.isPending ? <CircularProgress size={14} /> : <Users size={14} />}
                        Quick Walk-In
                    </button>

                    {/* Quick Add Form */}
                    {isQuickAddMode && (
                        <form onSubmit={handleQuickAddCustomer} className={`p-3 rounded-xl space-y-3 border animate-in slide-in-from-top-4 duration-300 ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'}`}>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-[8px] font-black uppercase tracking-widest opacity-40 ml-1">Full Name</label>
                                    <input 
                                        ref={newCustomerNameInputRef}
                                        autoFocus
                                        value={newCustomer.name}
                                        onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                phoneInputRef.current?.focus();
                                            }
                                        }}
                                        placeholder="Enter name"
                                        className={`w-full px-3 py-2 rounded-lg text-xs font-bold outline-none border ${isDarkMode ? 'bg-black/20 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className={`block text-[8px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Phone</label>
                                    <input 
                                        ref={phoneInputRef}
                                        value={newCustomer.phone}
                                        onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleQuickAddCustomer(e);
                                            }
                                        }}
                                        placeholder="07XXXXXXXX"
                                        className={`w-full px-3 py-2 rounded-lg text-xs font-bold outline-none border ${isDarkMode ? 'bg-black/20 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}
                                    />
                                </div>
                            </div>
                            <button 
                                type="submit"
                                disabled={createCustomerMutation.isPending}
                                className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-black text-[9px] uppercase tracking-wider hover:bg-indigo-500 transition-all flex items-center justify-center gap-2"
                            >
                                {createCustomerMutation.isPending ? <CircularProgress size={14} color="inherit" /> : <><Plus size={14} /> Create & Select</>}
                            </button>
                        </form>
                    )}

                    {/* Existing Customers List */}
                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto custom-scrollbar pr-1">
                        {customers?.map(cust => (
                            <button 
                                key={cust.id}
                                onClick={() => handleCustomerSelect(cust)}
                                className={`w-full p-2.5 rounded-lg text-left flex items-center justify-between transition-all ${selectedCustomer?.id === cust.id ? 'bg-indigo-600 text-white shadow-md' : (isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-50 hover:bg-slate-100')}`}
                            >
                                <div>
                                    <p className="font-black uppercase text-[11px]">{cust.name}</p>
                                    <p className={`text-[8px] font-bold tracking-wider ${selectedCustomer?.id === cust.id ? 'text-indigo-100' : 'text-slate-500'}`}>{cust.phone}</p>
                                </div>
                                {selectedCustomer?.id === cust.id && <Zap size={12} />}
                            </button>
                        ))}
                    </div>
                </div>
            </Modal>

            {/* Shortcuts Help Modal */}
            <Modal
                isOpen={isShortcutsModalOpen}
                onClose={() => setIsShortcutsModalOpen(false)}
                title="Keyboard Shortcuts Guide"
                dark={isDarkMode}
            >
                <div className="py-4 space-y-6">
                    <p className={`text-xs font-bold leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        Use these keyboard shortcuts to navigate and complete actions quickly without touching the mouse.
                    </p>

                    <div className="space-y-4">
                        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-3">Global Commands</h4>
                            <div className="space-y-2.5">
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Focus Product Search Bar</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>F1</kbd>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Open Customer Modal</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>F2</kbd>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Checkout (Complete Sale)</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>F12</kbd>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Close Popup / Dropdown</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>Esc</kbd>
                                </div>
                            </div>
                        </div>

                        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-3">Product Search & Dropdown</h4>
                            <div className="space-y-2.5">
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Navigate Dropdown Items</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>↓ / ↑</kbd>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Open Highlighted Product Detail</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>Enter</kbd>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Jump to Cart Customization (when search is empty)</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>Enter</kbd>
                                </div>
                            </div>
                        </div>

                        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-3">Form & Input Fields</h4>
                            <div className="space-y-2.5">
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Move to Next Field (Quantity → Disc% → Disc Amount)</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>Enter</kbd>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Confirm Product Add (on final field)</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>Enter</kbd>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>Confirm Payment (on Cash Received)</span>
                                    <kbd className={`px-2.5 py-1 rounded-lg border text-[10px] font-black font-mono shadow-sm ${isDarkMode ? 'bg-[#0c0d10] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-700'}`}>Enter</kbd>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>


        </div>
    );
};

export default POSPage;
