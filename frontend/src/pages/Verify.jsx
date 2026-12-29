import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const backend_Url = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000').trim().replace(/\/+$/, '');

const Verify = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('loading');
    const [message, setMessage] = useState('');

    const success = searchParams.get('success');
    const orderId = searchParams.get('orderId');
    const sessionId = searchParams.get('session_id');

    useEffect(() => {
        const verifyPayment = async () => {
            if (success !== 'true' || !orderId || !sessionId) {
                setStatus('failed');
                setMessage('Payment was cancelled. No order was charged.');
                toast.error('Payment cancelled');
                return;
            }

            try {
                const response = await axios.post(
                    `${backend_Url}/api/order/verify`,
                    { orderId, sessionId },
                    {
                        headers: {
                            token: localStorage.getItem('token')
                        }
                    }
                );

                if (response.data.success) {
                    setStatus('success');
                    setMessage('Payment successful. Your order has been placed.');
                    toast.success('Payment Successful!');
                } else {
                    setStatus('failed');
                    setMessage(response.data.message || 'Payment could not be verified.');
                    toast.error(response.data.message || 'Payment could not be verified.');
                }

            } catch (error) {
                console.error('Payment Verification Error:', error);
                setStatus('failed');
                setMessage('Payment verification failed. If money was taken, check My Orders.');
                toast.error('Payment verification failed');
            }
        };

        verifyPayment();
    }, [success, orderId, sessionId]);

    if (status === 'loading') {
        return (
            <div className='min-h-[60vh] flex items-center justify-center'>
                <div className='w-24 h-24 border-8 border-t-gray-500 border-gray-200 rounded-full animate-spin'></div>
            </div>
        );
    }

    return (
        <div className='min-h-[60vh] flex flex-col items-center justify-center text-center gap-4'>
            <h1 className='text-2xl font-medium text-gray-800'>
                {status === 'success' ? 'Order confirmed' : 'Payment not completed'}
            </h1>
            <p className='text-gray-600 max-w-md'>{message}</p>
            <button
                onClick={() =>
                    navigate(
                        status === 'success' ? '/orders' : '/cart',
                        status === 'success' ? { state: { justPlaced: true, orderId } } : undefined
                    )
                }
                className='bg-black text-white px-8 py-3 text-sm rounded-lg hover:bg-gray-800 transition-colors cursor-pointer'
            >
                {status === 'success' ? 'VIEW MY ORDERS' : 'BACK TO CART'}
            </button>
        </div>
    );
};

export default Verify;
