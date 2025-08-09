import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router';
import { AlertError, AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';
import Error from '../../NotPermission/Error';
import { Button, Form, Input, InputNumber, Radio, TreeSelect } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';

const { TextArea } = Input;

const EditCategory = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form] = Form.useForm();
    const role = useSelector((state) => state.admin.roles || {});

    const fetchApi = async () => {
        try {
            const response = await fetch(`http://localhost:3001/admin/list-category/edit/${id}`);
            const data = await response.json();
            if (data.status === 'success') {
                setCategories(data.categories);
                setLoading(false);
                form.setFieldsValue({
                    title: data.value.title,
                    description: data.value.description,
                    position: data.value.position,
                    status: data.value.status,
                    parent_id: data.value.parent_id,
                });
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    useEffect(() => {
        fetchApi();
    }, []);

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
            const res = await fetch(`http://localhost:3001/admin/list-category/edit/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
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
            console.error(error);
            AlertError("Lỗi máy chủ");
        }
    };

    if (!role.permissions.includes("products-category-edit")) {
        return <Error />;
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-xl md:text-2xl font-bold text-gray-800">Sửa Danh Mục</h1>
                <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/categories')}>
                    <span className="hidden sm:inline">Quay lại</span>
                </Button>
            </div>

            {/* Form */}
            <div className="bg-white p-6 rounded-lg shadow">
                <Form
                    layout="vertical"
                    form={form}
                    onFinish={onFinish}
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
                        <TextArea rows={4} placeholder="Mô tả danh mục..." />
                    </Form.Item>

                    <Form.Item label="Trạng thái" name="status" initialValue="active">
                        <Radio.Group>
                            <Radio value="active">Hoạt động</Radio>
                            <Radio value="inactive">Không hoạt động</Radio>
                        </Radio.Group>
                    </Form.Item>

                    <Form.Item label="Vị trí" name="position">
                        <InputNumber style={{ width: '100%' }} min={1} placeholder="Tự động điền" />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit">
                            Sửa danh mục
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        </div>
    );
};

export default EditCategory;
