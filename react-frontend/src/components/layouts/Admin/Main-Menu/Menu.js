import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaChevronRight } from "react-icons/fa";
import menus from './data.menu'; // danh sách menu bạn đã cấu hình sẵn

const Menu = () => {
    const [activeMenu, setActiveMenu] = useState(null);

    const toggleMenu = (key) => {
        setActiveMenu(prev => (prev === key ? null : key));
    };

    return (
        <div className="w-full h-full bg-white border-r border-gray-200 p-4 flex flex-col">
            {/* MAIN Section */}
            <div className="mb-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">Main</h3>
                <ul className="space-y-1">
                    {menus.map((menu) => (
                        <li key={menu.key}>
                            <button
                                onClick={() => toggleMenu(menu.key)}
                                className="w-full flex justify-between items-center px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded"
                            >
                                <span className="flex items-center gap-2">
                                    <span className="material-symbols-outlined">{menu.icon}</span>
                                    {menu.name}
                                </span>
                                {menu.children && <FaChevronRight className={`transition-transform ${activeMenu === menu.key ? 'rotate-90' : ''}`} />}
                            </button>
                            {menu.children && activeMenu === menu.key && (
                                <ul className="ml-6 mt-1 space-y-1">
                                    {menu.children.map((submenu) => (
                                        <li key={submenu.key}>
                                            <Link
                                                to={submenu.path}
                                                className="block px-3 py-1 text-sm text-gray-600 hover:text-blue-500 hover:underline"
                                            >
                                                <span className="material-symbols-outlined mr-2">{submenu.icon}</span>
                                                {submenu.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                </ul>
            </div>

            {/* SETTING Section */}
            <div className="mb-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">Setting</h3>
                <ul className="space-y-1">
                    <li>
                        <Link
                            to="/admin/setting"
                            className="flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded"
                        >
                            <span className="material-symbols-outlined mr-2">settings</span>
                            Cài đặt
                        </Link>
                    </li>
                </ul>
            </div>

            {/* ACCOUNT Section */}
            <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">Account</h3>
                <ul className="space-y-1">
                    <li>
                        <button
                            onClick={() => {
                                // gọi action logout nếu bạn dùng Redux hoặc navigate('/admin/auth/login')
                                console.log("Logout");
                            }}
                            className="flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-100 rounded"
                        >
                            <span className="material-symbols-outlined mr-2">logout</span>
                            Đăng xuất
                        </button>
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default Menu;
