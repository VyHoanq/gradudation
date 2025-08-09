import React from 'react';
import { Link } from 'react-router-dom';
import { OrderedListOutlined } from '@ant-design/icons';

const Bill = () => {
    return (
        <Link
            to="/order/history"
            id="order_list"
            className="
        flex items-center justify-center
        p-2 rounded
        hover:bg-white/20 transition
      "
        >
            {/* Icon luôn hiển thị */}
            <OrderedListOutlined className="text-white text-2xl sm:text-xl" />

            {/* Text chỉ hiển thị từ sm trở lên */}
            <div className="hidden sm:flex flex-col ml-2 leading-snug text-left">
                <span className="text-xs sm:text-sm font-medium text-white">Tra cứu</span>
                <span className="text-[10px] sm:text-xs font-semibold text-white/90">Đơn hàng</span>
            </div>
        </Link>
    );
};

export default Bill;
