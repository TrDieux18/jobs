import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const JobManagement = () => {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        // Kiểm tra đăng nhập và role
        const userStr = localStorage.getItem('user');
        if (!userStr) {
            navigate('/login');
            return;
        }

        try {
            const userData = JSON.parse(userStr);
            if (userData.role !== 'admin') {
                alert('Bạn không có quyền truy cập trang này!');
                navigate('/');
                return;
            }

            fetchJobs();
        } catch (error) {
            console.error('Error:', error);
            navigate('/login');
        }
    }, [navigate]);

    const fetchJobs = async () => {
        try {
            const token = localStorage.getItem('usertoken');
            const response = await fetch('http://localhost:8080/jobs/all-jobs', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setJobs(Array.isArray(data) ? data : []);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching jobs:', error);
            setLoading(false);
        }
    };

    const handleDeleteJob = async (jobId) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa công việc này?')) {
            return;
        }

        try {
            const token = localStorage.getItem('usertoken');
            const response = await fetch(`http://localhost:8080/jobs/delete-job/${jobId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                alert('Xóa công việc thành công!');
                fetchJobs();
            } else {
                const errorData = await response.json();
                alert(`Lỗi: ${errorData.message || 'Không thể xóa công việc'}`);
            }
        } catch (error) {
            console.error('Lỗi khi xóa công việc:', error);
            alert('Lỗi khi xóa công việc!');
        }
    };

    const filteredJobs = jobs.filter(job => {
        const matchesSearch = job.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            job.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            job.description?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl">Đang tải...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Quản Lý Công Việc</h1>
                    <p className="mt-2 text-gray-600">Quản lý tất cả công việc trong hệ thống</p>
                </div>

                {/* Search */}
                <div className="bg-white rounded-lg shadow p-4 mb-6">
                    <input
                        type="text"
                        placeholder="Tìm kiếm theo tiêu đề, địa điểm, mô tả..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                {/* Jobs List */}
                <div className="space-y-4">
                    {filteredJobs.map((job) => (
                        <div key={job._id} className="bg-white rounded-lg shadow p-6">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                        {job.jobTitle}
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                                        <div>
                                            <span className="font-medium">Địa điểm:</span> {job.location || 'Không có'}
                                        </div>
                                        <div>
                                            <span className="font-medium">Loại:</span> {job.employmentType || 'Không có'}
                                        </div>
                                        <div>
                                            <span className="font-medium">Lương:</span> {job.salary || 'Không có'}
                                        </div>
                                    </div>
                                    <p className="text-gray-700 line-clamp-2">
                                        {job.description || 'Không có mô tả'}
                                    </p>
                                    {job.applicants && (
                                        <div className="mt-2 text-sm text-gray-500">
                                            Số lượng ứng viên: {Array.isArray(job.applicants) ? job.applicants.length : 0}
                                        </div>
                                    )}
                                </div>
                                <div className="ml-4 flex flex-col gap-2">
                                    <button
                                        onClick={() => navigate(`/current-job/${job._id}`)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                                    >
                                        Xem chi tiết
                                    </button>
                                    <button
                                        onClick={() => handleDeleteJob(job._id)}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
                                    >
                                        Xóa
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredJobs.length === 0 && (
                    <div className="text-center py-8 text-gray-500 bg-white rounded-lg shadow">
                        Không tìm thấy công việc nào
                    </div>
                )}

                <div className="mt-4 text-sm text-gray-600">
                    Tổng số công việc: {filteredJobs.length} / {jobs.length}
                </div>
            </div>
        </div>
    );
};

