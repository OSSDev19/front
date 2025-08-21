/**
 * 검증 버튼 컴포넌트
 */

import React from 'react';

const VerificationButton = ({ 
    onClick, 
    disabled, 
    isLoading, 
    selectedText 
}) => {
    const getButtonText = () => {
        if (isLoading) return "검증 중...";
        if (!selectedText) return "텍스트를 선택해주세요";
        return "AI 검증 시작";
    };

    const getButtonTitle = () => {
        if (!selectedText) return "먼저 웹페이지에서 텍스트를 선택해주세요";
        if (selectedText.length < 5) return "너무 짧은 텍스트입니다 (최소 5자)";
        if (selectedText.length > 1000) return "텍스트가 너무 깁니다 (최대 1000자)";
        return "선택한 텍스트의 의료정보를 AI가 검증합니다";
    };

    const getButtonIcon = () => {
        if (isLoading) return "⏳";
        if (!selectedText) return "📝";
        return "🔬";
    };

    return (
        <button
            className="verify-button"
            onClick={onClick}
            disabled={disabled || !selectedText || selectedText.length < 5}
            title={getButtonTitle()}
        >
            <span style={{ marginRight: '8px' }}>{getButtonIcon()}</span>
            {getButtonText()}
        </button>
    );
};

export default VerificationButton;
