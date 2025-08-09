import React, { useEffect, useState } from 'react';
import { Menu } from 'antd';
import { useNavigate } from 'react-router';
import { Link } from 'react-router-dom';
import items from './data.menu';

const MenuSidebar = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [openKeys, setOpenKeys] = useState([]);

    const onClick = ({ key }) => {
        navigate(key);
    };

    useEffect(() => {
        const fetchUserInfo = async () => {
            try {
                const res = await fetch("http://localhost:3001/admin/my-account", {
                    method: "GET",
                    credentials: "include",
                });
                const data = await res.json();
                if (data.status === "success") {
                    setUser(data.user);
                }
            } catch (error) {
                console.error("Lỗi lấy thông tin tài khoản:", error);
            }
        };

        fetchUserInfo();
    }, []);

    useEffect(() => {
        const subMenuKeys = items
            .filter(item => item.children && item.children.length > 0)
            .map(item => item.key);
        setOpenKeys(subMenuKeys);
    }, []);

    return (
        <div className="h-screen w-64 bg-white shadow-md border-r border-gray-200 flex flex-col fixed top-0 left-0 z-30">
            {/* Avatar và tên */}
            <div className="p-4 border-b border-gray-200 flex items-center gap-3">
                <img
                    src={
                        user?.avatar
                            ? user.avatar
                            : "https://t4.ftcdn.net/jpg/04/75/00/99/360_F_475009987_zwsk4c77x3cTpcI3W1C1LU4pOSyPKaqi.jpg"
                    }
                    alt="avatar"
                    className="rounded-full w-10 h-10 object-cover"
                />
                <Link
                    to="/admin/dashboard"
                    className="text-gray-800 font-semibold hover:text-blue-500"
                >
                    {user?.fullname || "Admin"}
                </Link>
            </div>

            {/* Menu scrollable */}
            <div className="flex-1 overflow-y-auto">
                <Menu
                    onClick={onClick}
                    mode="inline"
                    items={items}
                    style={{ borderRight: "none" }}
                    className="h-full"
                    openKeys={openKeys}
                    selectedKeys={[]}
                />
            </div>
        </div>
    );
};

export default MenuSidebar;
