import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { SearchOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import formatCurrencyVND from "../../../../helper/format-money";

const SearchBar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [characters, setCharacters] = useState([]);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [showMobileInput, setShowMobileInput] = useState(false);
    const liveSearchRef = useRef(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:3001/search/live?live=${query}`);
            const data = await response.json();
            setCharacters(data.data);
        } catch (error) {
            console.error("Error fetching products:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (query.length > 0) {
            setIsVisible(true);
            fetchData();
        } else {
            setIsVisible(false);
        }
    }, [query]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (liveSearchRef.current && !liveSearchRef.current.contains(event.target)) {
                setIsVisible(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        setQuery("");
        setShowMobileInput(false); // reset khi route thay đổi
    }, [location]);

    const handleSearch = (e) => {
        e.preventDefault();
        const search = e.target[0].value;
        if (search.trim()) {
            navigate(`/products/search?query=${encodeURIComponent(search)}`);
        }
    };

    const debounce = (func, delay) => {
        let timer;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => func(...args), delay);
        };
    };

    const handleInputChange = debounce((value) => setQuery(value), 300);

    return (
        <div className="relative w-full sm:w-64">
            {/* Hiển thị cho mobile: chỉ icon */}
            <div className="sm:hidden">
                {!showMobileInput ? (
                    <button
                        onClick={() => setShowMobileInput(true)}
                        className="text-gray-600 text-xl"
                        aria-label="Open search"
                    >
                        <SearchOutlined />
                    </button>
                ) : (
                    <form
                        onSubmit={handleSearch}
                        className="flex border rounded overflow-hidden shadow-sm mt-2"
                    >
                        <input
                            type="text"
                            placeholder="Bạn cần tìm gì?"
                            name="search"
                            autoFocus
                            onChange={(e) => handleInputChange(e.target.value)}
                            className="w-full px-3 py-2 outline-none text-sm"
                        />
                        <button
                            type="submit"
                            className="bg-red-600 text-white px-3 flex items-center justify-center"
                        >
                            <SearchOutlined />
                        </button>
                    </form>
                )}
            </div>

            {/* Desktop: luôn hiển thị input */}
            <div className="hidden sm:block">
                <form onSubmit={handleSearch} className="flex border rounded overflow-hidden shadow-sm">
                    <input
                        type="text"
                        placeholder="Bạn cần tìm gì?"
                        name="search"
                        onChange={(e) => handleInputChange(e.target.value)}
                        className="w-full px-3 py-2 outline-none text-sm"
                    />
                    <button type="submit" className="bg-red-600 text-white px-3 flex items-center justify-center">
                        <SearchOutlined />
                    </button>
                </form>
            </div>

            {/* Live Search */}
            {isVisible && (
                <div
                    ref={liveSearchRef}
                    className="absolute z-50 mt-1 w-full bg-white border rounded shadow max-h-64 overflow-y-auto p-2 space-y-2"
                >
                    {loading ? (
                        <p className="text-sm text-gray-500">Đang tải...</p>
                    ) : characters && characters.length > 0 ? (
                        characters.map((item) => (
                            <div
                                key={item._id}
                                className="flex justify-between items-center gap-2 hover:bg-gray-100 px-2 py-1 rounded"
                            >
                                <div>
                                    <Link
                                        to={`/products/detail/${item.slug}`}
                                        onClick={() => setQuery("")}
                                        className="text-sm font-medium text-gray-700 hover:text-blue-600"
                                    >
                                        {item.title}
                                    </Link>
                                    <div className="text-red-600 text-sm mt-1">
                                        {formatCurrencyVND(item.priceNew)}
                                    </div>
                                </div>
                                <div className="w-10 h-10 flex-shrink-0">
                                    <img
                                        src={item.thumbnail}
                                        alt={item.title}
                                        className="w-full h-full object-cover rounded"
                                    />
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-gray-500">Không có sản phẩm nào.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default SearchBar;
