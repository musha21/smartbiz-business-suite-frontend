import { create } from 'zustand';

export const useCartStore = create((set, get) => ({
    items: [],
    customerId: null,

    // Actions
    setCustomerId: (id) => set({ customerId: id }),

    addItem: (product) => {
        const { items } = get();
        const existingItem = items.find(i => i.productId === product.id);

        if (existingItem) {
            get().updateQuantity(product.id, existingItem.quantity + 1);
        } else {
            set({
                items: [...items, {
                    productId: product.id,
                    name: product.name,
                    unitPrice: product.price || 0,
                    quantity: 1,
                    discountPercentage: 0,
                    discountAmount: 0,
                }]
            });
        }
    },

    removeItem: (productId) => {
        set({ items: get().items.filter(i => i.productId !== productId) });
    },

    updateQuantity: (productId, quantity) => {
        set({
            items: get().items.map(item =>
                item.productId === productId
                    ? { ...item, quantity: Math.max(1, quantity) }
                    : item
            )
        });
    },

    updateDiscount: (productId, { percentage, amount }) => {
        set({
            items: get().items.map(item => {
                if (item.productId === productId) {
                    return {
                        ...item,
                        discountPercentage: percentage !== undefined ? percentage : item.discountPercentage,
                        discountAmount: amount !== undefined ? amount : item.discountAmount
                    };
                }
                return item;
            })
        });
    },

    clearCart: () => set({ items: [], customerId: null }),

    // Helpers for calculations
    getCalculations: () => {
        const { items } = get();

        const subtotal = items.reduce((acc, item) => acc + (item.unitPrice * item.quantity), 0);

        const totalDiscount = items.reduce((acc, item) => {
            const lineSubtotal = item.unitPrice * item.quantity;
            const percentageDiscount = (lineSubtotal * (item.discountPercentage / 100));
            const flatDiscount = Number(item.discountAmount) || 0;
            return acc + percentageDiscount + flatDiscount;
        }, 0);

        const grandTotal = Math.max(0, subtotal - totalDiscount);

        return {
            subtotal,
            totalDiscount,
            grandTotal
        };
    }
}));
