import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MenuOutlined } from "@ant-design/icons";
import { FaChevronRight } from 'react-icons/fa';

const Menu = () => {
    const [data, setData] = useState([]);
    const [openMenu, setOpenMenu] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const menuRef = useRef(null);

    useEffect(() => {
        const fetchApi = async () => {
            const res = await fetch("http://localhost:3001/menu");
            const data = await res.json();
            setData(data);
        };
        fetchApi();
    }, []);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setOpenMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setOpenMenu(!openMenu)}
                className="flex items-center text-white gap-2 px-3 py-2 hover:bg-red-700 rounded"
            >
                <MenuOutlined />
                <span className="hidden sm:inline text-sm font-medium">Danh mục</span>

            </button>


            {/* PC/tablet dropdown */}
            {!isMobile && openMenu && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white text-gray-900 shadow-lg rounded z-50">
                    <ul className="divide-y divide-gray-200">
                        {data.map(item => (
                            <li key={item._id} className="group relative">
                                <div className="flex justify-between items-center px-4 py-3 hover:bg-gray-100 cursor-pointer">
                                    <span>{item.title}</span>
                                    {item.children?.length > 0 && <FaChevronRight className="text-sm" />}
                                </div>
                                {item.children?.length > 0 && (
                                    <div className="absolute top-0 left-full ml-1 w-64 bg-white border rounded shadow z-50 hidden group-hover:block">
                                        <div className="p-3">
                                            <h4 className="text-sm font-semibold mb-2">Hãng sản xuất</h4>
                                            <div className="space-y-1">
                                                {item.children.map(child => (
                                                    <Link
                                                        to={`/products/${child.slug}`}
                                                        key={child._id}
                                                        className="block px-3 py-2 hover:bg-gray-100 rounded text-sm"
                                                    >
                                                        {child.title}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Mobile drawer */}
            {isMobile && openMenu && (
                <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex">
                    <div className="w-64 bg-white p-4 h-full overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <span className="font-semibold text-lg">Danh mục</span>
                            <button onClick={() => setOpenMenu(false)} className="text-red-600">Đóng</button>
                        </div>
                        <ul className="space-y-2">
                            {data.map(item => (
                                <li key={item._id}>
                                    <div className="font-medium text-gray-800">{item.title}</div>
                                    {item.children?.length > 0 && (
                                        <ul className="pl-4 mt-1 space-y-1 text-sm text-gray-600">
                                            {item.children.map(child => (
                                                <li key={child._id}>
                                                    <Link
                                                        to={`/products/${child.slug}`}
                                                        className="block hover:text-red-600"
                                                        onClick={() => setOpenMenu(false)}
                                                    >
                                                        {child.title}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                    {/* Click outside to close */}
                    <div className="flex-1" onClick={() => setOpenMenu(false)}></div>
                </div>
            )}
        </div>
    );
};

export default Menu;
