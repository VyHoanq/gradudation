import React, { useEffect, useState } from 'react';
import { Line } from '@ant-design/charts';
import { Column, Pie } from '@ant-design/plots';
import { Statistic, Table } from 'antd';
import { ShoppingCartOutlined, UserOutlined } from "@ant-design/icons";

const Dashboard = () => {
    const [dataBarChart, setDataBarChart] = useState([]);
    const [dataOrder, setDataOrder] = useState([]);
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [topSellingChart, setTopSellingChart] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`http://localhost:3001/admin/dashboard`);
                const result = await response.json();

                const startDate = new Date('2025-07-01');
                const now = new Date();

                const filteredOrder = result.dataOrder.filter(item => {
                    const date = new Date(item.timestamp);
                    return date >= startDate && date <= now;
                });

                const filteredPrice = result.price.filter(item => {
                    const date = new Date(item.timestamp);
                    return date >= startDate && date <= now;
                });

                setDataOrder(filteredOrder);
                setDataBarChart(filteredPrice);
                setTopSellingChart(result.topSellingChart);
                setData(result);
                setLoading(false);
            } catch (error) {
                console.error(error);
            }
        };
        fetchData();
    }, []);

    const shortenedChart = topSellingChart
        .sort((a, b) => b.totalSold - a.totalSold)
        .slice(0, 5)
        .map(item => ({
            ...item,
            shortTitle: item.title.split(" ").slice(0, 5).join(" ") + (item.title.split(" ").length > 5 ? "..." : "")
        }));

    const config = {
        data: dataOrder,
        xField: "day",
        yField: "quantity",
        smooth: true,
        point: true,
        slider: {
            start: 0,
            end: 1
        },
        height: 350
    };

    const configBar = {
        data: dataBarChart.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)),
        xField: 'day',
        yField: 'price',
        colorField: 'day',
        height: 350,
        state: {
            unselected: { opacity: 0.5 },
            selected: { lineWidth: 3, stroke: 'red' },
        },
        interaction: {
            elementSelect: true,
        },
        onReady: ({ chart }) => {
            chart.on('afterrender', () => {
                const { document } = chart.getContext().canvas;
                const elements = document.getElementsByClassName('element');
                elements[0]?.emit('click');
            }, true);
        },
    };

    // ✨ Cấu hình Pie chart cho biểu đồ sản phẩm bán chạy
    const pieConfig = {
        appendPadding: 10,
        data: topSellingChart,
        angleField: 'totalSold',
        colorField: 'title',
        radius: 0.8,
        innerRadius: 0.4,
        label: false,
        interactions: [
            {
                type: 'element-active',
            },
        ],
    };


    return (
        <div className="p-4 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Trang sơ lược</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-lg shadow p-4">
                    <Statistic
                        valueStyle={{ color: '#ff6600' }}
                        prefix={<ShoppingCartOutlined />}
                        title="Tổng đơn"
                        value={data?.totalOrder}
                    />
                </div>

                <div className="bg-white rounded-lg shadow p-4">
                    <Statistic
                        valueStyle={{ color: 'rgb(199 0 204)' }}
                        prefix={<UserOutlined />}
                        title="Tài khoản hoạt động"
                        value={data?.totalUsers}
                    />
                </div>

                <div className="bg-white rounded-lg shadow p-4">
                    <Statistic
                        valueStyle={{ color: '#4db8ff' }}
                        title="Tổng doanh thu VNĐ"
                        value={data?.totalPrice}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-4">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Số lượng sản phẩm / Tháng</h3>
                    <Line {...config} />
                </div>

                <div className="bg-white rounded-lg shadow p-4">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Doanh thu / Tháng</h3>
                    <Column {...configBar} />
                </div>

                <div className="bg-white rounded-lg shadow p-4 col-span-1">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">
                        Biểu đồ sản phẩm bán chạy (7 ngày gần nhất)
                    </h3>
                    <div style={{ width: 300, height: 300 }}>
                        <Pie {...pieConfig} />
                    </div>
                </div>

                {/* <div className="bg-white rounded-lg shadow p-4 col-span-1">
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Bảng xếp hạng sản phẩm bán chạy (7 ngày gần nhất)</h3>
                    <Table
                        dataSource={topSellingChart}
                        columns={columns}
                        pagination={false}
                        rowKey="productId"
                        scroll={{ y: 270 }}
                    />
                </div> */}
            </div>
        </div>
    );
};

export default Dashboard;
