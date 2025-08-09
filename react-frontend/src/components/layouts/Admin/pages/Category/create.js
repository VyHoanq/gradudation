import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { AlertError, AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';
import Error from '../../NotPermission/Error';
import { Button, Form, Input, InputNumber, Radio, TreeSelect } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';


const { TextArea } = Input;

const CategoryCreate = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const role = useSelector((state) => state.admin.roles || {});

    const fetchApi = async () => {
        try {
            const response = await fetch(`http://localhost:3001/admin/list-category`);
            const data = await response.json();
            setCategories(data.categories);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchApi();
    }, []); // ❗ Đã sửa lại để không gây vòng lặp vô hạn

    const convertToTreeData = (categories) => {
        return categories.map((category) => ({
            title: category.title,
            value: category._id,
            children: category.children ? convertToTreeData(category.children) : [],
        }));
    };

    const treeData = convertToTreeData(categories);

    const onFinish = async (values) => {
        try {
            const res = await fetch("http://localhost:3001/admin/list-category/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(values),
            });
            const data = await res.json();
            if (data.status === "success") {
                AlertSuccess(data.message);
            } else {
                AlertError("Lỗi");
            }
        } catch (error) {
            console.log(error);
            AlertError("Lỗi máy chủ");
        }
    };

    if (!role.permissions.includes("products-category-create")) {
        return <Error />;
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
            {/* Header */}
            <section className="py-4 border-b border-gray-200 mb-6">
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold">Thêm danh mục</h1>
                        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/categories')}>
                            <span className="hidden sm:inline">Quay lại</span>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Form */}
            <section className="px-4">
                <div className='container mx-auto'>
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <Form
                            labelCol={{ span: 6 }}
                            wrapperCol={{ span: 14 }}
                            layout="horizontal"
                            style={{ maxWidth: '100%' }}
                            onFinish={onFinish}
                            className='space-y-4'
                        >
                            <Form.Item
                                label="Tên danh mục"
                                name="title"
                                rules={[{ required: true, message: 'Vui lòng nhập tên danh mục!' }]}
                            >
                                <Input placeholder="Nhập tên danh mục" />
                            </Form.Item>

                            <Form.Item label="Danh mục cha" name="parent_id">
                                <TreeSelect
                                    placeholder="Chọn danh mục"
                                    treeData={treeData}
                                    allowClear
                                    treeDefaultExpandAll
                                />
                            </Form.Item>

                            <Form.Item label="Mô tả" name="description">
                                <TextArea rows={4} placeholder="Mô tả chi tiết..." />
                            </Form.Item>

                            <Form.Item label="Trạng thái" name="status" initialValue="active">
                                <Radio.Group>
                                    <Radio value="active">Hoạt động</Radio>
                                    <Radio value="inactive">Không hoạt động</Radio>
                                </Radio.Group>
                            </Form.Item>

                            <Form.Item label="Vị trí" name="position" initialValue="">
                                <InputNumber
                                    min={1}
                                    style={{ width: '100%' }}
                                    placeholder="Tự động điền"
                                />
                            </Form.Item>

                            <Form.Item>
                                <Button type="primary" htmlType="submit">
                                    Thêm danh mục
                                </Button>
                            </Form.Item>
                        </Form>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default CategoryCreate;
