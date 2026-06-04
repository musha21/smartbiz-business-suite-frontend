import { 
    Building2, 
    Package, 
    Truck, 
    Receipt, 
    BarChart3, 
    CheckCircle2 
} from 'lucide-react';

export const onboardingSteps = [
    {
        id: 'welcome',
        title: 'Welcome to SmartBiz!',
        description: 'Your complete business management platform. Let\'s take a quick tour of what you can do.',
        icon: Building2,
        color: 'indigo',
        content: [
            'Manage your products and inventory',
            'Create purchase orders from suppliers',
            'Generate invoices for customers',
            'Track sales, expenses & profits',
            'All in one place!'
        ]
    },
    {
        id: 'setup',
        title: 'First Steps',
        description: 'Get started with these essential setup tasks:',
        icon: CheckCircle2,
        color: 'emerald',
        content: [
            'Complete your business profile',
            'Add your first products',
            'Create supplier records',
            'Default settings: Currency = Rs, Invoice Prefix = INV-'
        ]
    },
    {
        id: 'products',
        title: 'Products & Inventory',
        description: 'Manage your product catalog and stock levels:',
        icon: Package,
        color: 'blue',
        content: [
            'Add products with SKU, price & unit cost',
            'Track stock levels automatically',
            'Get low stock alerts',
            'View product sales history'
        ]
    },
    {
        id: 'purchase',
        title: 'Purchase Orders',
        description: 'Order from suppliers and receive goods:',
        icon: Truck,
        color: 'amber',
        content: [
            'Create purchase orders for suppliers',
            'Track order status (Draft → Sent → Received)',
            'Receive goods to update inventory',
            'Unit costs auto-update for COGS calculation'
        ]
    },
    {
        id: 'invoices',
        title: 'Sales & Invoices',
        description: 'Create and manage customer invoices:',
        icon: Receipt,
        color: 'violet',
        content: [
            'Create professional invoices',
            'Auto-numbering with INV- prefix',
            'Track payment status',
            'Send invoices via email or print'
        ]
    },
    {
        id: 'reports',
        title: 'Reports & Insights',
        description: 'Monitor your business performance:',
        icon: BarChart3,
        color: 'rose',
        content: [
            'Sales Report - Track revenue by period',
            'Expense Report - Monitor spending',
            'Profit/Loss - True COGS calculation',
            'Analytics Dashboard - Key metrics at a glance'
        ]
    },
    {
        id: 'complete',
        title: 'You\'re All Set!',
        description: 'You\'re ready to start managing your business.',
        icon: CheckCircle2,
        color: 'emerald',
        content: [
            'Need help? Click the Help button anytime',
            'Check Reports for business insights',
            'Create your first Purchase Order to stock up',
            'Start creating Invoices for customers'
        ]
    }
];

export const STORAGE_KEY = 'smartbiz_onboarding_seen';
