import React, { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { SimilarJobs } from '../SimilarJobs'
import { MatchScoreBar } from '../AI/MatchScoreBar'
import { MatchDetailsCard } from '../AI/MatchDetailsCard'
import { toast } from 'react-toastify'
import { LoginContext } from '../ContextProvider/Context'

export const JobDetails = () => {

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: {
            candidateID: "",
            jobID: "",
            applicationStatus: "active",
            resume: null,
            applicationForm: [{
                question: "",
                answer: ""
            }],
            candidateFeedback: [{
                question: "",
                answer: ""
            }]
        }
    })

    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState();
    const [applicants, setApplicants] = useState();
    const [matchScore, setMatchScore] = useState(null);
    const [matchDetails, setMatchDetails] = useState(null); // Thêm state cho match details
    const [loadingMatchScore, setLoadingMatchScore] = useState(false);
    const [applicationsCount, setApplicationsCount] = useState(0);
    const [hasCV, setHasCV] = useState(false);
    const [loadingCV, setLoadingCV] = useState(false);

    const [loginData, setLoginData] = useState();
    
    useEffect(() => {
        let token = localStorage.getItem("user");
        if (token) {
            const user = JSON.parse(token);
            setLoginData(user)
            console.log(user);
        }
    }, [])

    useEffect(() => {
        fetch(`http://localhost:8080/jobs/current-job/${id}`).then(res => res.json()).then(
            data => { 
                setJob(data); 
                console.log(data); 
            }
        );
        
        // Fetch số lượng ứng viên thực tế
        fetch(`http://localhost:8080/application/all-application/`)
            .then(res => res.json())
            .then(data => {
                const jobApplications = data.filter(app => app.jobID === id);
                setApplicationsCount(jobApplications.length);
            })
            .catch(error => {
                console.error('Error fetching applications count:', error);
            });
    }, [id]);

    // Kiểm tra CV của user
    useEffect(() => {
        const checkCV = async () => {
            if (!loginData || loginData.role !== 'candidate') {
                setHasCV(false);
                return;
            }
            
            const token = localStorage.getItem('usertoken');
            if (!token) {
                setHasCV(false);
                return;
            }

            setLoadingCV(true);
            try {
                const response = await fetch('http://localhost:8080/api/cv/list', {
                    headers: {
                        'Authorization': token.startsWith('Bearer') ? token : `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    // Kiểm tra xem có ít nhất 1 CV active không
                    const hasActiveCV = data.cvs && data.cvs.length > 0;
                    setHasCV(hasActiveCV);
                } else {
                    // Nếu lỗi 401, không có CV
                    if (response.status === 401) {
                        setHasCV(false);
                    } else {
                        // Lỗi khác, giả sử không có CV để an toàn
                        setHasCV(false);
                    }
                }
            } catch (error) {
                console.error('Error checking CV:', error);
                setHasCV(false);
            } finally {
                setLoadingCV(false);
            }
        };

        if (loginData) {
            checkCV();
        }
    }, [loginData]);

    // Fetch match score nếu user đã login và là candidate
    useEffect(() => {
        const fetchMatchScore = async () => {
            if (!loginData || loginData.role !== 'candidate') return;
            
            const token = localStorage.getItem('usertoken') || loginData.token;
            if (!token) return;

            setLoadingMatchScore(true);
            try {
                const response = await fetch(`http://localhost:8080/api/ai/match-score/${id}`, {
                    headers: {
                        'Authorization': token.startsWith('Bearer') ? token : `Bearer ${token}`
                    }
                });
                
                if (!response.ok) {
                    console.error('Match score API error:', response.status, response.statusText);
                    setLoadingMatchScore(false);
                    return;
                }
                
                const data = await response.json();
                console.log('Match score response:', data);
                
                // Nếu có CV (dù score = 0), vẫn set vào state
                if (data.success) {
                    if (data.hasCV) {
                        // Có CV, set score (có thể là 0)
                        setMatchScore(data.matchScore || 0);
                        // Lưu match details để hiển thị
                        setMatchDetails({
                            location_match: data.location_match,
                            experience_match: data.experience_match,
                            skills_match: data.skills_match,
                            education_match: data.education_match,
                            match_reasons: data.match_reasons,
                            score: data.matchScore || 0,
                            label: data.label
                        });
                    } else {
                        // Chưa có CV, set null để hiển thị message
                        setMatchScore(null);
                        setMatchDetails(null);
                    }
                } else {
                    console.error('Match score API returned error:', data.error || data.message);
                    setMatchScore(null);
                    setMatchDetails(null);
                }
            } catch (error) {
                console.error('Error fetching match score:', error);
                setMatchScore(null);
                setMatchDetails(null);
            } finally {
                setLoadingMatchScore(false);
            }
        };

        if (loginData && id) {
            fetchMatchScore();
        }
    }, [loginData, id]);

    useEffect(() => {
        // Chỉ fetch applicants data nếu user là employer hoặc admin
        // Candidate không cần xem danh sách applicants
        if (job && job.applicants && job.applicants.length > 0 && loginData && (loginData.role === 'employer' || loginData.role === 'admin')) {
            const fetchApplicantsData = async () => {
                try {
                    const token = localStorage.getItem('usertoken');
                    if (!token) {
                        console.warn('No token for fetching applicants data');
                        return;
                    }

                    const response = await fetch(`http://localhost:8080/users/all-users`, {
                        headers: {
                            'Authorization': token.startsWith('Bearer') ? token : `Bearer ${token}`
                        }
                    });
                    
                    if (!response.ok) {
                        // Không throw error, chỉ log để không ảnh hưởng đến trải nghiệm
                        if (response.status === 401) {
                            console.warn('Unauthorized to fetch applicants data');
                        } else {
                            console.warn('Failed to fetch applicants data:', response.status);
                        }
                        return;
                    }

                    const data = await response.json();

                    const filteredApplicants = data.filter(app => {
                        return job.applicants.some(jobApplicant => jobApplicant.applicant === app._id);
                    });

                    setApplicants(filteredApplicants);
                } catch (error) {
                    // Chỉ log error, không ảnh hưởng đến UI
                    console.warn('Error fetching applicants data:', error.message);
                }
            };

            fetchApplicantsData();
        } else {
            // Nếu không phải employer/admin hoặc không có applicants, set empty array
            setApplicants([]);
        }
    }, [job, loginData]);


    const handleApplyClick = (e) => {
        e.preventDefault();
        
        // Kiểm tra đăng nhập
        const token = localStorage.getItem('usertoken');
        const user = localStorage.getItem('user');
        if (!token || !user) {
            toast.error('Vui lòng đăng nhập để ứng tuyển');
            navigate('/login');
            return;
        }

        // Kiểm tra CV - BẮT BUỘC phải có CV trước khi ứng tuyển
        if (!hasCV) {
            toast.error('Vui lòng tải CV lên trước khi ứng tuyển. Vào phần "Tạo CV" để tải CV.');
            navigate('/cv/manager');
            return;
        }

        // Redirect đến trang application form
        navigate(`/application-form/${id}`);
    }

    return (
        <div className='max-w-scren-2xl  w-full md:w-5/6 lg:w-6/8 container mt-2 mx-auto xl:px-24 px-4 '>

            <div className=' bg-[#efefef] mx-auto py-12 md:px-14 px-8 rounded-lg'>

                <div className='flex flex-col lg:flex-row  gap-8'>

                    {/* JOB DETAILS */}
                    {
                        job &&
                        <div className='w-full'>

                            {/* BASIC DETAILS */}
                            <div className='flex items-center flex-wrap justify-center md:justify-normal'>
                                <div className='mx-4 my-3 text-center md:text-left md:my-0'>
                                    <h1 className='text-xl md:text-2xl font-bold'>{job.jobTitle}</h1>
                                    <p className='text-sm text-gray-700'>
                                        Đăng tải - {(() => {
                                            // Ưu tiên createdAt, nếu không có thì dùng updatedAt
                                            let dateToUse = job.createdAt || job.updatedAt;
                                            
                                            // Nếu vẫn không có, lấy timestamp từ ObjectId (8 ký tự đầu của _id là timestamp)
                                            if (!dateToUse && job._id) {
                                                try {
                                                    const idStr = job._id.toString();
                                                    if (idStr.length === 24) {
                                                        // ObjectId có 24 ký tự hex, 8 ký tự đầu là timestamp (4 bytes)
                                                        const timestampHex = idStr.substring(0, 8);
                                                        const timestamp = parseInt(timestampHex, 16) * 1000;
                                                        dateToUse = new Date(timestamp);
                                                    }
                                                } catch (e) {
                                                    console.error('Error parsing ObjectId timestamp:', e);
                                                }
                                            }
                                            
                                            if (dateToUse) {
                                                return new Date(dateToUse).toLocaleDateString('vi-VN', { 
                                                    day: '2-digit', 
                                                    month: '2-digit', 
                                                    year: 'numeric' 
                                                });
                                            }
                                            return 'N/A';
                                        })()}
                                    </p>
                                </div>
                            </div>

                            {/* ADDITIONALS */}
                            <div className='my-4 gap-2 grid grid-cols-2 sm:grid-cols-4'>
                                <div className='bg-blue-300 rounded-lg py-4 md:py-5 text-center'>
                                    <h2 className='text-xs md:text-md font-semibold text-gray-700'>Loại việc làm</h2><p className='text-sm md:text-lg font-bold'>{job.employmentType}</p>
                                </div>
                                <div className='bg-green-300 rounded-lg py-4 md:py-5 text-center'>
                                    <h2 className='text-xs md:text-md font-semibold text-gray-700'>Mức lương</h2><p className='text-sm md:text-lg font-bold'>{job.salary}</p>
                                </div>
                                <div className='bg-blue-300 rounded-lg py-4 md:py-5 text-center'>
                                    <h2 className='text-xs md:text-md font-semibold text-gray-700'>Địa điểm</h2><p className='text-sm md:text-lg font-bold'>{job.location}</p>
                                </div>
                                <div className='bg-green-300 rounded-lg py-4 md:py-5 text-center'>
                                    <h2 className='text-xs md:text-md font-semibold text-gray-700'>Ứng viên</h2><p className='text-sm md:text-lg font-bold'>{applicationsCount}</p>
                                </div>
                            </div>

                            {/* AI Analysis Section - Chỉ hiển thị cho candidate đã login */}
                            {loginData && loginData.role === 'candidate' && (
                                <div className='my-6'>
                                    {/* Header Section */}
                                    <div className='bg-gradient-to-r from-blue-600 to-purple-600 rounded-t-lg p-4'>
                                        <h2 className='text-xl font-bold text-white flex items-center gap-2'>
                                            <span>🤖</span>
                                            <span>Phân Tích Độ Phù Hợp Với AI</span>
                                        </h2>
                                        <p className='text-blue-100 text-sm mt-1'>
                                            AI phân tích CV của bạn với công việc này theo 4 tiêu chí
                                        </p>
                                    </div>
                                    
                                    {/* Content Section */}
                                    <div className='bg-white rounded-b-lg border-2 border-blue-200 p-6 space-y-4'>
                                        {loadingMatchScore ? (
                                            <div className='text-center py-8'>
                                                <div className='inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mb-3'></div>
                                                <p className='text-gray-600'>Đang phân tích CV của bạn...</p>
                                                <p className='text-sm text-gray-500 mt-2'>Có thể mất 10-30 giây</p>
                                            </div>
                                        ) : matchScore !== null && matchScore !== undefined ? (
                                            <>
                                                {/* Match Score Bar */}
                                                <div className='bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200'>
                                                    <MatchScoreBar score={matchScore} size="normal" />
                                                </div>
                                                
                                                {/* Chi tiết match nếu có */}
                                                {matchDetails && (
                                                    <MatchDetailsCard analysis={matchDetails} />
                                                )}
                                            </>
                                        ) : (
                                            <div className='text-center py-8 bg-yellow-50 rounded-lg border border-yellow-200'>
                                                <span className='text-4xl mb-3 block'>📄</span>
                                                <p className='text-gray-700 font-medium mb-2'>
                                                    Chưa có CV để phân tích
                                                </p>
                                                <p className='text-sm text-gray-600 mb-4'>
                                                    Upload CV để AI phân tích độ phù hợp với công việc này
                                                </p>
                                                <Link
                                                    to="/cv/manager"
                                                    className='inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium'
                                                >
                                                    Upload CV ngay
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* JOB DESCRIPTION */}
                            <div className='px-1'>
                                <h2 className='my-2 font-bold'>Mô tả công việc</h2>
                                <p className='text-sm md:text-base text-justify '>
                                    {job.description}
                                </p>
                            </div>
                        </div>
                    }
                </div>

                {/* Actions */}
                <div className='mt-8'>
                    <div className='px-2 flex flex-wrap gap-3 mb-4'>
                        {loginData && loginData.role === 'candidate' && (
                            <>
                                <Link 
                                    to={`/interview-practice/${id}`}
                                    className='inline-block bg-purple-600 text-white text-sm font-medium py-2 px-4 rounded-md hover:bg-purple-700 transition-colors'
                                >
                                    💬 Luyện tập phỏng vấn
                                </Link>
                            </>
                        )}
                    </div>
                    
                    {/* Apply button */}
                    <div className='px-2'>
                        {
                            job && applicants &&
                                job.applicants.some(jobApplicant => {
                                    return applicants.some(app => {
                                        return jobApplicant.applicant === app._id
                                    })
                                }) ?
                                <Link to={`/application-form/${job._id}`}>
                                    <div className='flex justify-center'>
                                        <button type="button" className='block bg-secondary text-white text-md font-medium py-2 px-12 md:px-16 rounded-md hover:opacity-90 transition-opacity shadow-md hover:shadow-lg'>Ứng tuyển ngay</button>
                                    </div>
                                </Link>
                                :
                                <div className='flex justify-center'>
                                    <button 
                                        type="button"
                                        onClick={handleApplyClick}
                                        disabled={loadingCV || (loginData && loginData.role === 'candidate' && !hasCV)}
                                        className={`block text-md font-medium py-2 px-12 md:px-16 rounded-md transition-opacity shadow-md hover:shadow-lg ${
                                            loadingCV || (loginData && loginData.role === 'candidate' && !hasCV)
                                                ? 'bg-gray-400 text-white cursor-not-allowed'
                                                : 'bg-secondary text-white hover:opacity-90'
                                        }`}
                                        title={loginData && loginData.role === 'candidate' && !hasCV ? 'Vui lòng tải CV lên trước khi ứng tuyển' : ''}
                                    >
                                        {loadingCV ? 'Đang kiểm tra...' : 'Ứng tuyển ngay'}
                                    </button>
                                    {loginData && loginData.role === 'candidate' && !hasCV && !loadingCV && (
                                        <div className='w-full mt-2 text-center'>
                                            <p className='text-sm text-red-600 mb-2'>
                                                ⚠️ Bạn cần tải CV lên trước khi ứng tuyển
                                            </p>
                                            <Link 
                                                to="/cv/manager"
                                                className='inline-block bg-blue-600 text-white text-sm font-medium py-2 px-6 rounded-md hover:bg-blue-700 transition-colors'
                                            >
                                                📄 Đi đến trang Tạo CV
                                            </Link>
                                        </div>
                                    )}
                                </div>
                        }
                    </div>
                </div>
                <div className='text-center'>
                    <p className='hover:underline text-xs md:text-sm mt-8'>Bằng cách ứng tuyển công việc trên, bạn đồng ý với các điều khoản và điều kiện của chúng tôi.</p>
                </div>
            </div>
            
            <SimilarJobs />
        </div>
    )
}
