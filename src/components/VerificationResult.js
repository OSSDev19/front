/**
 * 검증 결과 표시 컴포넌트
 */

import React from 'react';

const VerificationResult = ({ result, isLoading, error }) => {
    const renderLoadingState = () => (
        <div className="verification-loading">
            <div className="loading-spinner"></div>
            <p>🤖 AI가 의료정보를 분석 중입니다...</p>
            <small>⏱️ 잠시만 기다려주세요.</small>
        </div>
    );

    const renderErrorState = () => (
        <div className="verification-error">
            <h3>❌ 검증 실패</h3>
            <p>{error}</p>
            <div className="error-help">
                <small>
                    🔧 AI 백엔드 서버가 실행 중인지 확인해주세요<br />
                    🌐 네트워크 연결을 확인해주세요<br />
                    🔄 잠시 후 다시 시도해주세요
                </small>
            </div>
        </div>
    );

    const renderResultState = () => {
        if (!result) {
            return (
                <div className="verification-placeholder">
                    <p>🔍 검증 버튼을 눌러주세요.</p>
                    <small>📊 선택한 텍스트의 의료정보 신뢰도를 확인할 수 있습니다.</small>
                </div>
            );
        }

        // 결과 분석 - 판단 결과를 우선적으로 확인
        let resultTitle = "🔍 검증 결과";
        let resultClass = "verification-content";
        
        if (result.answer) {
            if (result.answer.includes("판단: 맞음")) {
                resultTitle = "✅ 신뢰할 수 있는 정보";
                resultClass = "verification-content safe";
            } else if (result.answer.includes("판단: 틀림")) {
                resultTitle = "❌ 잘못된 정보";
                resultClass = "verification-content unsafe";
            } else if (result.answer.includes("판단할 수 없습니다")) {
                resultTitle = "⚠️ 추가 확인 필요";
                resultClass = "verification-content warning";
            }
        }

        return (
            <div className={resultClass}>
                <div className="verification-answer">
                    {result.answer}
                </div>
                
                {result.verification_details && (
                    <div className="verification-details">
                        <div className="details-summary">
                            <span className="confidence-score">
                                📈 신뢰도: {result.verification_details.confidence_score?.toFixed(1)}%
                            </span>
                            <span className={`risk-level risk-${result.verification_details.risk_level}`}>
                                ⚠️ 위험도: {result.verification_details.risk_level}
                            </span>
                        </div>
                        
                        {result.verification_details.warnings && 
                         result.verification_details.warnings.length > 0 && (
                            <div className="warnings">
                                {result.verification_details.warnings.map((warning, index) => (
                                    <div key={index} className="warning-item">
                                        🚨 {warning}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {result.sources && result.sources.length > 0 && (
                    <div className="sources-info">
                        <small>
                            📚 {result.sources.length}개의 의료 문서에서 관련 정보를 찾았습니다.
                        </small>
                    </div>
                )}

                <div className="disclaimer">
                    <small>
                        ⚠️ 이 정보는 참고용이며, 정확한 진단과 치료는 의료진과 상담하세요.
                    </small>
                </div>
            </div>
        );
    };

    return (
        <div className="card">
            <h2 className="card-title">
                {!isLoading && !error && result && result.answer ? 
                    (result.answer.includes("판단: 맞음") ? "✅ 신뢰할 수 있는 정보" :
                     result.answer.includes("판단: 틀림") ? "❌ 잘못된 정보" :
                     result.answer.includes("판단할 수 없습니다") ? "⚠️ 추가 확인 필요" :
                     "🔍 검증 결과") : 
                    "🔍 검증 결과"}
            </h2>
            <div className="card-content verification-result">
                {isLoading && renderLoadingState()}
                {error && renderErrorState()}
                {!isLoading && !error && renderResultState()}
            </div>
        </div>
    );
};

export default VerificationResult;
