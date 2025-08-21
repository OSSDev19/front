/**
 * 검증 API 모듈
 * 백엔드 API 호출 및 결과 처리를 담당합니다
 */

class VerificationAPI {
    constructor() {
        // 설정 파일에서 서버 주소 가져오기 (설정 파일이 없으면 기본값 사용)
        this.baseURL = window.CONFIG ? window.CONFIG.API_BASE_URL : 'http://localhost:8000';
        this.timeout = window.CONFIG ? window.CONFIG.TIMEOUT : 30000;
        this.currentRequest = null;
        
        console.log(`🔗 API 베이스 URL: ${this.baseURL}`);
    }

    /**
     * 확장 프로그램 컨텍스트 유효성 검사
     */
    isExtensionValid() {
        try {
            return chrome && chrome.runtime && chrome.runtime.id;
        } catch (error) {
            return false;
        }
    }

    /**
     * 검증 프로세스를 시작합니다
     */
    async startVerification(selectedText) {
        // 기존 요청 취소
        this.cancelCurrentRequest();
        
        // 로딩 상태 표시
        this.showLoadingState(selectedText);
        
        // 확장 프로그램 유효성 검사
        if (!this.isExtensionValid()) {
            console.log("확장 프로그램 컨텍스트가 무효화됨");
            this.showErrorResult(
                selectedText, 
                "확장 프로그램을 새로고침했습니다. 페이지를 새로고침(F5)한 후 다시 시도해주세요."
            );
            return;
        }

        try {
            const result = await this.callVerificationAPI(selectedText);
            this.showSuccessResult(selectedText, result);
        } catch (error) {
            console.error("API 호출 실패:", error);
            this.showErrorResult(selectedText, this.getErrorMessage(error));
        }
    }

    /**
     * 검증 API를 호출합니다
     */
    async callVerificationAPI(selectedText) {
        const controller = new AbortController();
        this.currentRequest = controller;

        // 타임아웃 설정
        const timeoutId = setTimeout(() => {
            controller.abort();
        }, this.timeout);

        try {
            const response = await fetch(`${this.baseURL}/api/query`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ query: selectedText }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
            }

            const data = await response.json();
            
            if (!data || !data.answer) {
                throw new Error("서버 응답에 답변이 없습니다.");
            }

            return data;

        } catch (error) {
            clearTimeout(timeoutId);
            this.currentRequest = null;
            
            if (error.name === 'AbortError') {
                throw new Error("요청 시간이 초과되었습니다. 다시 시도해주세요.");
            }
            
            throw error;
        }
    }

    /**
     * 현재 진행 중인 요청을 취소합니다
     */
    cancelCurrentRequest() {
        if (this.currentRequest) {
            this.currentRequest.abort();
            this.currentRequest = null;
        }
    }

    /**
     * 로딩 상태를 표시합니다
     */
    showLoadingState(selectedText) {
        if (window.resultManager) {
            window.resultManager.showLoading(selectedText);
        }
    }

    /**
     * 성공 결과를 표시합니다
     */
    showSuccessResult(selectedText, result) {
        if (window.resultManager) {
            window.resultManager.showResult(selectedText, result, true);
        }
    }

    /**
     * 오류 결과를 표시합니다
     */
    showErrorResult(selectedText, errorMessage) {
        if (window.resultManager) {
            window.resultManager.showResult(selectedText, errorMessage, false);
        }
    }

    /**
     * 에러 메시지를 사용자 친화적으로 변환합니다
     */
    getErrorMessage(error) {
        const message = error.message || error.toString();
        
        if (message.includes('Failed to fetch') || message.includes('network')) {
            return "서버에 연결할 수 없습니다. AI 백엔드가 실행 중인지 확인해주세요.";
        }
        
        if (message.includes('timeout') || message.includes('시간')) {
            return "요청 시간이 초과되었습니다. 다시 시도해주세요.";
        }
        
        if (message.includes('500')) {
            return "서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
        }
        
        if (message.includes('400')) {
            return "요청이 잘못되었습니다. 텍스트를 다시 선택해주세요.";
        }
        
        return `검증에 실패했습니다: ${message}`;
    }

    /**
     * 서버 상태를 확인합니다
     */
    async checkServerHealth() {
        try {
            const response = await fetch(`${this.baseURL}/api/health`, {
                method: 'GET',
                timeout: 5000
            });
            
            return response.ok;
        } catch (error) {
            return false;
        }
    }
}

// 전역 인스턴스 생성
window.verificationAPI = new VerificationAPI();
