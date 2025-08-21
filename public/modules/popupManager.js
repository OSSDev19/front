/**
 * 팝업 관리 모듈
 * 텍스트 선택 시 나타나는 검증 버튼 팝업을 관리합니다
 */

class PopupManager {
    constructor() {
        this.popup = null;
        this.originalPopupRect = null;
        this.selectedRange = null; // 드래그한 텍스트 범위 저장
        this.selectedText = null; // 선택된 텍스트 저장
    }

    /**
     * 텍스트 선택 시 팝업을 표시합니다
     */
    showPopup(selection, selectedText) {
        if (selectedText.length === 0) {
            console.log("선택된 텍스트 없음");
            return;
        }

        console.log("팝업 생성 중, 선택된 텍스트:", selectedText);

        // 기존 팝업 제거
        this.removePopup();

        try {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            console.log("선택 영역 위치:", rect);

            // 선택 범위와 텍스트 저장
            this.selectedRange = range.cloneRange();
            this.selectedText = selectedText;

            // 팝업 엘리먼트 생성
            this.popup = this.createPopupElement();
            
            // 위치 설정
            this.setPopupPosition(rect);
            
            // DOM에 추가
            document.body.appendChild(this.popup);

            // 버튼 이벤트 바인딩
            this.bindPopupEvents(selectedText);

            console.log("팝업이 DOM에 추가됨");

        } catch (error) {
            console.error("팝업 생성 중 오류:", error);
            this.removePopup();
        }
    }

    /**
     * 팝업 엘리먼트를 생성합니다
     */
    createPopupElement() {
        const popup = document.createElement("div");
        popup.id = "text-verifier-popup";
        
        // 배경 제거하고 버튼만 표시
        Object.assign(popup.style, {
            position: "absolute",
            zIndex: "999999",
            background: "transparent",
            border: "none",
            padding: "0",
            pointerEvents: "auto",
            boxShadow: "none"
        });

        // 간단한 검증 버튼 생성
        const button = this.createSimpleButton();
        popup.appendChild(button);

        return popup;
    }

    /**
     * 간단한 검증 버튼을 생성합니다
     */
    createSimpleButton() {
        const button = document.createElement("button");
        button.innerHTML = "검증";
        
        // button-hover-effects 스타일 적용
        Object.assign(button.style, {
            background: "#275efe",
            color: "#fff",
            fontSize: "16px",
            padding: "16px 32px",
            fontFamily: "'Roboto', Arial",
            fontWeight: "500",
            lineHeight: "16px",
            borderRadius: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            outline: "none",
            appearance: "none",
            border: "none",
            textDecoration: "none",
            letterSpacing: "0.5px",
            boxShadow: "0 2px 8px -1px rgba(39, 94, 254, 0.32)",
            transform: "translateY(0) translateZ(0)",
            transition: "transform 0.44s ease, box-shadow 0.44s ease",
            cursor: "pointer",
            width: "auto",
            minWidth: "120px"
        });
        
        // 각 글자를 span으로 감싸기
        const text = button.textContent;
        button.innerHTML = '<div><span>' + text.split('').join('</span><span>') + '</span></div>';
        
        // div 스타일 - 중앙 정렬
        const div = button.querySelector('div');
        Object.assign(div.style, {
            display: "flex",
            overflow: "hidden",
            textShadow: "0 16px 0 #fff",
            alignItems: "center",
            justifyContent: "center",
            width: "100%"
        });
        
        // span 스타일들
        const spans = div.querySelectorAll('span');
        spans.forEach((span, index) => {
            Object.assign(span.style, {
                display: "block",
                backfaceVisibility: "hidden",
                fontStyle: "normal",
                transition: "transform 0.44s ease",
                transform: "translateY(0) translateZ(0)",
                transitionDelay: `${(index + 1) / 20}s`
            });
        });
        
        // 호버 효과
        button.addEventListener("mouseenter", () => {
            Object.assign(button.style, {
                transform: "translateY(-4px) translateZ(0)",
                boxShadow: "0 4px 20px -2px rgba(39, 94, 254, 0.5)"
            });
            
            spans.forEach(span => {
                span.style.transform = "translateY(-16px) translateZ(0)";
            });
        });
        
        button.addEventListener("mouseleave", () => {
            Object.assign(button.style, {
                transform: "translateY(0) translateZ(0)",
                boxShadow: "0 2px 8px -1px rgba(39, 94, 254, 0.32)"
            });
            
            spans.forEach(span => {
                span.style.transform = "translateY(0) translateZ(0)";
            });
        });
        
        return button;
    }

    /**
     * 팝업 위치를 설정합니다
     */
    setPopupPosition(rect) {
        // 드래그한 영역의 정확한 중앙에 위치하도록 조정
        const popupLeft = rect.left + (rect.width / 2) + window.scrollX - 60; // 영역 중앙 정렬
        const popupTop = rect.top + (rect.height / 2) + window.scrollY - 20; // 영역 중앙 정렬

        Object.assign(this.popup.style, {
            left: `${popupLeft}px`,
            top: `${popupTop}px`
        });

        console.log("팝업 위치 설정:", popupLeft, popupTop);
    }

    /**
     * 팝업 이벤트를 바인딩합니다
     */
    bindPopupEvents(selectedText) {
        const button = this.popup.querySelector("button");
        
        button.addEventListener("click", (event) => {
            event.stopPropagation();
            console.log("검증 버튼 클릭됨");
            
            // API 모듈에 이벤트 발생 알림
            if (window.verificationAPI) {
                window.verificationAPI.startVerification(selectedText);
            }
        });
    }

    /**
     * 팝업을 제거합니다
     */
    removePopup() {
        if (this.popup) {
            this.popup.remove();
            this.popup = null;
        }
        // 선택 범위와 텍스트도 초기화
        this.selectedRange = null;
        this.selectedText = null;
    }

    /**
     * 스크롤 시 팝업 위치를 업데이트합니다
     */
    updatePositionOnScroll() {
        if (!this.popup || !this.selectedRange) return;
        
        try {
            // 선택된 텍스트가 여전히 유효한지 확인
            const selection = window.getSelection();
            if (!selection || selection.toString().trim() !== this.selectedText) {
                // 선택이 변경되었으면 팝업 제거
                this.removePopup();
                return;
            }
            
            // 현재 선택 범위의 위치 계산
            const rect = this.selectedRange.getBoundingClientRect();
            
            // 팝업 위치 업데이트
            this.setPopupPosition(rect);
            
        } catch (error) {
            console.error("팝업 위치 업데이트 중 오류:", error);
            // 오류 발생 시 팝업 제거
            this.removePopup();
        }
    }

    /**
     * 팝업이 특정 요소를 포함하는지 확인합니다
     */
    containsElement(element) {
        return this.popup && this.popup.contains(element);
    }

    /**
     * 팝업이 현재 표시 중인지 확인합니다
     */
    isVisible() {
        return this.popup !== null;
    }
}

// 전역 인스턴스 생성
window.popupManager = new PopupManager();
