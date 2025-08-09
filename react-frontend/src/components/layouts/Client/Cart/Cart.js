import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MdOutlineShoppingCart } from 'react-icons/md';
import { useDispatch, useSelector } from 'react-redux';
import { getCartItem } from '../../../../actions/cart';

const Cart = () => {
    const dispatch = useDispatch();
    const cartItem = useSelector((state) => state.cart.totalQuantity || 0);

    useEffect(() => {
        dispatch(getCartItem());
    }, [dispatch]);

    return (
        <div className="relative flex items-center text-white">
            <Link
                to="/cart"
                className="flex items-center gap-2 hover:text-gray-300 transition"
            >
                <div className="relative text-2xl">
                    <MdOutlineShoppingCart className="text-white text-2xl sm:text-xl" />
                    <span
                        id="num_quantity_cart"
                        className="absolute -top-3 -right-2 bg-red-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full"
                    >
                        {cartItem}
                    </span>
                </div>

                {/* Chữ Giỏ hàng — ẩn ở mobile, hiện khi >= sm */}
                <div className="flex-col leading-tight text-left text-white hidden sm:flex">
                    <span className="text-sm font-medium">Giỏ</span>
                    <span className="text-xs font-semibold text-white/80">hàng</span>
                </div>
            </Link>

            {/* Dropdown preview — giữ nguyên nếu chưa dùng */}
            <div className="hidden absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-50">
                <div className="text-sm font-medium text-green-600 mb-2">Thêm hàng thành công</div>
                <div className="flex items-center gap-2 mb-2">
                    <img
                        src=""
                        alt="product"
                        id="box-img-cart"
                        className="w-10 h-10 object-cover rounded"
                    />
                    <span id="box-name-cart" className="text-sm">Tên sản phẩm</span>
                </div>
                <div className="text-right">
                    <Link to="/cart" className="text-blue-500 hover:underline text-sm">
                        Xem giỏ hàng
                    </Link>
                </div>
            </div>
        </div>
    );

};

export default Cart;
