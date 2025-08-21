/**
 * 텍스트 선택 영역 컴포넌트
 */

import React from 'react';

const TextSelector = ({ selectedText, onTextChange }) => {
    return (
        <div className="card">
            <h2 className="card-title">📋 선택한 내용</h2>
            <div className="card-content">
                {selectedText ? (
                    <div>
                        <p>{selectedText}</p>
                        <div className="text-info">
                            <small>
                                📊 {selectedText.length}자 선택됨
                                {selectedText.length > 500 && (
                                    <span className="text-warning"> ⚠️ (너무 긴 텍스트)</span>
                                )}
                            </small>
                        </div>
                    </div>
                ) : (
                    <p className="text-placeholder">
                        🌐 웹페이지에서 텍스트를 선택하세요.
                        <br />
                        <small>💊 의료나 약품 관련 정보를 선택하면 AI가 검증해드립니다.</small>
                    </p>
                )}
            </div>
        </div>
    );
};

export default TextSelector;
