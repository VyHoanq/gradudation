import React, { useEffect, useState } from 'react';
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons';

import {
    Button,
    Form,
    Input,
    InputNumber,
    Radio,
    Upload,
    TreeSelect,
} from 'antd';
import TextEditor from './Editer';
import { useSelector } from 'react-redux';
import Error from '../../NotPermission/Error';
import { useNavigate, useParams } from 'react-router';
import { AlertError, AlertSuccess } from '../../../Client/Alert.js/Alert-top-right';

const normFile = (e) => Array.isArray(e) ? e : e?.fileList;

const UpdateProduct = () => {
    const { id } = useParams();
    const [category, setCategory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [thumbnailUrl, setThumbnailUrl] = useState(null);
    const [file, setFile] = useState(null);
    const navigate = useNavigate();
    const [form] = Form.useForm();

    const role = useSelector((state) => state.admin.roles || {});

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch(`http://localhost:3001/admin/list-product/edit/${id}`);
                const result = await response.json();

                if (result.status === 'success') {
                    const url = result.product.thumbnail;

                    if (url) {
                        const fileList = [{
                            uid: '-1',
                            name: 'thumbnail.jpg',
                            status: 'done',
                            url: url,
                        }];
                        setThumbnailUrl(fileList[0]);
                        form.setFieldsValue({
                            ...result.product,
                            thumbnail: fileList,
                        });
                    }

                    setCategory(result.categories);
                } else {
                    AlertError(result.message);
                }
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };

        fetchData();
    }, [form, id]);

    const convertToTreeData = (categories) => {
        return categories.map((category) => ({
            title: category.title,
            value: category._id,
            children: category.children ? convertToTreeData(category.children) : [],
        }));
    };

    const treeData = convertToTreeData(category);

    const handleSubmit = async (values) => {
        const formData = new FormData();

        if (file) {
            formData.append("thumbnail", file);
        } else {
            formData.append("thumbnail", thumbnailUrl?.url || "");
        }

        for (let key in values) {
            if (key !== "thumbnail") {
                formData.append(key, values[key]);
            }
        }

        try {
            const res = await fetch(`http://localhost:3001/admin/list-product/edit/${id}`, {
                method: "PATCH",
                body: formData,
            });
            const data = await res.json();
            if (data.status === 'success') {
                AlertSuccess(data.message);
                navigate('/admin/products');
            } else {
                AlertError("Không thể chỉnh sửa sản phẩm");
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (!role.permissions.includes("products-create")) {
        return <Error />;
    }

    return (
        <div className="p-4 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Sửa sản phẩm</h1>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/product')}>
                    <span className="hidden sm:inline">Quay lại</span>
                </Button>
            <div className="bg-white shadow rounded p-6">
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4"
                >
                    <Form.Item
                        label="Tên sản phẩm"
                        name="title"
                        rules={[{ required: true, message: "Vui lòng nhập tên sản phẩm" }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item label="Danh mục" name="category">
                        <TreeSelect treeData={treeData} />
                    </Form.Item>
                    <Form.Item
                        label="Giá sản phẩm"
                        name="price"
                        initialValue={0}
                    >
                        <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>
                    <Form.Item
                        label="Số lượng"
                        name="stock"
                        initialValue={0}
                    >
                        <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>
                    <Form.Item label="Vị trí" name="position" initialValue="">
                        <InputNumber style={{ width: '100%' }} min={1} placeholder="Tự động điền" />
                    </Form.Item>
                    <Form.Item label="Sản phẩm nổi bật" name="featured" initialValue="0">
                        <Radio.Group>
                            <Radio value="1">Nổi bật</Radio>
                            <Radio value="0">Không</Radio>
                        </Radio.Group>
                    </Form.Item>
                    <Form.Item
                        label="% Giảm giá"
                        name="discountPercentage"
                        initialValue={0}
                    >
                        <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>
                    <Form.Item
                        label="Trạng thái"
                        name="status"
                        initialValue="active"
                    >
                        <Radio.Group>
                            <Radio value="active">Hoạt động</Radio>
                            <Radio value="inactive">Không hoạt động</Radio>
                        </Radio.Group>
                    </Form.Item>
                    <Form.Item
                        label="Hình ảnh"
                        name="thumbnail"
                        valuePropName="fileList"
                        getValueFromEvent={normFile}
                        className="md:col-span-2"
                    >
                        <Upload
                            name="thumbnail"
                            listType="picture-card"
                            beforeUpload={(file) => {
                                setFile(file);
                                return false;
                            }}
                            onRemove={() => setFile(null)}
                            defaultFileList={form.getFieldValue('thumbnail')}
                        >
                            <div>
                                <PlusOutlined />
                                <div className="mt-2 text-sm">Tải ảnh lên</div>
                            </div>
                        </Upload>
                    </Form.Item>
                    <Form.Item
                        label="Nội dung"
                        name="description"
                        rules={[{ required: true, message: "Vui lòng nhập nội dung!" }]}
                        className="md:col-span-2"
                    >
                        <TextEditor />
                    </Form.Item>
                    <div className="md:col-span-2 flex justify-end">
                        <Button htmlType="submit" type="primary" size="large">
                            Cập nhật sản phẩm
                        </Button>
                    </div>
                </Form>
            </div>
        </div>
    );
};

export default UpdateProduct;
