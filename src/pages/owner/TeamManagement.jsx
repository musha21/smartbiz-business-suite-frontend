import React, { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { staffApi } from '../../api/staffApi';
import { Shield, Users, Plus, Edit2, Trash2, CheckCircle2, X } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import { toast } from 'react-toastify';
import { CircularProgress } from '@mui/material';

const AVAILABLE_PERMISSIONS = [
    { id: 'POS_ACCESS', label: 'Point of Sale', desc: 'Process sales, open/close register, create invoices' },
    { id: 'INVENTORY_MANAGE', label: 'Manage Inventory', desc: 'Add, edit products, batches and stock levels' },
    { id: 'CUSTOMERS_MANAGE', label: 'Manage Customers', desc: 'Add, edit or delete customers' },
    { id: 'SUPPLIERS_MANAGE', label: 'Manage Suppliers', desc: 'Add, edit or delete suppliers' },
    { id: 'EXPENSES_MANAGE', label: 'Manage Expenses', desc: 'Log and edit business expenses' },
    { id: 'REPORTS_VIEW', label: 'View Reports', desc: 'Access analytics, invoices and financial reports' },
    { id: 'DASHBOARD_VIEW', label: 'View Dashboard', desc: 'See the business overview dashboard' },
];

export default function TeamManagement() {
    const { isDarkMode } = useTheme();
    const [activeTab, setActiveTab] = useState('staff');
    const [roles, setRoles] = useState([]);
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);

    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
    
    // Form States
    const [roleForm, setRoleForm] = useState({ id: null, name: '', permissions: [] });
    const [staffForm, setStaffForm] = useState({ id: null, name: '', username: '', password: '', roleId: '' });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [rolesRes, staffRes] = await Promise.all([
                staffApi.getRoles(),
                staffApi.getStaff()
            ]);
            setRoles(rolesRes || []);
            setStaff(staffRes || []);
        } catch (error) {
            toast.error('Failed to load team data');
        } finally {
            setLoading(false);
        }
    };

    // --- Role Handlers ---
    const handleOpenRoleModal = (role = null) => {
        if (role) {
            setRoleForm({ id: role.id, name: role.name, permissions: role.permissions || [] });
        } else {
            setRoleForm({ id: null, name: '', permissions: [] });
        }
        setIsRoleModalOpen(true);
    };

    const handleTogglePermission = (permId) => {
        setRoleForm(prev => {
            const has = prev.permissions.includes(permId);
            return {
                ...prev,
                permissions: has ? prev.permissions.filter(p => p !== permId) : [...prev.permissions, permId]
            };
        });
    };

    const handleSaveRole = async (e) => {
        e.preventDefault();
        if (!roleForm.name) return toast.error('Role name is required');
        
        try {
            setIsSaving(true);
            if (roleForm.id) {
                await staffApi.updateRole(roleForm.id, roleForm);
                toast.success('Role updated');
            } else {
                await staffApi.createRole(roleForm);
                toast.success('Role created');
            }
            setIsRoleModalOpen(false);
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save role');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteRole = async (id) => {
        if (!window.confirm('Are you sure you want to delete this role? Staff assigned to it will lose permissions.')) return;
        try {
            await staffApi.deleteRole(id);
            toast.success('Role deleted');
            fetchData();
        } catch (err) {
            toast.error('Failed to delete role');
        }
    };

    // --- Staff Handlers ---
    const handleOpenStaffModal = (member = null) => {
        if (member) {
            setStaffForm({ id: member.id, name: member.name, username: member.username, password: '', roleId: member.roleId || '' });
        } else {
            setStaffForm({ id: null, name: '', username: '', password: '', roleId: '' });
        }
        setIsStaffModalOpen(true);
    };

    const handleSaveStaff = async (e) => {
        e.preventDefault();
        if (!staffForm.name || !staffForm.username || (!staffForm.id && !staffForm.password)) {
            return toast.error('Please fill all required fields');
        }

        const payload = {
            ...staffForm,
            roleId: staffForm.roleId ? Number(staffForm.roleId) : null
        };

        try {
            setIsSaving(true);
            if (staffForm.id) {
                await staffApi.updateStaff(staffForm.id, payload);
                toast.success('Staff updated');
            } else {
                await staffApi.createStaff(payload);
                toast.success('Staff created');
            }
            setIsStaffModalOpen(false);
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save staff');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteStaff = async (id) => {
        if (!window.confirm('Are you sure you want to delete this staff member?')) return;
        try {
            await staffApi.deleteStaff(id);
            toast.success('Staff deleted');
            fetchData();
        } catch (err) {
            toast.error('Failed to delete staff');
        }
    };

    const cardClass = `rounded-2xl border ${isDarkMode ? 'bg-[#15161c] border-white/5' : 'bg-white border-slate-200'}`;
    const inputCls = `w-full px-4 py-3 rounded-xl text-sm font-medium outline-none transition-all border ${isDarkMode ? 'bg-white/5 border-white/10 text-white focus:border-indigo-500/50' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-indigo-300'}`;

    if (loading) {
        return <div className="flex justify-center p-20"><CircularProgress sx={{ color: '#6366f1' }} /></div>;
    }

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className={`text-2xl font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        Team Management
                    </h1>
                    <p className={`text-xs font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        Manage staff access and roles
                    </p>
                </div>

                <div className={`flex p-1 rounded-xl ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'} w-fit`}>
                    <button
                        onClick={() => setActiveTab('staff')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'staff' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
                    >
                        <Users size={14} /> Staff Members
                    </button>
                    <button
                        onClick={() => setActiveTab('roles')}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'roles' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : isDarkMode ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
                    >
                        <Shield size={14} /> Roles
                    </button>
                </div>
            </div>

            {/* TAB: STAFF */}
            {activeTab === 'staff' && (
                <div className={cardClass}>
                    <div className={`p-4 border-b flex justify-between items-center ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                        <h2 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Staff Directory</h2>
                        <button onClick={() => handleOpenStaffModal()} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all">
                            <Plus size={14} /> Add Staff
                        </button>
                    </div>
                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {staff.length === 0 && <p className="text-sm text-slate-500 p-4">No staff members found.</p>}
                        {staff.map(member => (
                            <div key={member.id} className={`p-4 rounded-xl border flex flex-col gap-3 ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-black text-sm">
                                            {member.name[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <p className={`text-sm font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{member.name}</p>
                                            <p className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>@{member.username}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                        <button onClick={() => handleOpenStaffModal(member)} className={`p-1.5 rounded-lg ${isDarkMode ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}><Edit2 size={14}/></button>
                                        <button onClick={() => handleDeleteStaff(member.id)} className={`p-1.5 rounded-lg ${isDarkMode ? 'hover:bg-rose-500/20 text-rose-400' : 'hover:bg-rose-100 text-rose-500'}`}><Trash2 size={14}/></button>
                                    </div>
                                </div>
                                <div className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest w-fit ${isDarkMode ? 'bg-white/5 text-slate-300' : 'bg-slate-200 text-slate-700'}`}>
                                    Role: {member.roleName || 'Unassigned'}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB: ROLES */}
            {activeTab === 'roles' && (
                <div className={cardClass}>
                    <div className={`p-4 border-b flex justify-between items-center ${isDarkMode ? 'border-white/5' : 'border-slate-100'}`}>
                        <h2 className={`text-sm font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Custom Roles</h2>
                        <button onClick={() => handleOpenRoleModal()} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all">
                            <Plus size={14} /> Create Role
                        </button>
                    </div>
                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {roles.length === 0 && <p className="text-sm text-slate-500 p-4">No custom roles created yet.</p>}
                        {roles.map(role => (
                            <div key={role.id} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-100'}`}>
                                <div className="flex justify-between items-center mb-3">
                                    <h3 className={`text-sm font-black uppercase tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{role.name}</h3>
                                    <div className="flex gap-1">
                                        <button onClick={() => handleOpenRoleModal(role)} className={`p-1.5 rounded-lg ${isDarkMode ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}><Edit2 size={14}/></button>
                                        <button onClick={() => handleDeleteRole(role.id)} className={`p-1.5 rounded-lg ${isDarkMode ? 'hover:bg-rose-500/20 text-rose-400' : 'hover:bg-rose-100 text-rose-500'}`}><Trash2 size={14}/></button>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {role.permissions?.map(p => (
                                        <span key={p} className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${isDarkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
                                            {p.replace('_', ' ')}
                                        </span>
                                    ))}
                                    {(!role.permissions || role.permissions.length === 0) && <span className="text-[10px] text-slate-500">No permissions</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* MODAL: STAFF */}
            <Modal isOpen={isStaffModalOpen} onClose={() => setIsStaffModalOpen(false)} title={staffForm.id ? "Edit Staff" : "Add Staff"} dark={isDarkMode}>
                <form onSubmit={handleSaveStaff} className="p-4 space-y-4">
                    <div>
                        <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Full Name</label>
                        <input type="text" required value={staffForm.name} onChange={e => setStaffForm({...staffForm, name: e.target.value})} className={inputCls} placeholder="John Doe" />
                    </div>
                    <div>
                        <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Username</label>
                        <input type="text" required value={staffForm.username} onChange={e => setStaffForm({...staffForm, username: e.target.value})} className={inputCls} placeholder="johndoe123" />
                    </div>
                    <div>
                        <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Password {staffForm.id && "(Leave blank to keep)"}</label>
                        <input type="password" required={!staffForm.id} value={staffForm.password} onChange={e => setStaffForm({...staffForm, password: e.target.value})} className={inputCls} placeholder="••••••••" />
                    </div>
                    <div>
                        <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Assign Role</label>
                        <select required value={staffForm.roleId} onChange={e => setStaffForm({...staffForm, roleId: e.target.value})} className={inputCls}>
                            <option value="">Select a role...</option>
                            {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                    </div>
                    <button type="submit" disabled={isSaving} className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest mt-4">
                        {isSaving ? <CircularProgress size={20} sx={{color:'white'}}/> : 'Save Staff'}
                    </button>
                </form>
            </Modal>

            {/* MODAL: ROLE */}
            <Modal isOpen={isRoleModalOpen} onClose={() => setIsRoleModalOpen(false)} title={roleForm.id ? "Edit Role" : "Create Role"} dark={isDarkMode} maxWidth="max-w-xl">
                <form onSubmit={handleSaveRole} className="p-4 space-y-6">
                    <div>
                        <label className={`block text-[10px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Role Name</label>
                        <input type="text" required value={roleForm.name} onChange={e => setRoleForm({...roleForm, name: e.target.value})} className={inputCls} placeholder="e.g. Senior Cashier" />
                    </div>
                    
                    <div>
                        <label className={`block text-[10px] font-bold uppercase tracking-widest mb-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Permissions</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {AVAILABLE_PERMISSIONS.map(perm => {
                                const isChecked = roleForm.permissions.includes(perm.id);
                                return (
                                    <div 
                                        key={perm.id} 
                                        onClick={() => handleTogglePermission(perm.id)}
                                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3
                                            ${isChecked 
                                                ? (isDarkMode ? 'bg-indigo-500/10 border-indigo-500' : 'bg-indigo-50 border-indigo-600') 
                                                : (isDarkMode ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-slate-50 border-slate-200 hover:border-slate-300')
                                            }
                                        `}
                                    >
                                        <div className={`mt-0.5 rounded flex items-center justify-center w-4 h-4 shrink-0 border ${isChecked ? 'bg-indigo-600 border-indigo-600' : (isDarkMode ? 'border-slate-600' : 'border-slate-300')}`}>
                                            {isChecked && <CheckCircle2 size={12} className="text-white" />}
                                        </div>
                                        <div>
                                            <p className={`text-xs font-black uppercase tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{perm.label}</p>
                                            <p className={`text-[9px] mt-0.5 font-medium ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{perm.desc}</p>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    <button type="submit" disabled={isSaving} className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm uppercase tracking-widest mt-4">
                        {isSaving ? <CircularProgress size={20} sx={{color:'white'}}/> : 'Save Role'}
                    </button>
                </form>
            </Modal>
        </div>
    );
}
