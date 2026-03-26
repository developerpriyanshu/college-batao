import React from 'react';
import { useAuth } from '../context/AuthContext';

const Header = ({ title }) => {
    const { admin } = useAuth();
    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
            <h1 className="text-xl font-bold text-gray-900">{title}</h1>
            <div className="flex items-center gap-3">
                <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{admin?.name}</p>
                    <p className="text-xs text-gray-500">Administrator</p>
                </div>
                <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center">
                    <span className="text-white text-sm font-bold">
                        {admin?.name?.[0]?.toUpperCase() || 'A'}
                    </span>
                </div>
            </div>
        </header>
    );
};

export default Header;