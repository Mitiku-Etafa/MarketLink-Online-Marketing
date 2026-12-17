import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, ArrowRight, Mail } from 'lucide-react';
import authService from '../services/authService';

const VerifyEmailPage = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const pendingEmail = searchParams.get('email') || '';
    const isPending = searchParams.get('pending') === '1' && Boolean(pendingEmail);
    const [verificationStatus, setVerificationStatus] = useState('loading'); // loading, success, error
    const [verificationMessage, setVerificationMessage] = useState('Verifying your email...');
    const [resending, setResending] = useState(false);
    const [resendMessage, setResendMessage] = useState('');
    const verificationStarted = React.useRef(false);
    const status = token ? verificationStatus : 'error';
    const message = token
        ? verificationMessage
        : 'This verification link is missing its token. Please request a new verification email.';

    useEffect(() => {
        if (!token || verificationStarted.current) return;

        const performVerification = async () => {
            verificationStarted.current = true;
            try {
                const result = await authService.verifyEmail(token);
                if (result.success) {
                    setVerificationStatus('success');
                    setVerificationMessage(result.message);
                } else {
                    setVerificationStatus('error');
                    setVerificationMessage(result.message);
                }
            } catch {
                setVerificationStatus('error');
                setVerificationMessage('An unexpected error occurred during verification.');
            }
        };

        performVerification();
    }, [token]);

    const handleResend = async () => {
        setResending(true);
        setResendMessage('');
        const result = await authService.resendVerification(pendingEmail);
        setResendMessage(result.message || 'Please check your inbox for a verification link.');
        setResending(false);
    };

    if (isPending) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center">
                    <Mail className="w-16 h-16 text-blue-600 mx-auto mb-5" />
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Check your email</h1>
                    <p className="text-gray-600 mb-2">We sent a verification link to</p>
                    <p className="font-semibold text-gray-900 break-all">{pendingEmail}</p>
                    <p className="text-gray-600 mt-4">Open the link in that message to verify your account before signing in.</p>
                    {resendMessage && <p role="status" className="mt-4 text-sm text-blue-700">{resendMessage}</p>}
                    <button type="button" onClick={handleResend} disabled={resending} className="mt-6 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
                        {resending ? 'Sending…' : 'Resend verification email'}
                    </button>
                    <Link to="/login" className="mt-4 inline-block text-blue-700 hover:underline">Return to sign in</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center animate-in fade-in zoom-in duration-500">
                {status === 'loading' && (
                    <div className="flex flex-col items-center">
                        <Loader2 className="w-16 h-16 text-blue-600 animate-spin mb-6" />
                        <h1 className="text-2xl font-bold text-gray-800 mb-2">Verifying...</h1>
                        <p className="text-gray-600">{message}</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="flex flex-col items-center">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle size={48} />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-800 mb-2">Email Verified!</h1>
                        <p className="text-gray-600 mb-8">{message}</p>
                        <Link
                            to="/login"
                            className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                        >
                            Sign In Now <ArrowRight size={20} />
                        </Link>
                    </div>
                )}

                {status === 'error' && (
                    <div className="flex flex-col items-center">
                        <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
                            <XCircle size={48} />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-800 mb-2">Verification Failed</h1>
                        <p className="text-gray-600 mb-8">{message}</p>
                        <div className="flex flex-col gap-3 w-full">
                            <Link
                                to="/register"
                                className="py-4 bg-gray-100 text-gray-800 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                            >
                                Back to Register
                            </Link>
                            <Link
                                to="/"
                                className="text-blue-600 font-medium hover:underline"
                            >
                                Go to Home
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VerifyEmailPage;
