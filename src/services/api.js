/**
 * API 서비스 모듈
 * 백엔드와의 통신을 담당하는 중앙화된 서비스
 */

class APIService {
    constructor() {
        // 환경변수나 설정에서 서버 주소 가져오기 (개발/프로덕션 대응)
        this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
        this.timeout = 30000; // 30초 타임아웃
        
        console.log(`🔗 React 앱 API 베이스 URL: ${this.baseURL}`);
    }

    /**
     * 기본 HTTP 요청을 처리합니다
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
            },
            timeout: this.timeout
        };

        const mergedOptions = { ...defaultOptions, ...options };

        try {
            // 타임아웃 처리
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);

            const response = await fetch(url, {
                ...mergedOptions,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('요청 시간이 초과되었습니다. 다시 시도해주세요.');
            }
            
            if (error.message.includes('Failed to fetch')) {
                throw new Error('서버에 연결할 수 없습니다. AI 백엔드가 실행 중인지 확인해주세요.');
            }
            
            throw error;
        }
    }

    /**
     * 시스템 상태를 확인합니다
     */
    async healthCheck() {
        try {
            return await this.request('/api/health');
        } catch (error) {
            throw new Error(`시스템 상태 확인 실패: ${error.message}`);
        }
    }

    /**
     * 의료정보 검증 쿼리를 전송합니다
     */
    async verifyMedicalInfo(query) {
        if (!query || typeof query !== 'string' || query.trim().length === 0) {
            throw new Error('검증할 텍스트를 입력해주세요.');
        }

        if (query.length > 1000) {
            throw new Error('텍스트가 너무 깁니다. 1000자 이하로 입력해주세요.');
        }

        try {
            return await this.request('/api/query', {
                method: 'POST',
                body: JSON.stringify({ query: query.trim() })
            });
        } catch (error) {
            throw new Error(`검증 요청 실패: ${error.message}`);
        }
    }

    /**
     * 서버 상태를 간단히 확인합니다
     */
    async ping() {
        try {
            return await this.request('/');
        } catch (error) {
            throw new Error('서버에 연결할 수 없습니다.');
        }
    }
}

// 싱글톤 인스턴스 생성
const apiService = new APIService();

export default apiService;

// 개별 함수 형태로도 내보내기
export const healthCheck = () => apiService.healthCheck();
export const verifyMedicalInfo = (query) => apiService.verifyMedicalInfo(query);
export const ping = () => apiService.ping();
