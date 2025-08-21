/**
 * AI 기반 의료·약품 정보 검증 메인 앱
 * 리팩토링된 모듈식 구조
 */

import React from "react";
import "./App.css";

// 커스텀 훅
import useTextSelection from "./hooks/useTextSelection";
import useVerification from "./hooks/useVerification";

// 컴포넌트
import TextSelector from "./components/TextSelector";
import VerificationButton from "./components/VerificationButton";
import VerificationResult from "./components/VerificationResult";

function App() {
    // 상태 관리 훅 사용
    const { 
        selectedText, 
        isValidSelection, 
        textLength,
        clearSelection 
    } = useTextSelection();
    
    const { 
        verificationResult, 
        isLoading, 
        error, 
        verifyText, 
        clearVerification 
    } = useVerification();

    // 검증 실행 핸들러
    const handleVerify = () => {
        if (!selectedText || !isValidSelection) {
            return;
        }
        verifyText(selectedText);
    };

    // 결과 초기화 핸들러
    const handleClear = () => {
        clearSelection();
        clearVerification();
    };

    return (
        <div className="App">
            <header className="App-header">
                <h1>AI 기반 의료·약품 정보 검증</h1>
                <div className="version-info">v2.0 (리팩토링 버전)</div>
            </header>
            
            <main>
                <TextSelector 
                    selectedText={selectedText}
                    textLength={textLength}
                />
                
                <div className="action-buttons">
                    <VerificationButton
                        onClick={handleVerify}
                        disabled={isLoading || !isValidSelection}
                        isLoading={isLoading}
                        selectedText={selectedText}
                    />
                    
                    {(selectedText || verificationResult) && (
                        <button 
                            className="clear-button"
                            onClick={handleClear}
                            disabled={isLoading}
                        >
                            🔄 초기화
                        </button>
                    )}
                </div>
                
                <VerificationResult
                    result={verificationResult}
                    isLoading={isLoading}
                    error={error}
                />
            </main>
        </div>
    );
}

export default App;
