/**
 * Chrome 확장 프로그램 메인 컨텐츠 스크립트
 * 리팩토링된 모듈식 구조
 */

/* global chrome */

class TextVerifierExtension {
    constructor() {
        this.selectionTimeout = null;
        this.isInitialized = false;
        this.init();
    }

    /**
     * 확장 프로그램 초기화
     */
    async init() {
        if (this.isInitialized) return;
        
        try {
            // 네이버 지식iN 검증 버튼 아이콘 숨기기
            this.hideNaverVerificationIcons();
            
            // 모듈들이 로드될 때까지 대기
            await this.waitForModules();
            
            // 이벤트 리스너 등록
            this.registerEventListeners();
            
            this.isInitialized = true;
            console.log("텍스트 검증 확장 프로그램 초기화 완료");
            
    } catch (error) {
            console.error("확장 프로그램 초기화 실패:", error);
        }
    }

    /**
     * 네이버 지식iN 검증 버튼의 돋보기 아이콘 숨기기
     */
    hideNaverVerificationIcons() {
        const style = document.createElement('style');
        style.textContent = `
            /* 네이버 지식iN 검증 버튼 아이콘 숨기기 */
            .kin_btn_verify i,
            .kin_btn_verify .icon,
            .kin_btn_verify svg,
            .kin_btn_verify::before,
            .kin_btn_verify::after,
            [class*="verify"] i,
            [class*="verify"] .icon,
            [class*="verify"] svg,
            [class*="검증"] i,
            [class*="검증"] .icon,
            [class*="검증"] svg {
                display: none !important;
            }
            
            /* 검증 버튼 내부의 아이콘 요소들 숨기기 */
            button[class*="verify"] i,
            button[class*="verify"] .icon,
            button[class*="verify"] svg,
            button[class*="검증"] i,
            button[class*="검증"] .icon,
            button[class*="검증"] svg,
            .btn_verify i,
            .btn_verify .icon,
            .btn_verify svg {
                display: none !important;
            }
            
            /* 돋보기 아이콘 관련 클래스들 숨기기 */
            .icon_search,
            .icon_verify,
            .icon-check,
            .icon-search,
            [class*="magnifying"],
            [class*="search-icon"] {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
        console.log("네이버 검증 버튼 아이콘 숨김 스타일 적용");
    }

    /**
     * 필요한 모듈들이 로드될 때까지 대기합니다
     */
    async waitForModules() {
        const modules = ['popupManager', 'verificationAPI', 'resultManager'];
        const maxAttempts = 50;
        let attempts = 0;

        while (attempts < maxAttempts) {
            const allLoaded = modules.every(module => window[module]);
            
            if (allLoaded) {
                console.log("모든 모듈 로드 완료");
        return;
    }

            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        throw new Error("모듈 로드 시간 초과");
    }

    /**
     * 이벤트 리스너를 등록합니다
     */
    registerEventListeners() {
        // 마우스 업 이벤트 (텍스트 선택 완료)
        document.addEventListener("mouseup", this.handleMouseUp.bind(this));
        
        // 마우스 다운 이벤트 (팝업 외부 클릭)
        document.addEventListener("mousedown", this.handleMouseDown.bind(this));
        
        // 키보드 이벤트 (ESC 키로 팝업 닫기)
        document.addEventListener("keydown", this.handleKeyDown.bind(this));
        
        // 스크롤 이벤트 (팝업 위치 조정)
        window.addEventListener("scroll", this.handleScroll.bind(this));
    }

    /**
     * 마우스 업 이벤트 처리
     */
    handleMouseUp(event) {
        // 타임아웃 클리어
        if (this.selectionTimeout) {
            clearTimeout(this.selectionTimeout);
        }

        // 짧은 지연 후 선택 상태 확인
        this.selectionTimeout = setTimeout(() => {
            this.processTextSelection(event);
        }, 100);
    }

    /**
     * 텍스트 선택 처리
     */
    processTextSelection(event) {
        const selection = window.getSelection();
        const selectedText = selection ? selection.toString().trim() : "";

        console.log("텍스트 선택됨:", selectedText);

        // Chrome storage 업데이트
        this.updateChromeStorage(selectedText);

        // 선택된 텍스트가 유효한지 확인
        if (this.isValidTextSelection(selectedText)) {
            // 팝업이나 결과창 내부에서의 선택은 무시
            if (!this.isPopupClick(event.target) && !this.isResultClick(event.target)) {
                console.log("유효한 텍스트 선택 - 팝업 표시");
                window.popupManager.showPopup(selection, selectedText);
            } else {
                console.log("팝업/결과창 내부 선택 - 무시");
            }
        } else {
            // 선택이 해제되거나 유효하지 않은 경우 팝업 제거
            this.hidePopupIfVisible();
        }
    }

    /**
     * 마우스 다운 이벤트 처리
     */
    handleMouseDown(event) {
        // 팝업이나 결과창 외부를 클릭한 경우에도 팝업을 닫지 않음
        // X 버튼을 통해서만 닫히도록 변경
        console.log("마우스 다운 이벤트 - 팝업 유지");
    }

    /**
     * 키보드 이벤트 처리
     */
    handleKeyDown(event) {
        // ESC 키로도 팝업을 닫지 않음
        // X 버튼을 통해서만 닫히도록 변경
        console.log("키보드 이벤트 - 팝업 유지");
    }

    /**
     * 스크롤 이벤트 처리
     */
    handleScroll() {
        // 스크롤 시 팝업 위치 업데이트 (닫지 않음)
        if (window.popupManager && window.popupManager.isVisible()) {
            window.popupManager.updatePositionOnScroll();
        }
        
        // 결과창도 위치 업데이트
        if (window.resultManager) {
            window.resultManager.updatePositionOnScroll();
        }
    }

    /**
     * Chrome storage 업데이트
     */
    updateChromeStorage(selectedText) {
        try {
            if (chrome && chrome.storage && chrome.storage.local) {
                chrome.storage.local.set({ selectedText: selectedText });
                console.log("스토리지 업데이트:", selectedText);
            }
        } catch (error) {
            // Extension context invalidated 오류 무시
            console.log("확장 프로그램 컨텍스트 오류 (무시됨):", error.message);
        }
    }

    /**
     * 텍스트 선택이 유효한지 확인
     */
    isValidTextSelection(text) {
        if (!text || typeof text !== 'string') return false;
        
        const trimmed = text.trim();
        
        // 길이 체크
        if (trimmed.length < 5 || trimmed.length > 1000) return false;
        
        // 의미있는 텍스트인지 확인 (한글, 영어 포함)
        return /[가-힣a-zA-Z]/.test(trimmed);
    }

    /**
     * 팝업 클릭인지 확인
     */
    isPopupClick(target) {
        // 팝업 매니저가 있는지 확인
        if (!window.popupManager) return false;
        
        // 팝업 내부 클릭 확인
        if (window.popupManager.containsElement(target)) return true;
        
        // 팝업 엘리먼트 직접 확인
        const popup = document.getElementById("text-verifier-popup");
        if (popup && popup.contains(target)) return true;
        
        return false;
    }

    /**
     * 결과창 클릭인지 확인
     */
    isResultClick(target) {
        // 결과 매니저가 있는지 확인
        if (!window.resultManager) return false;
        
        // 결과창 엘리먼트 직접 확인
        const resultContainer = document.getElementById("verification-result-container");
        if (resultContainer && resultContainer.contains(target)) return true;
        
        return false;
    }

    /**
     * 팝업이 현재 표시 중인지 확인
     */
    isPopupVisible() {
        return window.popupManager && window.popupManager.isVisible();
    }

    /**
     * 팝업을 숨깁니다
     */
    hidePopupIfVisible() {
        if (this.isPopupVisible()) {
                console.log("선택 해제됨, 팝업 제거");
            window.popupManager.removePopup();
        }
    }

    /**
     * 모든 팝업을 닫습니다
     */
    closeAllPopups() {
        if (window.popupManager) {
            window.popupManager.removePopup();
        }
        
        if (window.resultManager) {
            window.resultManager.clearAll();
        }
        
        console.log("모든 팝업 닫힘");
    }

    /**
     * 확장 프로그램 정리
     */
    cleanup() {
        if (this.selectionTimeout) {
            clearTimeout(this.selectionTimeout);
        }
        
        this.closeAllPopups();
        
        // 이벤트 리스너 제거는 필요시 추가
        console.log("확장 프로그램 정리 완료");
    }
}

// 페이지 로드 시 확장 프로그램 시작
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new TextVerifierExtension();
    });
} else {
    new TextVerifierExtension();
}
