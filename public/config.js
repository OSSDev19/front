/**
 * 확장 프로그램 설정 파일
 * 다른 컴퓨터에서 사용할 때는 이 파일에서 서버 주소를 변경하세요
 */

const CONFIG = {
    // 🔧 서버 설정 - 다른 컴퓨터에서 사용할 때 이 IP를 변경하세요!
    // 
    // 예시:
    // - 같은 컴퓨터: 'localhost' 
    // - 다른 컴퓨터: '192.168.0.17' (현재 서버 컴퓨터의 실제 IP)
    // - 클라우드 서버: 'your-server.com'
    //
    SERVER_HOST: 'localhost',  // ← 여기를 서버 컴퓨터의 IP로 변경!
    SERVER_PORT: 8000,         // 서버 포트 (보통 8000 그대로 사용)
    
    // 자동 생성된 기본 URL
    get API_BASE_URL() {
        return `http://${this.SERVER_HOST}:${this.SERVER_PORT}`;
    },
    
    // 기타 설정
    TIMEOUT: 300000,           // 요청 타임아웃 (5분, 한국어 모델용)
    DEBUG: false               // 디버그 모드
};

// 디버그 정보 출력
if (CONFIG.DEBUG) {
    console.log('📡 AI 의료정보 검증 - 설정 정보:', {
        serverHost: CONFIG.SERVER_HOST,
        serverPort: CONFIG.SERVER_PORT,
        apiBaseURL: CONFIG.API_BASE_URL
    });
}

// 전역에서 사용할 수 있도록 노출
window.CONFIG = CONFIG;
