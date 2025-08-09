import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
// import { BsMenuButtonWide } from "react-icons/bs";
import Cart from "../Cart/Cart";

import { FaUser } from "react-icons/fa";
import { MdOutlineWavingHand } from "react-icons/md";
// import { IoSearchOutline } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { authLogin, authLogout, authRegister, getUserInfo } from "../../../../actions/auth";
import { emptyCart } from "../../../../actions/cart";

// import Swal from 'sweetalert2'
import { AlertError, AlertSuccess } from "../Alert.js/Alert-top-right";
import { BuildOutlined, CloseOutlined } from "@ant-design/icons";
import { getCartItem } from "../../../../actions/cart";
import LogoHeader from "./logo";
import Menu from "./Menu";
import SearchBar from "./SearchBar";
import Bill from "./bill";
import { Alert } from "antd";

// or via CommonJS
function Header() {

    const [modalState, setModalState] = useState({
        modal: false,
        modalLogin: false,
        modalRegister: false
    });
    // const Swal = require('sweetalert2');
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const userInfo = useSelector((state) => state.auth.userInfo || []); // Tránh lỗi khi `cartItem` là null
    const [formData, setFormData] = useState({ email: "", password: "", fullName: "" });
    const [errors, setErrors] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prevFormData) => ({ ...prevFormData, [name]: value }));
    };
    const handleSubmitLogin = (event) => {
        event.preventDefault();
        const data = {
            email: formData.email,
            password: formData.password,
        };

        dispatch(authLogin(data)).then((response) => {
            if (response.status === "success") {
                setModalState((prevState) => ({ ...prevState, modal: false, modalLogin: false }));
                AlertSuccess(response.message);
                navigate(location.pathname);
                dispatch(getCartItem());
            } else {
                setErrors(response.message);
                // AlertError(response.message); // Hiển thị alert nếu có lỗi
            }
        });
    };
    const handleSubmitRegister = (event) => {
        event.preventDefault();
        const data = {
            fullName: formData.fullName,
            email: formData.email,
            password: formData.password,
        };

        dispatch(authRegister(data)).then((response) => {
            if (response.status === "success") {
                setModalState((prevState) => ({ ...prevState, modal: false, modalRegister: false }));
                dispatch(getCartItem());
                AlertSuccess(response.message);
                navigate(location.pathname);
            } else {
                AlertError("Lỗi hệ thống. Đăng ký thành công!");
            }
        });
    };
    const handleLogout = () => {
        dispatch(authLogout()).then((response) => {
            if (response.status === "success") {
                AlertSuccess(response.message);
                navigate("/");
            } else {
                AlertError("Lỗi hệ thống. Đăng xuất không thành công!");
            }
        });
        dispatch(emptyCart())
        AlertSuccess("Đăng xuất thành công."); // Hiển thị alert nếu đăng nhập thành công
        navigate('/');
    }
    const ModalLogin = () => {
        setModalState({ modal: true, modalLogin: true, modalRegister: false });
    };

    const ModalRegister = () => {
        setModalState({ modal: true, modalLogin: false, modalRegister: true });
    };

    const closeModal = () => {
        setModalState({ modal: false, modalLogin: false, modalRegister: false });
    };

    useEffect(() => {
        dispatch(getUserInfo());
    }, [dispatch]);

    console.log('location.pathname', location.pathname);
    return (
        <>
            <header className="main-header">
                <div className="bg-red-600 w-full shadow">
                    <div className="container mx-auto px-4">
                        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:justify-between items-start gap-3 py-4">
                            {/* Left section */}
                            <div className="flex items-center gap-6">
                                <LogoHeader />
                                <Menu />
                            </div>

                            {/* Right section */}
                            <div className="flex-1 flex items-center justify-between gap-4">
                                {/* SearchBar chính giữa */}
                                <div className="flex-1 flex justify-center">
                                    <SearchBar />
                                </div>

                                {/* Các hành động bên phải: Build, Bill, Cart, User */}
                                <div className="flex items-center gap-4">
                                    {/* Xây dựng cấu hình */}
                                    <Link to="/build" className="flex items-center justify-center p-2 rounded hover:bg-white/20 transition">
                                        <BuildOutlined className="text-white text-2xl sm:text-xl" />
                                        <div className="hidden sm:flex flex-col ml-2 leading-snug text-left">
                                            <span className="text-xs sm:text-sm font-medium text-white">Xây dựng</span>
                                            <span className="text-[10px] sm:text-xs font-semibold text-white/90">Cấu hình</span>
                                        </div>
                                    </Link>
                                    <Bill />
                                    <Cart />

                                    {/* User Info */}
                                    <div className="relative group text-white">
                                        <div className="flex items-center gap-2 cursor-pointer">
                                            <FaUser className="text-lg" />
                                            {userInfo?._id ? (
                                                <span className="text-sm font-medium hidden md:inline">{userInfo.fullName}</span>
                                            ) : (
                                                <div className="hidden md:block text-sm leading-tight text-left">
                                                    <div className="font-medium">Đăng</div>
                                                    <div className="font-semibold">nhập</div>
                                                </div>
                                            )}

                                        </div>

                                        {/* Dropdown */}
                                        <div className="absolute top-full right-0 mt-2 w-64 bg-white shadow border rounded p-4 z-50 
        invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200">
                                            <div className="flex items-center gap-3 mb-3">
                                                <MdOutlineWavingHand className="text-xl text-yellow-500" />
                                                <p className="text-sm text-gray-900">
                                                    {userInfo?._id
                                                        ? `Xin chào ${userInfo.fullName}`
                                                        : "Xin chào, vui lòng đăng nhập"}
                                                </p>
                                            </div>

                                            <div className="flex gap-2">
                                                {userInfo?._id ? (
                                                    <button
                                                        type="button"
                                                        onClick={handleLogout}
                                                        className="w-full bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600 transition"
                                                    >
                                                        Đăng Xuất
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={ModalLogin}
                                                            type="button"
                                                            className="flex-1 bg-black text-white py-2 px-2 rounded hover:bg-gray-500 transition"
                                                        >
                                                            Đăng Nhập
                                                        </button>
                                                        <button
                                                            onClick={ModalRegister}
                                                            type="button"
                                                            className="flex-1 bg-white text-black py-2 px-4 rounded hover:bg-gray-300 transition"
                                                        >
                                                            Đăng Ký
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

                {/* <div className={"modal" + ()}> */}

                <div className={`${modalState.modal ? 'fixed inset-0 z-50 bg-black bg-opacity-40 flex items-center justify-center' : 'hidden'}`}>
                    <div className="bg-white rounded-lg shadow-lg w-full max-w-md relative">
                        {/* Modal Đăng Nhập */}
                        <div className={`${modalState.modalLogin ? 'block' : 'hidden'}`}>
                            <div className="flex items-center justify-between border-b p-4">
                                <span className="text-lg font-semibold">Đăng nhập</span>
                                <button onClick={closeModal} className="text-gray-500 hover:text-black">
                                    <CloseOutlined />
                                </button>
                            </div>
                            <div className="p-4">
                                {errors && (
                                    <Alert message={errors} type="error" showIcon closable className="mb-4" />
                                )}
                                <form onSubmit={handleSubmitLogin} className="space-y-4">
                                    <div>
                                        <input
                                            type="email"
                                            name="email"
                                            id="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            placeholder="Email đăng nhập"
                                            className="w-full px-3 py-2 border rounded outline-none focus:ring-2 focus:ring-blue-400"
                                        />
                                    </div>
                                    <div>
                                        <input
                                            type="password"
                                            name="password"
                                            id="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                            placeholder="Mật khẩu"
                                            className="w-full px-3 py-2 border rounded outline-none focus:ring-2 focus:ring-blue-400"
                                        />
                                    </div>
                                    <div className="text-right">
                                        <Link
                                            to="/forgot-Password"
                                            onClick={() => setModalState({ ...modalState, modal: false, modalLogin: false })}
                                            className="text-sm text-blue-600 hover:underline"
                                        >
                                            Quên mật khẩu?
                                        </Link>
                                    </div>
                                    <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">
                                        Đăng nhập
                                    </button>
                                </form>
                            </div>
                            <div className="p-4 border-t text-sm text-center">
                                Bạn chưa có tài khoản?
                                <button onClick={ModalRegister} className="text-red-600 ml-2 hover:underline">
                                    Đăng ký ngay.
                                </button>
                            </div>
                        </div>

                        {/* Modal Đăng Ký */}
                        <div className={`${modalState.modalRegister ? 'block' : 'hidden'}`}>
                            <div className="flex items-center justify-between border-b p-4">
                                <span className="text-lg font-semibold">Đăng ký</span>
                                <button onClick={closeModal} className="text-gray-500 hover:text-black">
                                    <CloseOutlined />
                                </button>
                            </div>
                            <div className="p-4">
                                <form onSubmit={handleSubmitRegister} className="space-y-4">
                                    <input
                                        type="text"
                                        name="fullName"
                                        id="fullName"
                                        placeholder="Họ và tên"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3 py-2 border rounded outline-none focus:ring-2 focus:ring-green-400"
                                    />
                                    <input
                                        type="email"
                                        name="email"
                                        id="email_register"
                                        placeholder="Email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3 py-2 border rounded outline-none focus:ring-2 focus:ring-green-400"
                                    />
                                    <input
                                        type="password"
                                        name="password"
                                        id="password_signup"
                                        placeholder="Mật khẩu"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-3 py-2 border rounded outline-none focus:ring-2 focus:ring-green-400"
                                    />
                                    <button type="submit" className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700">
                                        Tạo tài khoản
                                    </button>
                                </form>
                            </div>
                            <div className="p-4 border-t text-sm text-center">
                                Bạn đã có tài khoản?
                                <button onClick={ModalLogin} className="text-red-600 ml-2 hover:underline">
                                    Đăng nhập ngay.
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

            </header>

        </>
    )
}

export default Header;