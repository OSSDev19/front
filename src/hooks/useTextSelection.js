/**
 * 텍스트 선택 관리 훅
 */

import { useState, useEffect } from 'react';

const useTextSelection = () => {
    const [selectedText, setSelectedText] = useState("");

    useEffect(() => {
        // Chrome 확장 프로그램 환경에서만 실행
        if (window.chrome && chrome.storage && chrome.storage.local) {
            // 초기 선택된 텍스트 로드
            chrome.storage.local.get(["selectedText"], function (result) {
                if (result.selectedText) {
                    setSelectedText(result.selectedText);
                }
            });

            // 스토리지 변경 리스너
            const storageListener = (changes, area) => {
                if (area === "local" && changes.selectedText) {
                    setSelectedText(changes.selectedText.newValue || "");
                }
            };

            chrome.storage.onChanged.addListener(storageListener);

            // 클린업
            return () => {
                chrome.storage.onChanged.removeListener(storageListener);
            };
        }
    }, []);

    const clearSelection = () => {
        setSelectedText("");
        if (window.chrome && chrome.storage && chrome.storage.local) {
            chrome.storage.local.set({ selectedText: "" });
        }
    };

    const isValidSelection = (text) => {
        if (!text || typeof text !== 'string') return false;
        const trimmed = text.trim();
        return trimmed.length >= 5 && trimmed.length <= 1000;
    };

    return {
        selectedText,
        setSelectedText,
        clearSelection,
        isValidSelection: isValidSelection(selectedText),
        textLength: selectedText.length
    };
};

export default useTextSelection;
