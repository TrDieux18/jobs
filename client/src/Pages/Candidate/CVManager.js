import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { LoginContext } from '../../components/ContextProvider/Context';

export const CVManager = () => {
    const { loginData } = useContext(LoginContext);
    const navigate = useNavigate();
    const [cvs, setCvs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check authentication
        const token = localStorage.getItem('usertoken');
        const user = localStorage.getItem('user');
        
        if (!token || !user) {
            toast.error('Vui lòng đăng nhập để sử dụng tính năng này');
            navigate('/login');
            return;
        }

        fetchCVs();
    }, [navigate]);

    const fetchCVs = async () => {
        try {
            const token = localStorage.getItem('usertoken');
            const response = await fetch('http://localhost:8080/api/cv/list', {
                headers: {
                    'Authorization': token.startsWith('Bearer') ? token : `Bearer ${token}`
                }
            });

            // Handle 401 Unauthorized - token expired or invalid
            if (response.status === 401) {
                const errorData = await response.json().catch(() => ({}));
                console.error('API error (401):', errorData);
                
                // Clear expired token and user data
                localStorage.removeItem('usertoken');
                localStorage.removeItem('user');
                
                // Show appropriate message
                if (errorData.error === 'jwt expired' || errorData.message?.includes('expired')) {
                    toast.error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
                } else {
                    toast.error('Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.');
                }
                
                // Redirect to login after a short delay
                setTimeout(() => {
                    navigate('/login');
                }, 1500);
                
                setLoading(false);
                return;
            }

            if (response.ok) {
                const data = await response.json();
                setCvs(data.cvs || []);
            } else {
                const error = await response.json().catch(() => ({ error: 'Không thể tải danh sách CV' }));
                toast.error(error.error || 'Không thể tải danh sách CV');
            }
        } catch (error) {
            console.error('Error fetching CVs:', error);
            toast.error('Có lỗi xảy ra khi tải danh sách CV');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCV = async (cvId) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa CV này?')) {
            return;
        }

        try {
            const token = localStorage.getItem('usertoken');
            const response = await fetch(`http://localhost:8080/api/cv/delete/${cvId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': token.startsWith('Bearer') ? token : `Bearer ${token}`
                }
            });

            if (response.ok) {
                toast.success('CV đã được xóa thành công');
                fetchCVs();
            } else {
                const error = await response.json();
                toast.error(error.error || 'Không thể xóa CV');
            }
        } catch (error) {
            console.error('Error deleting CV:', error);
            toast.error('Có lỗi xảy ra khi xóa CV');
        }
    };

    const handleSetDefault = async (cvId) => {
        try {
            const token = localStorage.getItem('usertoken');
            const response = await fetch(`http://localhost:8080/api/cv/set-default/${cvId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': token.startsWith('Bearer') ? token : `Bearer ${token}`
                }
            });

            if (response.ok) {
                toast.success('Đã đặt CV mặc định');
                fetchCVs();
            } else {
                const error = await response.json();
                toast.error(error.error || 'Không thể đặt CV mặc định');
            }
        } catch (error) {
            console.error('Error setting default CV:', error);
            toast.error('Có lỗi xảy ra');
        }
    };

    if (loading) {
        return (
            <div className="max-w-screen-2xl container mx-auto xl:px-24 px-4 py-10">
                <div className="text-center">Đang tải...</div>
            </div>
        );
    }

    return (
        <div className="max-w-screen-2xl container mx-auto xl:px-24 px-4 py-10">
            <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Quản lý CV</h1>
                    <div className="flex gap-3">
                        <Link
                            to="/cv/upload"
                            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
                        >
                            + Tải CV lên
                        </Link>
                        <Link
                            to="/cv/guide"
                            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition-colors"
                        >
                            📚 Hướng dẫn viết CV
                        </Link>
                    </div>
                </div>

                {cvs.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <p className="text-gray-600 text-lg mb-4">Bạn chưa có CV nào</p>
                        <Link
                            to="/cv/upload"
                            className="inline-block bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
                        >
                            Tải CV đầu tiên của bạn
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {cvs.map((cv) => (
                            <div
                                key={cv._id}
                                className={`border-2 rounded-lg p-5 shadow-md hover:shadow-lg transition-shadow ${
                                    cv.isDefault ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                                }`}
                            >
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="font-bold text-lg text-gray-800">{cv.cvName}</h3>
                                    {cv.isDefault && (
                                        <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">Mặc định</span>
                                    )}
                                </div>
                                
                                <div className="space-y-2 mb-4 text-sm text-gray-600">
                                    <p>📅 Tải lên: {new Date(cv.uploadedAt).toLocaleDateString('vi-VN')}</p>
                                    {cv.cvScore !== undefined && cv.cvScore !== null ? (
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold">⭐ Điểm AI: {cv.cvScore}/100</p>
                                            <Link
                                                to={`/cv/score/${cv._id}`}
                                                className="text-blue-600 hover:underline text-xs"
                                            >
                                                Xem chi tiết →
                                            </Link>
                                        </div>
                                    ) : (
                                        <Link
                                            to={`/cv/score/${cv._id}`}
                                            className="text-blue-600 hover:underline"
                                        >
                                            🤖 Chấm điểm CV với AI
                                        </Link>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <a
                                        href={`http://localhost:8080/uploads/${cv.cvFilePath}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 bg-green-600 text-white text-center px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm"
                                    >
                                        📄 Xem CV
                                    </a>
                                    {!cv.isDefault && (
                                        <button
                                            onClick={() => handleSetDefault(cv._id)}
                                            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm"
                                        >
                                            Đặt mặc định
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDeleteCV(cv._id)}
                                        className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm"
                                    >
                                        🗑️ Xóa
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};









