/**
 * 의료정보 검증 관리 훅
 */

import { useState, useCallback } from 'react';
import apiService from '../services/api';

const useVerification = () => {
    const [verificationResult, setVerificationResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const verifyText = useCallback(async (text) => {
        if (!text || text.trim().length === 0) {
            setError("검증할 텍스트를 선택해주세요!");
            return;
        }

        setIsLoading(true);
        setError(null);
        setVerificationResult(null);

        try {
            const result = await apiService.verifyMedicalInfo(text);
            setVerificationResult(result);
            setError(null);
        } catch (err) {
            console.error("검증 중 오류:", err);
            setError(err.message);
            setVerificationResult(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const clearVerification = useCallback(() => {
        setVerificationResult(null);
        setError(null);
        setIsLoading(false);
    }, []);

    const retry = useCallback((text) => {
        if (text) {
            verifyText(text);
        }
    }, [verifyText]);

    return {
        verificationResult,
        isLoading,
        error,
        verifyText,
        clearVerification,
        retry
    };
};

export default useVerification;
