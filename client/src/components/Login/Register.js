import React from 'react'
import { useState, useEffect } from 'react'
import { useForm, SubmitHandler } from "react-hook-form"
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'

export const Register = () => {

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: {
            userName: "",
            userEmail: "",
            userPassword: "",
            gender: "",
            address: "",
            role: "",
            isAssigned: false,
            applications: []
        }
    })

    const [redirect, setRedirect] = useState(false);
    // TẠM THỜI BỎ - không dùng nữa
    // const [showVerificationMessage, setShowVerificationMessage] = useState(false);
    // const [registeredEmail, setRegisteredEmail] = useState('');

    useEffect(() => {
        if (redirect) {
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000); // Giảm thời gian chờ từ 4s xuống 2s
        }
    }, [redirect]);

    const onSubmit = async (data) => {
        console.log(data)
        try {
            const response = await fetch("http://localhost:8080/auth/register", {
                method: "POST",
                headers: {'content-type' : 'application/json'},
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            console.log(result);
            
            if (result.success) {
                // TẠM THỜI BỎ XÁC THỰC EMAIL - tự động redirect về login
                toast.success(result.message || "Đăng ký thành công!");
                setRedirect(true);
            } else {
                const errorMessage = result.error || result.message || "Không thể đăng ký";
                toast.error(errorMessage);
                console.error('Register error:', result);
            }
        } catch (err) {
            console.error('Network error:', err);
            toast.error("Không thể kết nối đến server. Vui lòng thử lại sau");
        }
    }

    return (
        <div className='max-w-scren-2xl w-full md:w-4/6 lg:w-3/5 container mt-8 mb-8 mx-auto px-4'>
            <div className='bg-[#e7e7e7] mx-auto py-8 px-6 md:px-12 rounded-lg shadow-lg'>

                {/* TẠM THỜI BỎ PHẦN XÁC THỰC EMAIL */}
                {/* FORM */}
                <form onSubmit={handleSubmit(onSubmit)}>
                            <div className='w-full'>
                                <div className='mb-6'>
                                    <h1 className='text-2xl md:text-3xl font-bold text-center text-gray-800 mb-2'>Đăng ký</h1>
                                    <p className='text-sm text-gray-600 text-center'>Tạo tài khoản mới để bắt đầu tìm việc làm</p>
                                </div>

                        <div className='space-y-4 mb-6'>
                            <div>
                                <label className='block mb-2 text-sm font-medium text-gray-700'>Họ và tên</label>
                                <input type='text' required {...register("userName")} placeholder='VD: Nguyễn Văn A' className='w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-sm'></input>
                            </div>
                            <div>
                                <label className='block mb-2 text-sm font-medium text-gray-700'>Email</label>
                                {/* Cho phép đăng ký bằng bất kỳ email nào - không có hạn chế domain */}
                                <input type='email' required {...register("userEmail")} placeholder='VD: nguyenvana@gmail.com (hoặc bất kỳ email nào)' className='w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-sm'></input>
                            </div>
                            <div>
                                <label className='block mb-2 text-sm font-medium text-gray-700'>Mật khẩu</label>
                                <input type='password' required {...register("userPassword")} placeholder='Tạo mật khẩu mạnh' className='w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-sm'></input>
                            </div>
                            <div>
                                <label className='block mb-2 text-sm font-medium text-gray-700'>Giới tính</label>
                                <div className='flex gap-6'>
                                    <label className='flex items-center cursor-pointer'>
                                        <input {...register(`gender`, { required: true })} type="radio" value="Male" className='mr-2' />
                                        <span className='text-sm'>Nam</span>
                                    </label>
                                    <label className='flex items-center cursor-pointer'>
                                        <input {...register(`gender`, { required: true })} type="radio" value="Female" className='mr-2' />
                                        <span className='text-sm'>Nữ</span>
                                    </label>
                                </div>
                            </div>
                            <div>
                                <label className='block mb-2 text-sm font-medium text-gray-700'>Địa chỉ</label>
                                <input type='text' required {...register("address")} placeholder='VD: 123 Đường ABC, Quận XYZ, TP.HCM' className='w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all placeholder:text-sm'></input>
                            </div>
                            <div>
                                <label className='block mb-2 text-sm font-medium text-gray-700'>Loại người dùng</label>
                                <select {...register("role", { required: true })} className='w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all'>
                                    <option value="candidate">Ứng viên (Tìm việc)</option>
                                    <option value="employer">Nhà tuyển dụng (Đăng tin tuyển dụng)</option>
                                </select>
                            </div>
                        </div>

                        {/* Submit button */}
                        <div className='mb-4'>
                            <button type='submit' className='w-full bg-secondary text-white text-md font-medium py-3 rounded-md hover:opacity-90 transition-opacity shadow-md hover:shadow-lg'>Đăng ký</button>
                        </div>
                    </div>
                </form>
                
                <div className='text-center pt-4 border-t border-gray-300'>
                    <Link to='/login'>
                        <p className='text-sm text-gray-600 hover:text-primary hover:underline transition-colors'>Đã có tài khoản? Đăng nhập tại đây!</p>
                    </Link>
                </div>
            </div>
        </div>
    )
}
