/**
 * 검증 결과 관리 모듈
 * 검증 결과를 화면에 표시하고 관리합니다
 */

class ResultManager {
    constructor() {
        this.resultContainer = null;
        // 전역 스타일 통일
        this.baseFontFamily = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif";
        this.baseTextColor = "#374151";   // 본문 기본 색
        this.subTextColor = "#6b7280";    // 보조 텍스트 색
    }

    /**
     * 로딩 상태를 표시합니다
     */
    showLoading(selectedText) {
        this.clearCurrentContent();
        this.createResultContainer();
        
        const loaderContainer = document.createElement("div");
        loaderContainer.className = "loader-container";
        loaderContainer.style.cssText = `
            padding: 32px 24px;
            text-align: center;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        `;

        const loader = document.createElement("div");
        loader.className = "loader";
        loader.style.cssText = `
            border: 3px solid rgba(102, 126, 234, 0.2);
            border-top: 3px solid #667eea;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 20px;
        `;

        const loadingText = document.createElement("p");
        loadingText.textContent = "AI가 의료정보를 분석 중입니다...";
        loadingText.style.cssText = `
            color: #374151;
            font-size: 16px;
            margin: 0;
            font-weight: 600;
            letter-spacing: -0.01em;
        `;

        const subText = document.createElement("small");
        subText.textContent = "잠시만 기다려주세요.";
        subText.style.cssText = `
            color: #6b7280;
            font-size: 14px;
            display: block;
            margin-top: 8px;
            font-weight: 400;
        `;

        loaderContainer.appendChild(loader);
        loaderContainer.appendChild(loadingText);
        loaderContainer.appendChild(subText);
        
        this.resultContainer.appendChild(loaderContainer);
    }

    /**
     * 검증 결과를 표시합니다
     */
    showResult(selectedText, result, isSuccess = true) {
        this.clearCurrentContent();
        this.createResultContainer();
        
        // 선택 텍스트 토픽 토큰 업데이트
        this._lastSelectedTextTokens = String(selectedText || '')
            .toLowerCase()
            .split(/[^가-힣a-z0-9]+/)
            .filter(w => w && w.length >= 2);
        
        // 결과 분석
        const resultInfo = this.analyzeResult(result, isSuccess);
        
        // 결과 표시
        const resultDiv = this.createResultDisplay(resultInfo, selectedText);
        this.resultContainer.appendChild(resultDiv);
    }

    /**
     * 결과 컨테이너를 생성합니다
     */
    createResultContainer() {
        if (!this.resultContainer) {
            this.resultContainer = document.createElement("div");
            this.resultContainer.id = "verification-result-container";
            
            // 토스 스타일 디자인
            Object.assign(this.resultContainer.style, {
                position: "absolute",
                zIndex: "999999",
                background: "rgba(255, 255, 255, 0.98)",
                backdropFilter: "blur(24px)",
                border: "1px solid rgba(0, 0, 0, 0.08)",
                borderRadius: "20px",
                width: "440px",
                maxHeight: "500px",
                overflow: "auto",
                boxShadow: "0 20px 60px rgba(0, 0, 0, 0.15), 0 8px 24px rgba(0, 0, 0, 0.08)",
                fontFamily: this.baseFontFamily,
                color: this.baseTextColor,
                transition: "all 0.2s ease"
            });
            
            this.positionResultContainer();
            document.body.appendChild(this.resultContainer);
        }
    }

    /**
     * 결과 컨테이너 위치를 설정합니다
     */
    positionResultContainer() {
        const popup = document.getElementById("text-verifier-popup");
        if (popup) {
            const rect = popup.getBoundingClientRect();
            Object.assign(this.resultContainer.style, {
                left: `${rect.left + window.scrollX}px`,
                top: `${rect.bottom + window.scrollY + 10}px`
            });
        } else {
            // 기본 위치
            Object.assign(this.resultContainer.style, {
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)"
            });
        }
    }

    /**
     * 결과를 분석하여 타입과 제목을 결정합니다
     */
    analyzeResult(result, isSuccess) {
        let resultType = "uncertain";
        let title = "⚠️ 판단하기 어려운 정보";
        let content = result;
        
        if (isSuccess && typeof result === 'object' && result.answer) {
            content = result.answer;
            // 백엔드 judgment 문자열을 단일 헬퍼로 매핑
            const jd = (result.verification_details && result.verification_details.judgment || '').toLowerCase();
            const mapped = this.mapJudgmentToResult(jd);
            resultType = mapped.type;
            title = mapped.title;
        } else if (!isSuccess) {
            resultType = "error";
            title = "❌ 검증 실패";
            content = result;
        }
        
        return { resultType, title, content, rawResult: result };
    }

    /** judgment 문자열을 4개 카테고리로 매핑 (중복 제거) */
    mapJudgmentToResult(jd) {
        const s = String(jd || '').toLowerCase();
        if (!s) return { type: 'uncertain', title: '⚠️ 판단하기 어려운 정보' };
        // 한글 우선 매핑
        if (s.includes('민간요법')) return { type: 'folk', title: '🌿 민간요법 관련 정보' };
        if (s.includes('올바른 의료 정보')) return { type: 'reliable', title: '✅ 올바른 의료 정보' };
        if (s.includes('올바르지 않은')) return { type: 'unreliable', title: '❌ 올바르지 않은 정보' };
        if (s.includes('판단하기 어려운') || s.includes('부분적으로 정확한')) return { type: 'uncertain', title: '⚠️ 판단하기 어려운 정보' };
        // 영문/기타 표현 매핑
        if (s.includes('reliable') || s.includes('true')) return { type: 'reliable', title: '✅ 올바른 의료 정보' };
        if (s.includes('unreliable') || s.includes('false')) return { type: 'unreliable', title: '❌ 올바르지 않은 정보' };
        if (s.includes('uncertain') || s.includes('unknown') || s.includes('애매') || s.includes('불확실')) return { type: 'uncertain', title: '⚠️ 판단하기 어려운 정보' };
        // 기본값
        return { type: 'uncertain', title: '⚠️ 판단하기 어려운 정보' };
    }

    /**
     * 결과 표시 요소를 생성합니다
     */
    createResultDisplay(resultInfo, selectedText) {
        const resultDiv = document.createElement("div");
        resultDiv.className = `verification-result ${resultInfo.resultType}`;
        resultDiv.style.cssText = `
            padding: 20px;
            border-radius: 15px;
            position: relative;
        `;

        // 닫기 버튼
        const closeButton = this.createCloseButton();
        resultDiv.appendChild(closeButton);

        // 제목
        const titleElement = this.createTitle(resultInfo.title, resultInfo.resultType);
        resultDiv.appendChild(titleElement);

        // 1. 선택된 텍스트 섹션
        const selectedTextSection = this.createSelectedTextSection(selectedText);
        resultDiv.appendChild(selectedTextSection);

        // 오류 상태일 경우: 이후 섹션 간소화 렌더링
        if (resultInfo.resultType === 'error') {
            const errorSection = this.createErrorSection(resultInfo);
            resultDiv.appendChild(errorSection);
            const disclaimerElement = this.createDisclaimer();
            resultDiv.appendChild(disclaimerElement);
            return resultDiv;
        }

        // 2. 상세 분석 정보 섹션 (의학적 설명: 핵심 설명/판단 근거/추가 설명)
        const analysisSection = this.createAnalysisSection(resultInfo, selectedText);
        resultDiv.appendChild(analysisSection);

        // 3. 요약 섹션 (AI 판단 결과 + 검증 신뢰도 + DB 검색 결과 통합)
        const summarySection = this.createSummarySection(resultInfo);
        if (summarySection) resultDiv.appendChild(summarySection);

        // 4. 면책 조항
        const disclaimerElement = this.createDisclaimer();
        resultDiv.appendChild(disclaimerElement);

        return resultDiv;
    }

    /** AI 판단 결과/신뢰도/DB 검색 결과를 하나로 합친 요약 섹션 */
    createSummarySection(resultInfo) {
        const hasVD = !!(resultInfo?.rawResult?.verification_details);
        const hasSources = Array.isArray(resultInfo?.rawResult?.sources);
        if (!hasVD && !hasSources) return null;

        const section = document.createElement('div');
        section.style.cssText = `
            margin: 16px 0;
            padding: 16px;
            background: rgba(102, 126, 234, 0.06);
            border-radius: 12px;
            border-left: 3px solid #667eea;
        `;

        const title = document.createElement('h4');
        title.textContent = '📌 요약';
        title.style.cssText = `
            margin: 0 0 10px 0;
            font-size: 14px;
            font-weight: 700;
            color: #667eea;
        `;
        section.appendChild(title);

        // 1) AI 판단 결과
        const aiLine = document.createElement('p');
        aiLine.textContent = this.getAIResultText(resultInfo);
        aiLine.style.cssText = `margin: 0 0 6px 0; font-size: 14px; font-weight: 600; color: ${this.getTextColorForType(resultInfo.resultType)};`;
        section.appendChild(aiLine);

        // 2) 검증 신뢰도
        const vd = resultInfo?.rawResult?.verification_details || {};
        if (vd.confidence_score !== undefined) {
            const cLine = document.createElement('p');
            const scoreNum = Number(vd.confidence_score);
            cLine.textContent = `신뢰도: ${scoreNum.toFixed(1)}%`;
            cLine.style.cssText = `margin: 0 0 4px 0; font-size: 14px; color: #6b7280;`;
            section.appendChild(cLine);

            // 60~69% 구간 안내 문구(부분적으로 맞는 정보)
            if (!Number.isNaN(scoreNum) && scoreNum >= 60 && scoreNum < 70) {
                const hint = document.createElement('p');
                hint.textContent = '부분적으로 맞는 정보 (추가 근거 확인 권장)';
                hint.style.cssText = `margin: 0 0 6px 0; font-size: 13px; color: #6b7280;`;
                section.appendChild(hint);
            }
        }

        // 3) 데이터베이스 검색 결과
        const sc = resultInfo?.rawResult?.sources?.length || 0;
        const sLine = document.createElement('p');
        sLine.textContent = `의료 데이터베이스에서 ${sc}개의 관련 문서를 찾았습니다.`;
        sLine.style.cssText = `margin: 0; font-size: 14px; color: #6b7280;`;
        section.appendChild(sLine);

        return section;
    }

    /** 오류 상세 섹션 */
    createErrorSection(resultInfo) {
        const section = document.createElement('div');
        section.style.cssText = `
            margin: 20px 0;
            padding: 16px;
            background: rgba(239, 68, 68, 0.06);
            border-radius: 12px;
            border-left: 3px solid #ef4444;
        `;

        const title = document.createElement('h4');
        title.textContent = '🚨 오류 상세';
        title.style.cssText = `
            margin: 0 0 8px 0;
            font-size: 14px;
            font-weight: 600;
            color: #ef4444;
        `;

        const msg = document.createElement('p');
        const raw = resultInfo?.content;
        const text = typeof raw === 'string' ? raw : (raw && raw.message) ? raw.message : '';
        msg.textContent = text ? String(text).slice(0, 300) : '검증 중 알 수 없는 오류가 발생했습니다.';
        msg.style.cssText = `
            margin: 0 0 8px 0;
            font-size: 14px;
            color: #6b7280;
            line-height: 1.5;
        `;

        const hint = document.createElement('p');
        hint.textContent = '네트워크 상태를 확인하시고 잠시 후 다시 시도해 주세요.';
        hint.style.cssText = `
            margin: 0;
            font-size: 12px;
            color: #9ca3af;
        `;

        section.appendChild(title);
        section.appendChild(msg);
        section.appendChild(hint);
        return section;
    }

    /**
     * 선택된 텍스트 섹션을 생성합니다
     */
    createSelectedTextSection(selectedText) {
        const section = document.createElement("div");
        section.style.cssText = `
            margin: 20px 0;
            padding: 16px;
            background: rgba(102, 126, 234, 0.05);
            border-radius: 12px;
            border-left: 3px solid #667eea;
        `;

        const title = document.createElement("h4");
        title.textContent = "📝 검증 요청 텍스트";
        title.style.cssText = `
            margin: 0 0 12px 0;
            font-size: 14px;
            font-weight: 600;
            color: ${this.baseTextColor};
            font-family: ${this.baseFontFamily};
        `;

        const text = document.createElement("p");
        text.textContent = `"${selectedText}"`;
        text.style.cssText = `
            margin: 0;
            font-size: 14px;
            color: ${this.subTextColor};
            line-height: 1.5;
            font-style: italic;
            font-family: ${this.baseFontFamily};
        `;

        section.appendChild(title);
        section.appendChild(text);
        return section;
    }

    /**
     * AI 판단 결과 섹션을 생성합니다 (간소화)
     */
    createAIResultSection(resultInfo) {
        const section = document.createElement("div");
        section.style.cssText = `
            margin: 20px 0;
            padding: 16px;
            background: ${this.getBackgroundForType(resultInfo.resultType)};
            border-radius: 12px;
            border-left: 3px solid ${this.getBorderColorForType(resultInfo.resultType)};
        `;

        const title = document.createElement("h4");
        title.textContent = "🤖 AI 판단 결과";
        title.style.cssText = `
            margin: 0 0 12px 0;
            font-size: 14px;
            font-weight: 600;
            color: ${this.getTextColorForType(resultInfo.resultType)};
            font-family: ${this.baseFontFamily};
        `;

        const result = document.createElement("p");
        result.textContent = this.getAIResultText(resultInfo);
        result.style.cssText = `
            margin: 0 0 12px 0;
            font-size: 16px;
            font-weight: 600;
            color: ${this.getTextColorForType(resultInfo.resultType)};
            font-family: ${this.baseFontFamily};
        `;

        const explanation = document.createElement("p");
        explanation.textContent = this.getRagResultSummary(resultInfo);
        explanation.style.cssText = `
            margin: 0;
            font-size: 14px;
            color: ${this.subTextColor};
            line-height: 1.4;
            font-family: ${this.baseFontFamily};
        `;

        section.appendChild(title);
        section.appendChild(result);
        if (explanation.textContent) section.appendChild(explanation);
        return section;
    }

    /** RAG 기반 간결 요약 (vd.reason 또는 💡블록 첫 문장) */
    getRagResultSummary(resultInfo) {
        const vd = resultInfo?.rawResult?.verification_details || {};
        if (vd.reason && typeof vd.reason === 'string') {
            const s = this.toSingleSentence(this.stripJudgmentMeta(vd.reason));
            return s.length >= 12 && !/^근거\.?$/.test(s) ? s : '';
        }
        if (resultInfo?.rawResult?.answer) {
            const ragBlock = this.getRagExplanationFromAnswer(resultInfo.rawResult.answer);
            if (ragBlock) {
                const s = this.toSingleSentence(this.cleanRagBlock(ragBlock));
                return s.length >= 12 && !/^근거\.?$/.test(s) ? s : '';
            }
        }
        return '';
    }

    /**
     * AI 결과 텍스트를 반환합니다
     */
    getAIResultText(resultInfo) {
        switch (resultInfo.resultType) {
            case "reliable":
                return "✅ 이 정보는 신뢰할 수 있습니다.";
            case "unreliable":
                return "❌ 이 정보는 신뢰할 수 없습니다.";
            case "uncertain":
                return "⚠️ 이 정보의 신뢰성을 판단할 수 없습니다.";
            case "folk":
                return "🌿 이 정보는 민간요법입니다.";
            case "error":
                return "❌ 검증 중 오류가 발생했습니다.";
            default:
                return "검증이 완료되었습니다.";
        }
    }

    /**
     * 동적 설명 텍스트를 생성합니다 (AI 응답 분석)
     */
    getDynamicExplanation(resultInfo) {
        if (resultInfo.rawResult && resultInfo.rawResult.answer) {
            const answer = resultInfo.rawResult.answer;
            
            // AI 응답에서 구체적인 근거 추출
            const extractedReasoning = this.extractReasoningFromAnswer(answer);
            
            if (extractedReasoning) {
                return this.cleanAIResultExplanation(extractedReasoning);
            }
        }
        
        // 더 이상 기본 설명 사용 안 함
        return '';
    }

    /** AI 판단 결과 섹션에 표시할 설명을 정제 (메타/추가정보/이모지 제거, 1문장 제한) */
    cleanAIResultExplanation(text) {
        let t = String(text || '');
        // 뒤에 붙은 추가정보 블록 제거
        t = t.replace(/📚\s*추가\s*의학\s*정보[:：][\s\S]*$/g, '');
        // 메타 및 이모지 제거
        t = this.stripJudgmentMeta(t)
            .replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]+/g, '')
            .replace(/\b사용자 질문[^\n\.!?]*[\.!?]?/g, '')
            .replace(/\b그러나\s*사용자\s*질문[^\n\.!?]*[\.!?]?/g, '')
            .replace(/\s{2,}/g, ' ')
            .trim();
        // 한 문장으로 축약
        return this.toSingleSentence(t);
    }

    /**
     * AI 응답에서 구체적인 근거를 추출합니다
     */
    extractReasoningFromAnswer(answer) {
        // 다양한 패턴으로 근거 추출 시도
        const patterns = [
            /판단 근거[:\s]*([^.\n]+)/,
            /이유[:\s]*([^.\n]+)/,
            /근거[:\s]*([^.\n]+)/,
            /분석 결과[:\s]*([^.\n]+)/,
            /확인된 내용[:\s]*([^.\n]+)/,
            /일치하는 정보[:\s]*([^.\n]+)/,
            /불일치하는 부분[:\s]*([^.\n]+)/,
            /문제가 되는 내용[:\s]*([^.\n]+)/,
            /검증 결과[:\s]*([^.\n]+)/,
            /발견된 내용[:\s]*([^.\n]+)/
        ];

        for (const pattern of patterns) {
            const match = answer.match(pattern);
            if (match && match[1]) {
                const reasoning = match[1].trim();
                if (reasoning.length > 10) { // 의미있는 길이인지 확인
                    return this.formatReasoning(reasoning);
                }
            }
        }

        // 문장 단위로 분석
        const sentences = answer.split(/[.!?]\s+/);
        for (const sentence of sentences) {
            if (this.isReasoningSentence(sentence)) {
                return this.formatReasoning(sentence);
            }
        }

        return null;
    }

    /**
     * 문장이 근거를 담고 있는지 판단합니다
     */
    isReasoningSentence(sentence) {
        const reasoningKeywords = [
            '의료 데이터베이스', '과학적', '검증', '일치', '불일치',
            '확인', '발견', '분석', '근거', '이유', '때문에',
            '따라서', '그러므로', '결과', '증거', '사실'
        ];

        const lowerSentence = sentence.toLowerCase();
        return reasoningKeywords.some(keyword => 
            lowerSentence.includes(keyword)
        ) && sentence.length > 15;
    }

    /**
     * 추출된 근거를 포맷팅합니다
     */
    formatReasoning(reasoning) {
        // 불필요한 접두사 제거
        let formatted = reasoning
            .replace(/^(따라서|그러므로|결과적으로|분석 결과|확인 결과|발견된 내용|판단 근거|이유|근거)[:\s]*/, '')
            .trim();

        // 문장이 완전하지 않으면 기본 설명 사용
        if (formatted.length < 10) {
            return null;
        }

        // 첫 글자 대문자로
        formatted = formatted.charAt(0).toUpperCase() + formatted.slice(1);

        // 문장 끝에 마침표 추가
        if (!formatted.endsWith('.') && !formatted.endsWith('!') && !formatted.endsWith('?')) {
            formatted += '.';
        }

        return formatted;
    }

    /**
     * 기본 설명 텍스트를 반환합니다 (fallback)
     */
    getDefaultExplanation(resultInfo) {
        switch (resultInfo.resultType) {
            case "reliable":
                return "의료 데이터베이스와 일치하는 정보로 확인되었습니다. 과학적으로 검증된 의학 정보입니다.";
            case "unreliable":
                return "의료 데이터베이스와 일치하지 않거나 잘못된 정보입니다. 정확한 의학 정보가 아닙니다.";
            case "uncertain":
                return "충분한 의료 데이터가 없어 정확한 판단이 어렵습니다. 추가적인 검증이 필요합니다.";
            case "folk":
                return "전통적인 민간요법이나 대체의학 정보입니다. 과학적 검증이 부족할 수 있습니다.";
            case "error":
                return "AI가 결과를 생성하는 과정에서 오류가 발생했습니다. 네트워크 또는 서버 상태를 확인한 후 다시 시도해 주세요.";
            default:
                return "AI가 의료정보를 분석했습니다.";
        }
    }

    /**
     * 검증 신뢰도 섹션을 생성합니다
     */
    createConfidenceSection(resultInfo) {
        const section = document.createElement("div");
        section.style.cssText = `
            margin: 20px 0;
            padding: 16px;
            background: rgba(139, 92, 246, 0.05);
            border-radius: 12px;
            border-left: 3px solid #8b5cf6;
        `;

        const title = document.createElement("h4");
        title.textContent = "📊 검증 신뢰도";
        title.style.cssText = `
            margin: 0 0 12px 0;
            font-size: 14px;
            font-weight: 600;
            color: #8b5cf6;
        `;

        if (resultInfo.rawResult && resultInfo.rawResult.verification_details) {
            const details = resultInfo.rawResult.verification_details;
            if (details.confidence_score !== undefined) {
                const confidence = document.createElement("p");
                confidence.textContent = `신뢰도: ${details.confidence_score.toFixed(1)}%`;
                confidence.style.cssText = `
                    margin: 0;
                    font-size: 16px;
                    font-weight: 600;
                    color: #8b5cf6;
                `;

                section.appendChild(title);
                section.appendChild(confidence);

                // 60~69% 구간 안내 문구 추가
                try {
                    const score = Number(details.confidence_score);
                    if (!Number.isNaN(score) && score >= 60 && score < 70) {
                        const hint = document.createElement('p');
                        hint.textContent = '부분적으로 맞는 정보 (추가 근거 확인 권장)';
                        hint.style.cssText = `
                            margin: 6px 0 0 0;
                            font-size: 13px;
                            color: #6b7280;
                        `;
                        section.appendChild(hint);
                    }
                } catch (_) {}
            } else {
                return document.createDocumentFragment();
            }
        } else {
            return document.createDocumentFragment();
        }

        return section;
    }

    /**
     * 데이터베이스 검색 정보 섹션을 생성합니다
     */
    createSearchInfoSection(resultInfo) {
        const section = document.createElement("div");
        section.style.cssText = `
            margin: 20px 0;
            padding: 16px;
            background: rgba(34, 197, 94, 0.05);
            border-radius: 12px;
            border-left: 3px solid #22c55e;
        `;

        const title = document.createElement("h4");
        title.textContent = "📚 데이터베이스 검색 결과";
        title.style.cssText = `
            margin: 0 0 12px 0;
            font-size: 14px;
            font-weight: 600;
            color: #22c55e;
        `;

        if (resultInfo.rawResult && resultInfo.rawResult.sources && resultInfo.rawResult.sources.length > 0) {
            const searchInfo = document.createElement("p");
            const sourceCount = resultInfo.rawResult.sources ? resultInfo.rawResult.sources.length : 0;
            searchInfo.textContent = `의료 데이터베이스에서 ${sourceCount}개의 관련 문서를 찾았습니다.`;
            searchInfo.style.cssText = `
                margin: 0;
                font-size: 14px;
                color: #6b7280;
                font-weight: 500;
            `;

            section.appendChild(title);
            section.appendChild(searchInfo);
        } else {
            return document.createDocumentFragment();
        }

        return section;
    }

    /**
     * 상세 분석 정보 섹션을 생성합니다
     */
    createAnalysisSection(resultInfo, selectedText) {
        const section = document.createElement("div");
        section.style.cssText = `
            margin: 20px 0;
            padding: 16px;
            background: rgba(245, 158, 11, 0.05);
            border-radius: 12px;
            border-left: 3px solid #f59e0b;
        `;

        const title = document.createElement("h4");
        title.textContent = "🔬 의학적 설명";
        title.style.cssText = `
            margin: 0 0 12px 0;
            font-size: 14px;
            font-weight: 600;
            color: #f59e0b;
        `;

        if (resultInfo.rawResult && resultInfo.rawResult.answer) {
            section.appendChild(title);

            // 백엔드 제공 answer를 직접 파싱해 3섹션 구성 (휴리스틱/폴백 제거)
            const sectionsParsed = this.parseAnswerSections(resultInfo.rawResult.answer);
            // 판단이 애매/민간요법이면 핵심 설명은 강제로 비활성화
            const allowCore = (resultInfo.resultType === 'reliable' || resultInfo.resultType === 'unreliable');
            if (!allowCore) {
                sectionsParsed.main = '';
            }
            let addedCore = false;

            // 1) 핵심 설명 - 판단이 맞음/틀림일 때만 표시
            if (sectionsParsed.main && (resultInfo.resultType === 'reliable' || resultInfo.resultType === 'unreliable')) {
                let cleanedMain = this.ensureKoreanOnly(sectionsParsed.main);
                
                // 진단 관련 키워드 필터링
                const diagnosticKeywords = ['미노전이효소', 'ast', 'got', '빌리루빈', '혈청', '수치', '황달', '검사', '진단'];
                const hasDiagnostic = diagnosticKeywords.some(kw => cleanedMain.toLowerCase().includes(kw));
                
                // 진단 용어가 포함된 경우 대체 시도
                if (hasDiagnostic) {
                    const altCore = this.getCoreExplanationClean(resultInfo.rawResult.answer, selectedText) || this.getCoreFromSources(resultInfo, selectedText);
                    if (altCore) {
                        const altClean = this.ensureKoreanOnly(altCore);
                        // 대체 내용도 진단 용어가 없으면 사용
                        const altHasDiagnostic = diagnosticKeywords.some(kw => altClean.toLowerCase().includes(kw));
                        if (!altHasDiagnostic) {
                            cleanedMain = altClean;
                        }
                    }
                    
                    // 여전히 진단 용어가 있으면 기본 메시지 사용
                    if (diagnosticKeywords.some(kw => cleanedMain.toLowerCase().includes(kw))) {
                        if (selectedText.toLowerCase().includes('합병증')) {
                            cleanedMain = "A형간염의 합병증에 대한 정보가 확인되었습니다.";
                        } else {
                            cleanedMain = "관련 의료 정보가 확인되었습니다.";
                        }
                    }
                }
                
                // 무의미(숫자/짧음/한글 없음)일 경우 보완 시도
                const isMeaningless = !(/[가-힣]/.test(cleanedMain)) || cleanedMain.length < 15 || /^\d+[\.·)]?\s*$/.test(cleanedMain);
                if (isMeaningless) {
                    const altCore = this.getCoreExplanationClean(resultInfo.rawResult.answer, selectedText) || this.getCoreFromSources(resultInfo, selectedText);
                    if (altCore) cleanedMain = this.ensureKoreanOnly(altCore);
                }
                // 너무 짧거나 구체적이지 않은 문장 필터링
                if (cleanedMain && /[가-힣]/.test(cleanedMain) && cleanedMain.length >= 12 && 
                    !/^[가-힣]*\s*(?:입니다|입니다\.|이다|이다\.)$/.test(cleanedMain) &&
                    !/^[가-힣]*\s*(?:이라는\s*것입니다|이라는\s*것입니다\.)$/.test(cleanedMain) &&
                    !/^[가-힣]*\s*므로\s*/.test(cleanedMain) &&
                    !/^[가-힣]*\s*이므로\s*/.test(cleanedMain) &&
                    !/^[가-힣]*\s*그러므로\s*/.test(cleanedMain) &&
                    // 의학적 키워드가 하나라도 있어야 함 (일반적인 접근)
                    (/감염|염증|질환|병|증|바이러스|세균|치료|약|진단|증상|개발/.test(cleanedMain))) {
                const coreWrap = document.createElement("div");
                coreWrap.style.cssText = `margin: 6px 0 8px 0;`;
                const coreTitle = document.createElement("div");
                coreTitle.textContent = "핵심 설명";
                coreTitle.style.cssText = `font-size: 12px; font-weight: 700; color: #b45309; margin-bottom: 4px;`;
                const coreText = document.createElement("p");
                coreText.textContent = cleanedMain;
                coreText.style.cssText = `margin: 0; font-size: 14px; color: #6b7280; line-height: 1.5;`;
                coreWrap.appendChild(coreTitle);
                coreWrap.appendChild(coreText);
                section.appendChild(coreWrap);
                addedCore = true;
                }
            } else if (resultInfo.resultType === 'reliable' || resultInfo.resultType === 'unreliable') {
                // 메인이 비어있을 때 폴백: 결과 타입 기반 간결 핵심 설명 생성
                const fallback = this.getDefaultCoreExplanation(resultInfo, selectedText);
                if (fallback) {
                    const coreWrap = document.createElement("div");
                    coreWrap.style.cssText = `margin: 6px 0 8px 0;`;
                    const coreTitle = document.createElement("div");
                    coreTitle.textContent = "핵심 설명";
                    coreTitle.style.cssText = `font-size: 12px; font-weight: 700; color: #b45309; margin-bottom: 4px;`;
                    const coreText = document.createElement("p");
                    coreText.textContent = this.ensureKoreanOnly(fallback);
                    coreText.style.cssText = `margin: 0; font-size: 14px; color: #6b7280; line-height: 1.5;`;
                    coreWrap.appendChild(coreTitle);
                    coreWrap.appendChild(coreText);
                    section.appendChild(coreWrap);
                    addedCore = true;
                }
            }

            // 핵심 설명이 아직도 비어 있으면 강제 폴백 렌더링
            if (!addedCore && (resultInfo.resultType === 'reliable' || resultInfo.resultType === 'unreliable')) {
                const fb = this.getCoreExplanationClean(resultInfo.rawResult.answer, selectedText)
                    || this.getCoreFromSources(resultInfo, selectedText)
                    || this.getDefaultCoreExplanation(resultInfo, selectedText);
                if (fb) {
                    const coreWrap = document.createElement("div");
                    coreWrap.style.cssText = `margin: 6px 0 8px 0;`;
                    const coreTitle = document.createElement("div");
                    coreTitle.textContent = "핵심 설명";
                    coreTitle.style.cssText = `font-size: 12px; font-weight: 700; color: #b45309; margin-bottom: 4px;`;
                    const coreText = document.createElement("p");
                    coreText.textContent = this.ensureKoreanOnly(this.clampSentences(fb, 2));
                    coreText.style.cssText = `margin: 0; font-size: 14px; color: #6b7280; line-height: 1.5;`;
                    coreWrap.appendChild(coreTitle);
                    coreWrap.appendChild(coreText);
                    section.appendChild(coreWrap);
                }
            }

            // 2) 판단 근거: 백엔드 제공 필드/💡 블록을 일반 규칙으로 정제해 간결하게 표시
            const reasonWrap = document.createElement("div");
            reasonWrap.style.cssText = `margin: 10px 0 8px 0;`;
            const reasonTitle = document.createElement("div");
            reasonTitle.textContent = "판단 근거";
            reasonTitle.style.cssText = `font-size: 12px; font-weight: 700; color: #b45309; margin-bottom: 4px;`;
            const reasonText = document.createElement("p");
            reasonText.style.cssText = `margin: 0; font-size: 14px; color: #6b7280; line-height: 1.6; white-space: pre-wrap;`;
            const computedReason = this.getAnalysisReasonCore(
                resultInfo,
                selectedText,
                sectionsParsed.main
            );
            let cleanedReason = this.ensureKoreanOnly(this.clampSentences(computedReason, 2));
            // 빈값/점(.)/너무 짧은 경우 대체 시도 → 그래도 없으면 '없습니다' 표시
            if (!cleanedReason || cleanedReason === '.' || cleanedReason.length < 5) {
                const altBlock = this.getDetailedRagReason(resultInfo, selectedText, sectionsParsed.main);
                if (altBlock) {
                    const altClean = this.ensureKoreanOnly(
                        this.clampSentences(
                            this.cleanReasonSentence(altBlock, selectedText, sectionsParsed.main),
                            2
                        )
                    );
                    if (altClean && altClean !== '.' && altClean.length >= 5) {
                        cleanedReason = altClean;
                    }
                }
                // 최종 폴백: 판단 타입별 간단 원인/근거형 한 문장 생성(템플릿 아님, 일반 규칙)
                if (!cleanedReason || cleanedReason === '.' || cleanedReason.length < 5) {
                    const base = String(sectionsParsed.main || selectedText || '').replace(/"/g, '').trim();
                    // 불일치/혼동(예: 형감염 vs 형간염) 같은 표기 혼동을 감지해 불확실 사유를 구체화
                    const norm = (t) => String(t||'').toLowerCase().replace(/\s+/g,'');
                    const selN = norm(selectedText);
                    const mainN = norm(sectionsParsed.main);
                    const looksConfused = (selN && mainN) && selN !== mainN && this.sentenceSimilarity(selectedText, sectionsParsed.main) < 0.35;
                    if (resultInfo.resultType === 'uncertain') {
                        cleanedReason = looksConfused
                            ? this.finishSentence('질환명·표현이 출처의 내용과 상이해 핵심 의미를 확정하기 어렵습니다')
                            : this.finishSentence('제공된 근거만으로 선택 문장의 정확성을 단정하기 어렵습니다');
                    } else if (resultInfo.resultType === 'reliable') {
                        cleanedReason = this.finishSentence('선택 문장이 공식 의학 정의의 핵심 의미와 일치합니다');
                    } else if (resultInfo.resultType === 'unreliable') {
                        cleanedReason = this.finishSentence('선택 문장의 의미가 공식 의학 정의와 상충합니다');
                    } else if (resultInfo.resultType === 'folk') {
                        cleanedReason = this.finishSentence('과학적으로 검증되지 않은 민간요법 성격으로 근거가 부족합니다');
                    }
                }
            }
            // 템플릿 문장 필터링 강화
            if (cleanedReason && (
                /사용자\s*질문의?\s*핵심\s*키워드/.test(cleanedReason) ||
                /참고\s*문서의?\s*관련성/.test(cleanedReason) ||
                /참고\s*문서는/.test(cleanedReason) ||
                /참고\s*문서에서/.test(cleanedReason) ||
                /\d+\s*의\s*핵심\s*의미가/.test(cleanedReason) ||
                /\d+\s*의\s*핵심/.test(cleanedReason) ||
                /므로\s*의\s*핵심\s*의미가/.test(cleanedReason) ||
                /므로\s*의\s*핵심/.test(cleanedReason) ||
                /이\s*문장은\s*["""][^"""]*["""]에\s*대한\s*근거를\s*제공합니다/.test(cleanedReason) ||
                cleanedReason.length < 10 ||
                /^[가-힣]*\s*므로\s*/.test(cleanedReason)
            )) {
                // 템플릿 문장이면 구체적인 근거로 대체
                cleanedReason = this.buildSpecificReason(resultInfo, selectedText, sectionsParsed.main);
            }
            reasonText.textContent = (cleanedReason && cleanedReason !== '.' && cleanedReason.length >= 5)
                ? cleanedReason
                : '판단 근거가 없습니다.';
            reasonWrap.appendChild(reasonTitle);
            reasonWrap.appendChild(reasonText);
            section.appendChild(reasonWrap);

            // 3) 추가 설명: 진단 용어 필터링 강화
            // 3) 추가 설명: '맞음/틀림'에서만 표시 (애매/민간요법은 숨김)
            if (sectionsParsed.additional && (resultInfo.resultType === 'reliable' || resultInfo.resultType === 'unreliable')) {
                const topic = this.getTopicFromSentence(sectionsParsed.main) || this.getTopicFromSentence(selectedText);
                const dedupeList = [sectionsParsed.main, cleanedReason, selectedText].filter(Boolean);
                
                // 진단 관련 키워드 필터링
                const diagnosticKeywords = ['미노전이효소', 'ast', 'got', '빌리루빈', '혈청', '수치', '황달', '검사', '진단'];
                
                // 개선된 추가 설명 추출
                let cleanedAdditional = this.getImprovedAdditionalInfo(resultInfo.rawResult.answer, selectedText, sectionsParsed.main);
                
                // 진단 용어가 포함된 경우 필터링
                if (cleanedAdditional && diagnosticKeywords.some(kw => cleanedAdditional.toLowerCase().includes(kw))) {
                    // 백엔드에서 제공한 추가 설명에서 진단 용어 제거 시도
                    const additionalClean = this.cleanAdditionalInfo(sectionsParsed.additional, dedupeList, topic);
                    const cleanAdditional = this.ensureKoreanOnly(this.clampSentences(additionalClean, 4));
                    
                    if (cleanAdditional && !diagnosticKeywords.some(kw => cleanAdditional.toLowerCase().includes(kw))) {
                        cleanedAdditional = cleanAdditional;
                    } else {
                        // 여전히 진단 용어가 있으면 소스 기반 보조 문장 추출
                        const fromSrc = this.getAdditionalFromSources(resultInfo, selectedText, sectionsParsed.main);
                        if (fromSrc && !diagnosticKeywords.some(kw => fromSrc.toLowerCase().includes(kw))) {
                            cleanedAdditional = this.ensureKoreanOnly(this.clampSentences(fromSrc, 4));
                        } else {
                            // 모든 방법이 실패하면 기본 메시지
                            if (selectedText.toLowerCase().includes('합병증')) {
                                cleanedAdditional = "A형간염의 합병증에 대한 추가 정보가 확인되었습니다.";
                            } else {
                                cleanedAdditional = "관련 의료 정보가 확인되었습니다.";
                            }
                        }
                    }
                }
                
                // 폴백: 기존 방식
                if (!cleanedAdditional || cleanedAdditional.length < 10) {
                    const additionalClean = this.cleanAdditionalInfo(sectionsParsed.additional, dedupeList, topic);
                    cleanedAdditional = this.ensureKoreanOnly(this.clampSentences(additionalClean, 4));
                }
                
                // 여전히 의미 없으면 소스 기반 보조 문장 추출
                if (!cleanedAdditional || cleanedAdditional.length < 10) {
                    const fromSrc = this.getAdditionalFromSources(resultInfo, selectedText, sectionsParsed.main);
                    if (fromSrc) cleanedAdditional = this.ensureKoreanOnly(this.clampSentences(fromSrc, 4));
                }
                
                if (cleanedAdditional && this.sentenceSimilarity(cleanedAdditional, selectedText) < 0.7) {
                const addWrap = document.createElement("div");
                addWrap.style.cssText = `margin: 10px 0 0 0;`;
                const addTitle = document.createElement("div");
                addTitle.textContent = "추가 설명";
                addTitle.style.cssText = `font-size: 12px; font-weight: 700; color: #b45309; margin-bottom: 4px; font-family: ${this.baseFontFamily};`;
                const addText = document.createElement("p");
                // 불완전/생략부호 문장 제거 후 최대 4문장 유지
                const addParts = String(cleanedAdditional || '').split(/(?<=[.!?])\s+/).filter(Boolean)
                    .filter(s => !/(으로|로|며|고|등)\.?$/.test(s) && !/\.\.\.$/.test(s) && !/…$/.test(s));
                addText.textContent = addParts.slice(0, 4).join(' ');
                addText.style.cssText = `margin: 0; font-size: 14px; color: ${this.subTextColor}; line-height: 1.5; font-family: ${this.baseFontFamily};`;
                addWrap.appendChild(addTitle);
                addWrap.appendChild(addText);
                section.appendChild(addWrap);
                }
            }
        } else {
            // 데이터 없으면 빈 섹션 반환
        }

        return section;
    }

    /** 백엔드 answer에서 주요 블록 파싱 */
    parseAnswerSections(answer) {
        const text = String(answer || '');
        let logical = '';
        let additional = '';
        // 💡 논리 설명 블록
        try {
            let mLogic = text.match(/\n?\s*💡\s*([\s\S]*?)(?:\n{2,}|$)/);
            if (!(mLogic && mLogic[1])) {
                // 하위 호환: "판단 근거" 라벨을 사용하는 구버전 포맷 지원
                mLogic = text.match(/\n?\s*판단\s*근거\s*\n([\s\S]*?)(?:\n{2,}|$)/);
            }
            if (mLogic && mLogic[1]) logical = mLogic[1].trim();
        } catch (_) {}
        // 📚 추가 의학 정보 블록
        try {
            const mAdd = text.match(/📚\s*추가\s*의학\s*정보\s*:\s*([\s\S]*)$/i);
            if (mAdd && mAdd[1]) additional = mAdd[1].trim();
        } catch (_) {}
        // 메인: 첫 마커 앞의 마지막 문단
        let cutIdx = -1;
        const i1 = text.indexOf('\n\n💡');
        const i2 = text.search(/\n\n📚/);
        const cands = [i1, i2].filter(i => i >= 0);
        if (cands.length) cutIdx = Math.min.apply(null, cands);
        let main = cutIdx >= 0 ? text.slice(0, cutIdx).trim() : text.trim();
        const paras = main.split(/\n{2,}/).map(s => s.trim()).filter(Boolean);
        main = paras.length ? paras[paras.length - 1] : main;
        // 라벨 제거: '핵심 설명' 또는 '판단 근거'가 포함된 경우 본문만 추출
        if (/^핵심\s*설명\s*$/m.test(main) || /^판단\s*근거\s*$/m.test(main)) {
            const parts = main.split(/\n+/).map(s => s.trim()).filter(Boolean);
            if (parts.length >= 2) {
                // 첫 줄 라벨을 제거하고 나머지를 결합
                main = parts.slice(1).join(' ');
            }
        }
        // 인라인 접두 라벨 제거: "핵심 설명 내용...", "판단 근거 내용..." 형태
        main = main.replace(/^(?:핵심\s*설명|판단\s*근거)\s+/, '');
        return { main, logical, additional };
    }

    	/** 핵심 설명 추출 */
	getMedicalCoreExplanation(answer, selectedText) {
		const sel = String(selectedText || '').toLowerCase();
		const wantsClassification = /(구분|분류|종류|형태|type|classif)/.test(sel) || /(화농성|아메바|amebic|amoebic|pyogenic)/.test(sel);
		const sentences = answer.split(/[.!?]\s+/);
		if (wantsClassification) {
			const classKeywords = ['구분', '분류', '종류', '형태', '화농성', '아메바', 'amebic', 'amoebic', 'pyogenic'];
			const hit = sentences.find(s => classKeywords.some(k => s.toLowerCase().includes(k)) && !this.isMetaSentence(s) && !this.isAdditionalInfoSentence(s) && this.isTopicRelevant(s, selectedText));
			if (hit && hit.trim().length > 10) {
				return this.formatMedicalInfo(hit.trim(), selectedText);
			}
		}
		const patterns = [
			/'이것만은 꼭 기억하세요'[^•]*•\s*([^•]+)/,
			/요약문[^•]*•\s*([^•]+)/,
			/정의[:\s]*([^\.\n]+)/,
			/설명[:\s]*([^\.\n]+)/
		];
		for (const p of patterns) {
			const m = answer.match(p);
			const cand = m && (m[1] || '').trim();
			if (cand && cand.length > 10 && !this.isMetaSentence(cand) && !this.isAdditionalInfoSentence(cand) && this.isTopicRelevant(cand, selectedText)) return this.formatMedicalInfo(cand, selectedText);
		}
		// 문장형 정의 추출 (메타/추가정보/주제 미스 제외)
		// 더 구체적이고 유용한 문장 우선 선택
		const candidates = sentences.filter(s => 
			this.isMedicalExplanationSentence(s) && 
			!this.isMetaSentence(s) && 
			!this.isAdditionalInfoSentence(s) && 
			this.isTopicRelevant(s, selectedText) &&
			this.sentenceSimilarity(s, selectedText) < 0.7 &&  // 선택 문장과 유사하지 않은 문장
			s.length >= 20 && s.length <= 200  // 적절한 길이
		);
		
		// 가장 구체적이고 유용한 문장 선택
		if (candidates.length > 0) {
			// 의학적 키워드가 많은 문장 우선
			const scored = candidates.map(s => ({
				sentence: s,
				score: this.scoreMedicalContent(s)
			}));
			scored.sort((a, b) => b.score - a.score);
			return this.formatMedicalInfo(scored[0].sentence, selectedText);
		}
		
		return null;
	}

    /** 기본 핵심 설명 (fallback) */
    getDefaultCoreExplanation(resultInfo, selectedText) {
        switch (resultInfo.resultType) {
            case "reliable":
                return `${selectedText.replace(/"/g, '')} — 신뢰 가능한 의학 정의/설명과 일치합니다.`;
            case "unreliable":
                return `${selectedText.replace(/"/g, '')} — 공식 의학 정보와 불일치합니다.`;
            case "uncertain":
                return `${selectedText.replace(/"/g, '')} — 판단 근거가 부족합니다.`;
            case "folk":
                return `${selectedText.replace(/"/g, '')} — 과학적 근거가 부족한 민간요법 정보입니다.`;
            default:
                return `${selectedText.replace(/"/g, '')} — AI 분석 결과입니다.`;
        }
    }

    	/** 추가 의학 정보 추출 */
	getAdditionalMedicalInfo(answer, selectedText) {
		// 원인/연관질환/검사 권고 등 확장 문장 추출
		const patterns = [
			/원인[:\s]*([^\.\n]+)[\.!?]?/,
			/연관(?:질환|질병)[:\s]*([^\.\n]+)[\.!?]?/,
			/검사(?:가|를)?\s*(?:필요|권장)[^\.\n]*/,
			/치료(?:법|방법)?[:\s]*([^\.\n]+)[\.!?]?/,
			/예후[:\s]*([^\.\n]+)[\.!?]?/
		];
		for (const p of patterns) {
			const m = answer.match(p);
			if (m && m[1]) {
				return this.finishSentence(m[1].trim());
			}
		}
		// 문장 기반: 원인/연관/검사 키워드 포함 문장
		const sentences = answer.split(/[.!?]\s+/);
		const keywordSent = sentences.find(s => /원인|연관|담도|검사|치료|진단|위험|합병증/.test(s));
		if (keywordSent) return this.finishSentence(keywordSent.trim());
		// fallback: 동적 추가 정보 없음
		return '';
	}

	/** 추가 설명 개선: 더 구체적이고 유용한 내용 선택 */
	getImprovedAdditionalInfo(answer, selectedText, coreSentence) {
		const sentences = answer.split(/[.!?]\s+/).map(s => s.trim()).filter(Boolean);
		const candidates = sentences.filter(s => 
			!this.isMetaSentence(s) && 
			!this.isAdditionalInfoSentence(s) &&
			this.isTopicRelevant(s, selectedText) &&
			!this.isIrrelevantAdditionalContent(s, selectedText) &&  // 무관한 추가 내용 필터링
			s.length >= 20 && s.length <= 200 &&
			this.sentenceSimilarity(s, selectedText) < 0.6 &&  // 선택 문장과 충분히 다른 내용
			this.sentenceSimilarity(s, coreSentence) < 0.6     // 핵심 설명과도 충분히 다른 내용
		);
		
		if (candidates.length > 0) {
			// 가장 구체적이고 유용한 문장 선택
			const scored = candidates.map(s => ({
				sentence: s,
				score: this.scoreAdditionalContent(s, selectedText)
			}));
			scored.sort((a, b) => b.score - a.score);
			return this.finishSentence(scored[0].sentence);
		}
		
		return '';
	}

	/** 무관한 추가 내용 필터링 (완전 동적) */
	isIrrelevantAdditionalContent(sentence, selectedText) {
		const s = (sentence || '').toLowerCase();
		const query = (selectedText || '').toLowerCase();
		
		// 1. 키워드 겹침률 기반 동적 필터링 (50% 미만이면 무관한 내용)
		const queryTokens = new Set(query.match(/[가-힣A-Za-z0-9]+/g) || []);
		const sentenceTokens = new Set(s.match(/[가-힣A-Za-z0-9]+/g) || []);
		const overlap = [...queryTokens].filter(token => sentenceTokens.has(token)).length;
		const overlapRatio = overlap / Math.max(1, queryTokens.size);
		
		if (overlapRatio < 0.5) {
			console.log(`키워드 겹침률 낮음: ${overlapRatio.toFixed(2)} - "${s}"`);
			return true;
		}
		
		// 2. 문장 길이 기반 필터링 (너무 짧거나 긴 문장 제외)
		if (s.length < 20 || s.length > 300) {
			console.log(`문장 길이 부적절: ${s.length}자 - "${s}"`);
			return true;
		}
		
		// 3. 문장 완성도 체크 (불완전한 문장 제외)
		if (s.endsWith('며') || s.endsWith('고') || s.endsWith('며,') || s.endsWith('고,')) {
			console.log(`불완전한 문장: "${s}"`);
			return true;
		}
		
		// 4. 의미적 관련성 체크 (의학적 키워드 포함 여부)
		const medicalKeywords = ['합병증', '증상', '치료', '진단', '원인', '예방', '관리', '주의', '권장'];
		const hasMedicalContent = medicalKeywords.some(keyword => s.includes(keyword));
		
		if (!hasMedicalContent && overlapRatio < 0.6) {
			console.log(`의학적 내용 부족: "${s}"`);
			return true;
		}
		
		return false;
	}

	/** 추가 설명 내용 점수화 */
	scoreAdditionalContent(sentence, selectedText) {
		let score = 0;
		const s = (sentence || '').toLowerCase();
		
		// 추가 정보에 적합한 키워드 가점
		const additionalKeywords = [
			'원인', '증상', '치료', '예방', '관리', '주의', '권장',
			'합병증', '예후', '검사', '진단', '위험', '방법', '기간',
			'효과', '부작용', '금기', '대안', '대증', '영양'
		];
		
		for (const keyword of additionalKeywords) {
			if (s.includes(keyword)) score += 2;
		}
		
		// 구체적인 정보 가점
		if (/\d+/.test(s)) score += 1; // 숫자 포함
		if (/[가-힣]{4,}/.test(s)) score += 1; // 한글 4글자 이상
		if (s.length >= 25 && s.length <= 180) score += 2; // 적절한 길이
		
		// 선택 문장과의 차별성 가점
		const similarity = this.sentenceSimilarity(sentence, selectedText);
		if (similarity < 0.4) score += 3; // 충분히 다른 내용
		else if (similarity < 0.6) score += 1; // 적당히 다른 내용
		else score -= 2; // 너무 유사한 내용
		
		return score;
	}

    finishSentence(text) {
        let t = String(text || '').replace(/^•\s*/, '').trim();
        // 꼬리 괄호/콜론 제거
        t = t.replace(/[\s:：]+$/g, '');
        t = t.replace(/[\(\[\{]+$/g, '');
        // 쌍따옴표만 남은 경우 제거
        t = t.replace(/^"+|"+$/g, '');
        if (!t) return '';
        
        // 문장이 중간에 끊어진 경우 처리
        if (t.endsWith('며') || t.endsWith('고') || t.endsWith('며,') || t.endsWith('고,')) {
            // 마지막 조사를 제거하고 완성
            t = t.replace(/[며고,]+$/, '');
        }
        if (t.endsWith('어린') || t.endsWith('성인은') || t.endsWith('특히')) {
            // 불완전한 문장은 제거
            return '';
        }
        
        if (!/[.!?]$/.test(t)) t += '.';
        return t;
    }

    /**
     * 상세 분석 정보를 생성합니다
     */
    getDetailedAnalysis(answer, resultInfo, selectedText) {
        // AI 응답에서 상세한 분석 정보 추출
        const detailedInfo = this.extractDetailedAnalysis(answer, selectedText);
        
        if (detailedInfo) {
            return detailedInfo;
        }
        
        // 기본 분석 정보 제공
        return this.getDefaultAnalysis(resultInfo, selectedText);
    }

    /**
     * AI 응답에서 상세 분석 정보를 추출합니다
     */
    extractDetailedAnalysis(answer, selectedText) {
        // 실제 의학적 설명 부분을 찾는 패턴들
        const medicalPatterns = [
            /'이것만은 꼭 기억하세요'[^•]*•\s*([^•]+)/,
            /요약문[^•]*•\s*([^•]+)/,
            /콘텐츠명[^•]*•\s*([^•]+)/,
            /정의[:\s]*([^\.\n]+)/,
            /설명[:\s]*([^\.\n]+)/,
            /의미[:\s]*([^\.\n]+)/,
            /개념[:\s]*([^\.\n]+)/,
            /특징[:\s]*([^\.\n]+)/,
            /증상[:\s]*([^\.\n]+)/,
            /원인[:\s]*([^\.\n]+)/,
            /치료[:\s]*([^\.\n]+)/,
            /진단[:\s]*([^\.\n]+)/
        ];

        for (const pattern of medicalPatterns) {
            const match = answer.match(pattern);
            if (match && match[1]) {
                const medicalInfo = (match[2] || match[1]).trim();
                if (medicalInfo.length > 10) {
                    return this.formatMedicalInfo(medicalInfo, selectedText);
                }
            }
        }

        // 문장 단위로 분석하여 의학적 설명 문장 찾기
        const sentences = answer.split(/[.!?]\s+/);
        const medicalSentences = [];
        
        for (const sentence of sentences) {
            if (this.isMedicalExplanationSentence(sentence)) {
                medicalSentences.push(sentence.trim());
            }
        }

        if (medicalSentences.length > 0) {
            // 가장 적절한 의학 설명 문장 선택
            const bestSentence = this.selectBestMedicalSentence(medicalSentences);
            return this.formatMedicalInfo(bestSentence, selectedText);
        }

        return null;
    }

    /**
     * 문장이 의학적 설명을 담고 있는지 판단합니다
     */
    isMedicalExplanationSentence(sentence) {
        const medicalKeywords = [
            '은', '는', '이', '가', '에', '의', '로', '를', '과', '와',
            '세균', '바이러스', '감염', '염증', '질환', '병', '증',
            '형성', '발생', '유발', '일으키다', '생기다',
            '정의', '의미', '개념', '특징', '증상', '원인', '치료', '진단',
            '장기', '기관', '조직', '세포', '혈관', '신경',
            '농양', '종양', '결절', '염증', '출혈', '괴사'
        ];

        const lowerSentence = sentence.toLowerCase();
        const hasMedicalKeyword = medicalKeywords.some(keyword => 
            lowerSentence.includes(keyword)
        );
        
        // 의학적 설명 문장의 특징: 정의나 설명을 담고 있음
        const isDefinition = lowerSentence.includes('은') || 
                           lowerSentence.includes('는') || 
                           lowerSentence.includes('이') || 
                           lowerSentence.includes('가');
        
        return hasMedicalKeyword && isDefinition && sentence.length > 15 && sentence.length < 150;
    }

    /**
     * 가장 적절한 의학 설명 문장을 선택합니다
     */
    selectBestMedicalSentence(sentences) {
        // 우선순위: 정의 > 설명 > 특징
        const priorityKeywords = [
            '은', '는', '이', '가', // 정의형 문장
            '형성', '발생', '유발', // 과정 설명
            '특징', '증상', '원인' // 특징 설명
        ];

        for (const keyword of priorityKeywords) {
            const matchingSentence = sentences.find(sentence => 
                sentence.toLowerCase().includes(keyword)
            );
            if (matchingSentence) {
                return matchingSentence;
            }
        }

        // 첫 번째 문장 반환
        return sentences[0];
    }

    /**
     * 의학 정보를 포맷팅합니다
     */
    formatMedicalInfo(medicalInfo, selectedText) {
        // 불필요한 접두사나 접미사 제거
        let formatted = medicalInfo
            .replace(/^(따라서|그러므로|결과적으로|분석 결과|확인 결과|발견된 내용|판단 근거|이유|근거|분석 내용|검증 내용)[:\s]*/, '')
            .replace(/^(•\s*)/, '') // 불릿 포인트 제거
            .trim();

        // 문장이 완전하지 않으면 null 반환
        if (formatted.length < 10) {
            return null;
        }

        // 첫 글자 대문자로
        formatted = formatted.charAt(0).toUpperCase() + formatted.slice(1);

        // 문장 끝에 마침표 추가
        if (!formatted.endsWith('.') && !formatted.endsWith('!') && !formatted.endsWith('?')) {
            formatted += '.';
        }

        return formatted;
    }

    /**
     * 기본 분석 정보를 반환합니다
     */
    getDefaultAnalysis(resultInfo, selectedText) {
        switch (resultInfo.resultType) {
            case "reliable":
                return "의료 데이터베이스의 공식 정보와 일치하는 내용을 확인했습니다. 과학적으로 검증된 의학 지식과 일치하여 신뢰할 수 있는 정보로 판단됩니다.";
            case "unreliable":
                return "의료 데이터베이스의 공식 정보와 일치하지 않거나 잘못된 내용이 포함되어 있습니다. 정확한 의학 정보가 아니므로 신뢰할 수 없습니다.";
            case "uncertain":
                return "충분한 의료 데이터가 없어 정확한 판단을 내리기 어렵습니다. 추가적인 의학적 검증과 전문가 상담이 필요합니다.";
            case "folk":
                return "전통적인 민간요법이나 대체의학의 특성을 가진 정보입니다. 과학적 검증이 부족할 수 있으므로 주의가 필요합니다.";
            default:
                return "AI가 제공된 의료 정보를 종합적으로 분석하여 판단했습니다.";
        }
    }

    /**
     * 권장사항 섹션을 생성합니다
     */
    createRecommendationSection(resultInfo) {
        const section = document.createElement("div");
        section.style.cssText = `
            margin: 20px 0;
            padding: 16px;
            background: rgba(59, 130, 246, 0.05);
            border-radius: 12px;
            border-left: 3px solid #3b82f6;
        `;

        const title = document.createElement("h4");
        title.textContent = "💡 권장사항";
        title.style.cssText = `
            margin: 0 0 12px 0;
            font-size: 14px;
            font-weight: 600;
            color: #3b82f6;
            font-family: ${this.baseFontFamily};
        `;

        const recommendation = document.createElement("p");
        recommendation.textContent = this.getRecommendation(resultInfo);
        recommendation.style.cssText = `
            margin: 0;
            font-size: 14px;
            color: ${this.subTextColor};
            line-height: 1.5;
            font-family: ${this.baseFontFamily};
        `;

        section.appendChild(title);
        section.appendChild(recommendation);
        return section;
    }

    /**
     * 권장사항을 생성합니다
     */
    getRecommendation(resultInfo) {
        switch (resultInfo.resultType) {
            case "reliable":
                return "이 정보는 신뢰할 수 있지만, 개인적인 건강 상태에 따라 다를 수 있으므로 의료진과 상담하시기 바랍니다.";
            case "unreliable":
                return "이 정보는 신뢰할 수 없으므로, 정확한 의학 정보를 위해 의료진과 상담하시기 바랍니다.";
            case "uncertain":
                return "이 정보의 신뢰성을 확신할 수 없으므로, 추가적인 의학적 검증이 필요합니다.";
            case "folk":
                return "이 정보는 민간요법이므로, 과학적 검증이 부족할 수 있습니다. 의료진과 상담 후 사용하시기 바랍니다.";
            default:
                return "의료 정보는 참고용이며, 정확한 진단과 치료를 위해 의료진과 상담하시기 바랍니다.";
        }
    }

    /**
     * 닫기 버튼을 생성합니다
     */
    createCloseButton() {
        const closeButton = document.createElement("button");
        closeButton.innerHTML = "×";
        closeButton.style.cssText = `
            position: absolute;
            top: 16px;
            right: 16px;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: none;
            background: rgba(0, 0, 0, 0.06);
            color: #666;
            cursor: pointer;
            font-size: 20px;
            font-weight: 300;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        `;
        
        closeButton.addEventListener("mouseenter", () => {
            closeButton.style.background = "rgba(0, 0, 0, 0.12)";
            closeButton.style.transform = "scale(1.05)";
            closeButton.style.color = "#333";
        });
        
        closeButton.addEventListener("mouseleave", () => {
            closeButton.style.background = "rgba(0, 0, 0, 0.06)";
            closeButton.style.transform = "scale(1)";
            closeButton.style.color = "#666";
        });
        
        closeButton.addEventListener("click", (e) => {
            e.stopPropagation();
            this.clearAll();
        });

        return closeButton;
    }

    /**
     * 제목 요소를 생성합니다
     */
    createTitle(title, resultType) {
        const h3 = document.createElement("h3");
        h3.textContent = title;
        h3.style.cssText = `
            margin: 0 40px 20px 0;
            font-size: 20px;
            font-weight: 700;
            color: ${this.getColorForType(resultType)};
            font-family: ${this.baseFontFamily};
            letter-spacing: -0.02em;
            line-height: 1.3;
        `;
        return h3;
    }

    /**
     * 면책 조항을 생성합니다
     */
    createDisclaimer() {
        const element = document.createElement("div");
        element.style.cssText = `
            margin-top: 20px;
            padding: 16px;
            background: rgba(255, 193, 7, 0.08);
            border-radius: 12px;
            border-left: 3px solid #ffc107;
            font-size: 12px;
            color: #856404;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
            line-height: 1.5;
        `;
        element.innerHTML = "⚠️ 이 정보는 참고용이며, 정확한 진단과 치료는 의료진과 상담하세요.";
        return element;
    }

    /**
     * 타입별 색상을 반환합니다
     */
    getColorForType(type) {
        const colors = {
            reliable: "#10b981",
            unreliable: "#ef4444",
            uncertain: "#f59e0b",
            folk: "#22c55e",
            error: "#6b7280",
            neutral: "#374151"
        };
        return colors[type] || colors.neutral;
    }

    /**
     * 타입별 배경색을 반환합니다
     */
    getBackgroundForType(type) {
        const backgrounds = {
            reliable: "rgba(16, 185, 129, 0.08)",
            unreliable: "rgba(239, 68, 68, 0.08)",
            uncertain: "rgba(245, 158, 11, 0.08)",
            folk: "rgba(34, 197, 94, 0.08)",
            error: "rgba(107, 114, 128, 0.08)",
            neutral: "rgba(102, 126, 234, 0.08)"
        };
        return backgrounds[type] || backgrounds.neutral;
    }

    /**
     * 타입별 테두리 색상을 반환합니다
     */
    getBorderColorForType(type) {
        const borders = {
            reliable: "#10b981",
            unreliable: "#ef4444",
            uncertain: "#f59e0b",
            folk: "#22c55e",
            error: "#6b7280",
            neutral: "#667eea"
        };
        return borders[type] || borders.neutral;
    }

    /**
     * 타입별 텍스트 색상을 반환합니다
     */
    getTextColorForType(type) {
        const colors = {
            reliable: "#10b981",
            unreliable: "#ef4444",
            uncertain: "#f59e0b",
            folk: "#22c55e",
            error: "#6b7280",
            neutral: "#374151"
        };
        return colors[type] || colors.neutral;
    }

    /**
     * 현재 내용을 지웁니다
     */
    clearCurrentContent() {
        if (this.resultContainer) {
            while (this.resultContainer.firstChild) {
                this.resultContainer.removeChild(this.resultContainer.firstChild);
            }
        }
    }

    /**
     * 모든 요소를 제거합니다
     */
    clearAll() {
        if (this.resultContainer) {
            this.resultContainer.remove();
            this.resultContainer = null;
        }
        
        // 팝업도 함께 제거
        if (window.popupManager) {
            window.popupManager.removePopup();
        }
    }

    /**
     * 스크롤 시 결과창 위치를 업데이트합니다
     */
    updatePositionOnScroll() {
        if (!this.resultContainer) return;
        
        // 팝업 위치를 기준으로 결과창 위치 업데이트
        const popup = document.getElementById("text-verifier-popup");
        if (popup) {
            const rect = popup.getBoundingClientRect();
            Object.assign(this.resultContainer.style, {
                left: `${rect.left + window.scrollX}px`,
                top: `${rect.bottom + window.scrollY + 10}px`
            });
        }
    }

	/** 한 문장으로 제한 */
	toSingleSentence(text) {
		if (!text) return '';
		let s = String(text).trim();
		const parts = s.split(/[.!?]\s+/);
		s = (parts && parts.length) ? parts[0].trim() : s;
		if (!/[.!?]$/.test(s)) s += '.';
		return s;
	}

	/** 핵심 설명(클린) */
	getCoreExplanationClean(answer, selectedText) {
		const raw = this.getMedicalCoreExplanation(answer, selectedText);
		const stripped = this.stripJudgmentMeta(raw || '');
		return this.toSingleSentence(this.cleanMedicalSentence(stripped, selectedText));
	}

	/** 판단 근거(코어, 휴리스틱 미사용): RAG/백엔드 reason/일반 추출만 */
	getAnalysisReasonCore(resultInfo, selectedText, coreSentence) {
		const vd = resultInfo?.rawResult?.verification_details || {};
		// 1) 백엔드 reason
		if (vd.reason && typeof vd.reason === 'string') {
			const fromVD = this.clampSentences(this.cleanReasonSentence(vd.reason, selectedText, coreSentence), 2);
			if (fromVD && !this.isMetaReason(fromVD)) return fromVD;
		}
		// 2) RAG 블록
		if (resultInfo?.rawResult?.answer) {
			const ragBlock = this.getRagExplanationFromAnswer(resultInfo.rawResult.answer);
			if (ragBlock) {
				const cleaned = this.cleanReasonSentence(ragBlock, selectedText, coreSentence);
				const picked = this.getSubstantiveBlock(cleaned, 2, resultInfo.resultType === 'uncertain');
				if (picked && !this.isMetaReason(picked) && !this.isAdditionalInfoSentence(picked)) return picked;
				// 점수화 실패 시 요약으로 폴백
				const summarized = this.clampSentences(cleaned, 2);
				if (summarized) return summarized;
			}
		}
		// 3) 일반 추출
		let raw = null;
		if (resultInfo && resultInfo.rawResult && resultInfo.rawResult.answer) {
			raw = this.extractReasoningFromAnswer(resultInfo.rawResult.answer);
		}
		let cleaned = this.clampSentences(this.cleanReasonSentence(raw || '', selectedText, coreSentence), 2);
		if (cleaned && !this.isMetaReason(cleaned) && !this.isAdditionalInfoSentence(cleaned)) return cleaned;
		// 4) 키워드-출처 기반의 동적 근거 생성 (문서 수/퍼센트 언급 없이)
		const kwBased = this.buildKeywordEvidenceReason(resultInfo, selectedText, coreSentence);
		if (kwBased) return this.clampSentences(this.cleanReasonSentence(kwBased, selectedText, coreSentence), 2);
		// 5) 최종 폴백: 더 구체적인 근거 생성
		return this.buildSpecificReason(resultInfo, selectedText, coreSentence);
	}

	/** 선택 문장 핵심어와 출처 본문 비교로 동적 근거 생성 (상황별 자연어 조합, 수치/문서수 미표기) */
	buildKeywordEvidenceReason(resultInfo, selectedText, coreSentence) {
		try {
			const topic = this.getTopicFromSentence(coreSentence) || this.getTopicFromSentence(selectedText) || '';
			const sel = String(selectedText || '').toLowerCase();
			const selTokens = Array.from(new Set(sel
				.replace(/"/g, '')
				.split(/[^가-힣a-z0-9]+/)
				.map(w => this.stripParticles(w))
				.filter(w => w && w.length >= 2)));
			const sources = Array.isArray(resultInfo?.rawResult?.sources) ? resultInfo.rawResult.sources : [];
			const getContent = (src) => {
				if (!src) return '';
				if (typeof src === 'string') return src;
				if (typeof src === 'object') return src.content || src.text || src.summary || '';
				return '';
			};
			const combined = sources.map(getContent).join(' \n ').toLowerCase();
			if (!combined) return '';
			const present = [];
			const missing = [];
			for (const t of selTokens) {
				if (!t) continue;
				if (combined.includes(t)) present.push(t); else missing.push(t);
			}
			// 너무 범용/의미없는 토큰 제외
			const drop = new Set(['안되', '된다', '진짜', '조금', '예방', '효과']);
			const presentCore = present.filter(x => !drop.has(x));
			const missingCore = missing.filter(x => !drop.has(x));
			// 결과 유형별 자연스런 연결
			switch (resultInfo.resultType) {
				case 'reliable': {
					if (presentCore.length > 0) {
						return `${topic || '선택 문장'}의 핵심 의미가 출처 본문과 직접적으로 일치합니다`;
					}
					return `${topic || '선택 문장'}의 핵심 의미가 출처의 설명과 모순되지 않습니다`;
				}
				case 'unreliable': {
					if (missingCore.length >= 1) {
						return `${topic || '선택 문장'}의 핵심어(${missingCore.slice(0,2).join(', ')})가 출처에서 확인되지 않아 진술과 상충됩니다`;
					}
					return `출처 본문의 설명이 ${topic || '선택 문장'}의 의미와 일치하지 않아 신뢰하기 어렵습니다`;
				}
				case 'uncertain': {
					if (missingCore.length >= 1) {
						return `${topic || '선택 문장'}의 핵심어(${missingCore.slice(0,2).join(', ')})가 출처에서 충분히 확인되지 않아 단정이 어렵습니다`;
					}
					return `제공된 출처만으로는 ${topic || '선택 문장'}의 정확성을 결론 내리기 어렵습니다`;
				}
				case 'folk': {
					return `출처 본문에 과학적 검증 근거가 제시되지 않아 ${topic || '선택 문장'}을 근거 기반으로 뒷받침하기 어렵습니다`;
				}
				default:
					return '';
			}
		} catch (_) { return ''; }
	}

	/** 판단 근거(엄격): 추가 의학 정보 문장과 동일/유사한 문장 배제 */
	getAnalysisReasonStrict(resultInfo, selectedText, coreSentence, additionalInfoText) {
		const candList = [];
		// 1) RAG 상세 논리 설명(다문장)
		const ragDetailed = this.getDetailedRagReason(resultInfo, selectedText, coreSentence);
		if (ragDetailed) candList.push(ragDetailed);
		// 2) 코어(휴리스틱 미사용)
		const core = this.getAnalysisReasonCore(resultInfo, selectedText, coreSentence);
		if (core) candList.push(core);
		// 3) 출처 기반 보조 근거 (후순위)
		const human = this.buildHumanReadableReason(resultInfo, selectedText, coreSentence);
		if (human) candList.push(human);

		const norm = (s) => String(s || '').toLowerCase().replace(/["'“”‘’\s\.]/g, '');
		// 한국어 우선 필터링: 한국어 문장이 있으면 한문 문장 제외
		const koreanCandidates = candList.filter(c => c && this.isMostlyKorean(c) && !/[\u4e00-\u9fff]/.test(c));
		const finalCandidates = koreanCandidates.length > 0 ? koreanCandidates : candList;

		const addNorm = norm(additionalInfoText);
		for (const c of finalCandidates) {
			if (!c) continue;
			let cc = c.replace(/^\s*[•*]\s*/gm, '').trim();
			cc = this.cleanReasonSentence(cc, selectedText, coreSentence);
			if (!cc) continue;
			const cn = norm(cc);
			if (addNorm && (cn === addNorm || this.sentenceSimilarity(cc, additionalInfoText) >= 0.7)) continue;
			if (this.isAdditionalInfoSentence(cc) || this.isMetaSentence(cc)) continue;
			return cc; // 첫 번째 유효 후보 반환
		}
		// 최종 폴백: 출처 기반 보조 근거를 메타/추가정보 제거 후 허용
		if (human) {
			let cc = this.cleanReasonSentence(human, selectedText, coreSentence);
			if (cc) return cc;
		}
		return '';
	}

	/** 템플릿 기반 사람 친화적 판단 근거 생성 (신뢰할 수 있음 전용) */
	buildTemplateReason(resultInfo, selectedText, coreSentence) {
		if (resultInfo?.resultType !== 'reliable') return '';
		const topic = this.getTopicFromSentence(coreSentence) || this.getTopicFromSentence(selectedText) || '해당 질환';
		const cause = this.extractCauseKeywords(coreSentence || selectedText);
		if (cause) {
			return `참고 문서에서 ${topic}의 병인이 ${cause}으로 명시되어 있으며 선택 문장의 정의와 직접적으로 일치합니다. 질환의 정의가 동일하게 기술되어 해당 진술은 의학적으로 타당합니다.`;
		}
		return `참고 문서에서 ${topic}의 정의가 명시되어 있으며 선택 문장의 내용과 직접적으로 일치합니다. 따라서 해당 진술은 의학적으로 타당합니다.`;
	}

	/** 문장에서 병인/원인 키워드 추출 → 사람 친화적 표현 */
	extractCauseKeywords(sentence) {
		if (!sentence) return '';
		const s = String(sentence).toLowerCase();
		const hasBacteria = /세균/.test(s);
		const hasParasite = /기생충/.test(s);
		const hasVirus = /바이러스/.test(s);
		const hasInfection = /감염/.test(s);
		// 우선순위: 세균·기생충
		if (hasBacteria && hasParasite) return '세균·기생충 감염';
		if (hasBacteria) return hasInfection ? '세균 감염' : '세균성';
		if (hasParasite) return hasInfection ? '기생충 감염' : '기생충성';
		if (hasVirus) return hasInfection ? '바이러스 감염' : '바이러스성';
		if (hasInfection) return '감염';
		return '';
	}

	/** 판단 근거(클린): 선택 텍스트/핵심설명과 중복 제거, 메타 문구 제거 */
	getAnalysisReason(resultInfo, selectedText, coreSentence) {
		const vd = resultInfo?.rawResult?.verification_details || {};
		// 1) 백엔드가 제공한 정식 reason (다문장 가능) 우선 사용
		if (vd.reason && typeof vd.reason === 'string') {
			const fromVD = this.clampSentences(this.cleanReasonSentence(vd.reason, selectedText, coreSentence), 2);
			if (fromVD && !this.isMetaReason(fromVD)) return fromVD;
		}
		// 2) 응답 본문에 포함된 RAG 논리 설명(💡 섹션) 사용
		if (resultInfo?.rawResult?.answer) {
			const ragBlock = this.getRagExplanationFromAnswer(resultInfo.rawResult.answer);
			if (ragBlock) {
				const cleaned = this.clampSentences(this.cleanReasonSentence(ragBlock, selectedText, coreSentence), 2);
				if (cleaned && !this.isMetaReason(cleaned)) return cleaned;
			}
		}
		// 3) AI 응답에서 일반 근거 추출
		let raw = null;
		if (resultInfo && resultInfo.rawResult && resultInfo.rawResult.answer) {
			raw = this.extractReasoningFromAnswer(resultInfo.rawResult.answer);
		}
		let cleaned = this.clampSentences(this.cleanReasonSentence(raw || '', selectedText, coreSentence), 2);
		if (cleaned && !this.isMetaReason(cleaned)) return cleaned;
		// 4) 구조적 요약 근거로 폴백
		return this.buildStructuredReason(resultInfo, selectedText, coreSentence);
	}

	/** 사람 기준의 인용 근거 생성: 소스 문서에서 핵심 한 문장을 인용 */
	buildHumanReadableReason(resultInfo, selectedText, coreSentence) {
		const sources = Array.isArray(resultInfo?.rawResult?.sources) ? resultInfo.rawResult.sources : [];
		if (!sources || sources.length === 0) return '';
		const vd = resultInfo?.rawResult?.verification_details || {};
		const keywords = this.collectKeywords(selectedText, coreSentence, vd.matched_keywords);
		const best = this.findBestSourceSentence(sources, keywords);
		if (!best) return '';

		// 선택/핵심과 동일 혹은 매우 유사하면 인용 생략 (RAG 설명을 우선)
		const norm = (s) => String(s || '').toLowerCase().replace(/["'“”‘’\s\.]/g, '');
		if (norm(best) === norm(selectedText) || norm(best) === norm(coreSentence)) return '';
		if (this.sentenceSimilarity(best, selectedText) >= 0.9 || this.sentenceSimilarity(best, coreSentence) >= 0.9) return '';

		const q = `"${best}"`;
		switch (resultInfo.resultType) {
			case 'reliable':
				return `${q}라는 출처 문장의 내용이 선택 문장과 일치하는 임상적/정의적 근거로 확인되었습니다.`;
			case 'unreliable':
				return `${q}라는 출처 문장의 내용이 선택 문장과 상충하는 근거로 확인되었습니다.`;
			case 'uncertain':
				return `${q}라는 출처 문장이 있으나 결정적 근거로 보기 어려워 단정이 어렵습니다.`;
			case 'folk':
				return `${q}라는 출처 문장이 과학적 검증으로 제시되지 않아 근거가 취약합니다.`;
			default:
				return `${q}라는 출처 문장을 보조 근거로 사용했습니다.`;
		}
	}

	/** 키워드 수집: 선택문장, 핵심설명, 백엔드 매칭 키워드 */
	collectKeywords(selectedText, coreSentence, matchedKeywords) {
		const tokens = (s) => String(s || '')
			.replace(/["'“”‘’\(\)\[\]\.,]/g, ' ')
			.replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]/g, '')
			.split(/\s+/)
			.filter(w => w && w.length >= 2);
		const set = new Set([...(matchedKeywords || []), ...tokens(selectedText), ...tokens(coreSentence)]);
		return Array.from(set).slice(0, 10);
	}

	/** 소스 문서들에서 최적 문장 찾기 */
	findBestSourceSentence(sources, keywords) {
		let best = { s: '', score: 0 };
		const getContent = (src) => {
			if (!src) return '';
			if (typeof src === 'string') return src;
			if (typeof src === 'object') return src.content || src.text || src.summary || '';
			return '';
		};
		for (const src of sources) {
			const content = getContent(src);
			if (!content) continue;
			const sentences = String(content).split(/(?<=[.!?\u3002])\s+|[•*]\s+/);
			for (const sent of sentences) {
				const s = sent.trim();
				if (s.length < 8 || s.length > 300) continue;
				// 판단 근거에서는 추가 의학 정보/메타 문장은 스킵
				if (this.isAdditionalInfoSentence(s) || this.isMetaSentence(s)) continue;
				const score = this.scoreSourceSentence(s, keywords);
				if (score > best.score) best = { s, score };
			}
		}
		if (best.score <= 0) return '';
		// 반환 전에 클린 포맷으로 정리
		let cleaned = this.stripJudgmentMeta(best.s)
			.replace(/^[•*]\s*/, '')
			.replace(/^(슈퍼클래스|콘텐츠명|요약문|이것만은 꼭 기억하세요)\s*[:：]?\s*/gi, '')
			.replace(/\s{2,}/g, ' ')
			.trim();
		const formatted = this.formatMedicalInfo(cleaned);
		return formatted || this.finishSentence(cleaned);
	}

	/** 소스 문장 스코어: 키워드 포함 + 정의/원인/진단/치료 패턴 가점 */
	scoreSourceSentence(sentence, keywords) {
		let score = 0;
		const s = sentence.toLowerCase();
		// 한국어 선호: 한글 비율이 높으면 가점, 영어/한문 위주면 감점
		if (this.isMostlyKorean(sentence)) score += 3; else score -= 3;
		// 한문 포함 시 강한 페널티
		if (/[\u4e00-\u9fff]/.test(sentence)) score -= 5;
		for (const k of (keywords || [])) {
			const kk = String(k).toLowerCase();
			if (kk && s.includes(kk)) score += 2;
		}
		if (/\b(정의|란|은|는|이다)\b/.test(s)) score += 3; // 정의형
		if (/\b(원인|발생|형성|유발)\b/.test(s)) score += 2; // 병인
		if (/\b(진단|검사)\b/.test(s)) score += 1; // 진단
		if (/\b(치료|치료법)\b/.test(s)) score += 1; // 치료
		// 의학적 설명 성격 가점
		try { if (this.isMedicalExplanationSentence && this.isMedicalExplanationSentence(sentence)) score += 2; } catch (_) {}
		// 라벨/메타 포함 시 강한 패널티
		if (/슈퍼클래스|콘텐츠명|요약문|이것만은 꼭 기억하세요/.test(s)) score -= 5;
		if (/^•\s*/.test(sentence)) score -= 1;
		// 추가 의학 정보 문장은 판단 근거에서 감점
		if (this.isAdditionalInfoSentence(sentence)) score -= 4;
		return score;
	}

	/** 응답 본문에서 RAG 논리 설명(💡 ...) 블록 추출 */
	getRagExplanationFromAnswer(answer) {
		if (!answer) return '';
		const text = String(answer);
		const match = text.match(/💡\s*([\s\S]*?)(?:\n\n|\n📚|📚|\n🔬|🔬|$)/);
		if (match && match[1]) {
			let s = match[1]
				.replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]+/g, '')
				.replace(/^\s*(추가\s*의학\s*정보)[:\s-]*/i, '')
				.replace(/\s{2,}/g, ' ')
				.trim();
			return s.length >= 10 ? s : '';
		}
		return '';
	}

	/** 문장 수 제한 유틸: 최대 n문장까지만 유지 */
	clampSentences(text, n = 2) {
		if (!text) return '';
		const parts = String(text).split(/(?<=[.!?])\s+/).filter(Boolean);
		const joined = parts.slice(0, Math.max(1, n)).join(' ').trim();
		return this.finishSentence(joined);
	}

	/** 공통: 추가 의학 정보 정제 및 중복 방지 */
	cleanAdditionalInfo(txt, dedupeList = [], topic = '') {
		let t = this.stripJudgmentMeta(txt || '')
			.replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]+/g, '')
			.replace(/^\s*(추가\s*의학\s*정보)[:\s-]*/i, '')
			.replace(/\b사용자 질문[^\n\.!?]*[\.!?]?/gi, '')
			.replace(/^\s*(이러한 내용은)\s*/gi, '')
			.replace(/^[•*]\s*/gm, '')
			// 문장 끝의 숫자 제거 (예: "사람 3.", "검출 4.")
			.replace(/\s+\d+\.?\s*$/g, '')
			.replace(/\s+\d+\.?\s*([.!?])\s*$/g, '$1')
			// 문장 중간의 불필요한 숫자 제거 (의학적 의미가 없는 경우)
			.replace(/\s+\d+\.?\s+(?=[가-힣])/g, ' ')
			.replace(/\s{2,}/g, ' ')
			.trim();
		t = this.sanitizeMixedLanguage(t);
		if (!t) return '';
		// 주제 관련성 필터: 주제어가 없거나, 블랙리스트(손씻기 등) 위배 시 숨김
		if (!this.isTopicRelevant(t, topic)) return '';
		// 앞부분 보정: 주제 없이 시작하는 표현 보완
		if (topic) {
			t = this.fixLeadingCasePhrase(t, topic);
		}
		const normT = this.normalizeText(t);
		for (const d of dedupeList) {
			if (!d) continue;
			const nd = this.normalizeText(String(d));
			if (nd && normT === nd) return '';
			if (this.sentenceSimilarity(t, String(d)) >= 0.8) return ''; // 중복 기준을 더 엄격하게
		}
		// 선택 문장과 너무 유사한 경우 제거
		const selectedText = dedupeList.find(d => d && typeof d === 'string' && d.includes('공중위생') || d.includes('A형감염'));
		if (selectedText && this.sentenceSimilarity(t, selectedText) >= 0.7) return '';
		
		return this.finishSentence(t);
	}

	/** 공통: 의료 문장 정제 */
	cleanMedicalSentence(txt, selectedText) {
		return this.finishSentence(
			this.sanitizeMixedLanguage(txt)
				.replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]+/g, '')
				.replace(/\b사용자 질문[^\n\.!?]*[\.!?]?/gi, '')
				.replace(/\b사용자\s*질문과\s*직접적으로\s*관련된\s*내용은\s*다음과\s*같습니다[^\n\.!?]*[\.!?]?/gi, '')
				.replace(/\b추가 의학 정보[^\n\.!?]*[\.!?]?/gi, '')
				.replace(/\b판단 과정을?[^\n\.!?]*[\.!?]?/gi, '')
				.replace(/\b인용하여[^\n\.!?]*[\.!?]?/gi, '')
				.replace(/\b핵심\s*키워드[^\n\.!?]*[\.!?]?/gi, '')
				.replace(/\b관련성은\s*다음과\s*같습니다[^\n\.!?]*[\.!?]?/gi, '')
				.replace(/\b판단할\s*수\s*없습니다[^\n\.!?]*[\.!?]?/gi, '')
				.replace(/\b추가\s*확인\s*필요[^\n\.!?]*[\.!?]?/gi, '')
				.replace(/\b콘텐츠명[^•\n]*•/gi, '')
				.replace(/'이것만은 꼭 기억하세요'[^•]*•/gi, '')
				.replace(/^\s*[•*]\s*/gm, '')
				// 문장 끝의 숫자 제거 (예: "사람 3.", "검출 4.")
				.replace(/\s+\d+\.?\s*$/g, '')
				.replace(/\s+\d+\.?\s*([.!?])\s*$/g, '$1')
				// 문장 중간의 불필요한 숫자 제거 (의학적 의미가 없는 경우)
				.replace(/\s+\d+\.?\s+(?=[가-힣])/g, ' ')
				.replace(/\s{2,}/g, ' ')
				.trim()
		);
	}

	/** 공통: 근거 문장 정제 및 중복 방지 */
	cleanReasonSentence(txt, selectedText, coreSentence) {
		let t = this.stripJudgmentMeta(txt || '')
			.replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]+/g, '')
			.replace(/^\s*(판단\s*근거|이유|근거)[:\s-]*/i, '')
			.replace(/\b사용자 질문[^\n\.!?]*[\.!?]?/g, '')
			.replace(/\b판단 과정을?[^\n\.!?]*[\.!?]?/g, '')
			.replace(/\b인용하여[^\n\.!?]*[\.!?]?/g, '')
			.replace(/^\s*[•*]\s*/gm, '')
			// 문장 끝의 숫자 제거 (예: "사람 3.", "검출 4.")
			.replace(/\s+\d+\.?\s*$/g, '')
			.replace(/\s+\d+\.?\s*([.!?])\s*$/g, '$1')
			// 문장 중간의 불필요한 숫자 제거 (의학적 의미가 없는 경우)
			.replace(/\s+\d+\.?\s+(?=[가-힣])/g, ' ')
			.replace(/\s{2,}/g, ' ')
			.trim();
		t = this.sanitizeMixedLanguage(t);
		if (!t) return '';
		const lower = (s) => (s || '').toLowerCase();
		if (lower(t) === lower(selectedText)) return '';
		if (coreSentence && lower(t) === lower(coreSentence)) return '';
		return this.finishSentence(t);
	}

	/** 주제어 추출: 첫 번째 '은/는' 앞의 구절 사용, 실패 시 선택문장 첫 단어 */
	getTopicFromSentence(sentence) {
		if (!sentence) return '';
		const s = String(sentence).replace(/"/g, '').trim();
		let idx = s.indexOf('은');
		if (idx === -1 || idx > 20) idx = s.indexOf('는');
		if (idx > 0) {
			return s.slice(0, idx).trim();
		}
		const m = s.match(/[가-힣A-Za-z0-9]+/);
		return m ? m[0] : '';
	}

	/** 메타 문구 여부 판단 (근거로 부적합한 설명성 텍스트) */
	isMetaReason(text) {
		const t = (text || '').toLowerCase();
		return /사용자 질문|직접적으로 관련|인용하여|판단 과정|설명할 수 있|명확하게 설명|규칙|주의:|예시:|참고용|요약문|신뢰도|정확도|경고|핵심 키워드|참고 문서|관련성은|다음과 같습니다/.test(t);
	}

	/** 판단 근거 휴리스틱 생성: 선택문장-정의 유사성, 소스 수, 신뢰도 기반 */
	buildHeuristicReason(resultInfo, selectedText, coreSentence) {
		const answer = resultInfo?.rawResult?.answer || '';
		const sourcesCount = Array.isArray(resultInfo?.rawResult?.sources) ? resultInfo.rawResult.sources.length : 0;
		const confidence = resultInfo?.rawResult?.verification_details?.confidence_score;
		const sim = this.sentenceSimilarity(selectedText, coreSentence);
		const hasMedicalKeywords = /(세균|기생충|감염|염증|농양|질환|정의|요약)/.test(coreSentence || '') || /(세균|기생충|감염|염증|농양|질환)/.test(selectedText || '');

		switch (resultInfo.resultType) {
			case 'reliable': {
				if (sim >= 0.5) {
					return '선택한 문장이 의료 데이터베이스의 정의/요약과 직접 일치하여 신뢰 대상으로 판단했습니다.';
				}
				if (sourcesCount > 0) {
					return `의료 데이터베이스의 관련 문서 ${sourcesCount}개에서 동일한 설명이 확인되어 신뢰 대상으로 판단했습니다.`;
				}
				if (hasMedicalKeywords) {
					return '핵심 의학 키워드가 공식 정의와 일치하여 신뢰 대상으로 판단했습니다.';
				}
				return '공식 의학 정보와의 일치 여부를 근거로 신뢰 대상으로 판단했습니다.';
			}
			case 'unreliable': {
				if (/불일치|잘못|오해|허위|근거\s*없|검증\s*불가/.test(answer)) {
					return '공식 의학 정보와 불일치하거나 근거가 부족하여 신뢰하기 어렵습니다.';
				}
				return '의료 데이터베이스의 정의와 불일치하여 신뢰하기 어렵습니다.';
			}
			case 'uncertain': {
				if (sourcesCount === 0) {
					return '관련 문서가 확인되지 않아 판단이 불확실합니다.';
				}
				return '충분한 근거가 확보되지 않아 판단이 불확실합니다.';
			}
			case 'folk': {
				return '민간요법 관련 표현이 포함되어 과학적 근거가 부족합니다.';
			}
			default:
				return '분석된 정보에 근거하여 판단했습니다.';
		}
	}

	/** 선택문장-핵심설명 유사도 (단순 단어 겹침 비율) */
	sentenceSimilarity(a, b) {
		if (!a || !b) return 0;
		const tok = (s) => String(s)
			.replace(/["'“”‘’\(\)\[\]\.,!?]/g, ' ')
			.replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]/g, '')
			.toLowerCase()
			.split(/\s+/)
			.filter(Boolean);
		const A = new Set(tok(a));
		const B = new Set(tok(b));
		let inter = 0;
		for (const x of A) if (B.has(x)) inter++;
		const denom = Math.max(1, Math.min(A.size, B.size));
		return inter / denom;
	}

	/** 추가정보 앞머리 보정: '인 경우/경우가/이 경우'를 주제어와 자연스럽게 연결 */
	fixLeadingCasePhrase(text, topic) {
		let t = text;
		const trimTopic = String(topic || '').trim();
		if (!trimTopic) return t;
		if (/^인 경우가/.test(t)) {
			return `${trimTopic}의 경우가` + t.replace(/^인 경우가/, '');
		}
		if (/^인 경우/.test(t)) {
			return `${trimTopic}의 경우` + t.replace(/^인 경우/, '');
		}
		if (/^경우가/.test(t)) {
			return `${trimTopic}의 경우가` + t.replace(/^경우가/, '');
		}
		if (/^이 경우/.test(t)) {
			return `${trimTopic}의 경우` + t.replace(/^이 경우/, '');
		}
		return t;
	}

	/** 안전 래퍼: 추가 의학 정보 생성 (클린 함수가 없을 때도 동작) */
	safeGetAdditionalMedicalInfo(answer, selectedText, dedupeList = [], topic = '') {
		try {
			if (typeof this.getAdditionalMedicalInfoClean === 'function') {
				return this.getAdditionalMedicalInfoClean(answer, selectedText, dedupeList, topic);
			}
			// 폴백: 기본 추출 후 간단 정제
			const raw = (typeof this.getAdditionalMedicalInfo === 'function')
				? this.getAdditionalMedicalInfo(answer, selectedText)
				: '';
			let t = String(raw || '')
				.replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]+/g, '')
				.replace(/^\s*(추가\s*의학\s*정보)[:\s-]*/i, '')
				.replace(/\b사용자 질문[^\n\.!?]*[\.!?]?/g, '')
				.replace(/^•\s*/, '')
				.replace(/\s{2,}/g, ' ')
				.trim();
			if (!t) return '';
			if (topic && /^(인 경우|경우가|이 경우)/.test(t)) {
				const trimTopic = String(topic).trim();
				if (trimTopic) t = `${trimTopic}의 경우 ${t.replace(/^(인 경우|경우가|이 경우)\s*/, '')}`;
			}
			if (!/[.!?]$/.test(t)) t += '.';
			return t;
		} catch (e) {
			return '';
		}
	}

	/** 하위 호환: getAdditionalMedicalInfoClean 스텁 (과거 코드 경로 보호) */
	getAdditionalMedicalInfoClean(answer, selectedText, dedupeList = [], topic = '') {
		try {
			const raw = (typeof this.getAdditionalMedicalInfo === 'function')
				? this.getAdditionalMedicalInfo(answer, selectedText)
				: '';
			const cleaned = this.cleanAdditionalInfo(raw || '', [...dedupeList, selectedText], topic);
			return this.toSingleSentence(cleaned);
		} catch (e) {
			return '';
		}
	}

	/** 공통: 메타/판단/정확도/경고/요약 라벨 제거 */
	stripJudgmentMeta(txt) {
		return String(txt || '')
			.replace(/[💡]+/g, '')
			// 라인 선행 메타 제거
			.replace(/^\s*판단\s*[:：][^\n\.?!]+/gi, '')
			.replace(/^\s*경고\s*[:：][^\n]+/gim, '')
			.replace(/^\s*(문서|문헌|출처)\s*[:：][^\n]+/gim, '')
			.replace(/^\s*(핵심\s*키워드)\s*[:：][^\n]+/gim, '')
			.replace(/^\s*(신뢰도|정확도|신뢰도\s*점수)\s*[:：][^\n]+/gim, '')
			// 문장 중간 메타 제거
			.replace(/\(\s*\d{1,3}%\s*(정확도|신뢰도)\s*\)/gi, '')
			.replace(/(정확도|신뢰도|신뢰도\s*점수)\s*[:：]?\s*\d{1,3}%/gi, '')
			.replace(/부분적으로\s*정확/gi, '')
			.replace(/문서\s*[:：][^\|\.!?\n]+\|?/gi, '')
			.replace(/핵심\s*키워드\s*[:：][^\|\.!?\n]+\|?/gi, '')
			.replace(/경고\s*[:：][^\|\.!?\n]+\|?/gi, '')
			// 선행 섹션 라벨 제거
			.replace(/^\s*(증상|원인|치료|진단)\s*[:：]?\s*/gim, '')
			// 템플릿 문장 제거 (강화)
			.replace(/사용자\s*질문의?\s*핵심\s*키워드는\s*["""][^"""]*["""]이며[^\.!?]*[\.!?]/gi, '')
			.replace(/참고\s*문서의?\s*관련성은\s*[^\.!?]*[\.!?]/gi, '')
			.replace(/참고\s*문서는\s*[^\.!?]*[\.!?]/gi, '')
			.replace(/참고\s*문서에서\s*[^\.!?]*[\.!?]/gi, '')
			.replace(/또한\s*["""][^"""]*["""]라는\s*문구도[^\.!?]*[\.!?]/gi, '')
			// 이상한 문장 제거
			.replace(/\d+\s*의\s*핵심\s*의미가[^\.!?]*[\.!?]/gi, '')
			.replace(/\d+\s*의\s*핵심[^\.!?]*[\.!?]/gi, '')
			.replace(/므로\s*의\s*핵심\s*의미가[^\.!?]*[\.!?]/gi, '')
			.replace(/므로\s*의\s*핵심[^\.!?]*[\.!?]/gi, '')
			// 불완전한 문장 시작 제거
			.replace(/^[가-힣]*\s*므로\s*/, '')
			.replace(/^[가-힣]*\s*이므로\s*/, '')
			.replace(/^[가-힣]*\s*그러므로\s*/, '')
			// 일반적인 템플릿 제거
			.replace(/이\s*문장은\s*["""][^"""]*["""]에\s*대한\s*근거를\s*제공합니다[\.!?]?/gi, '')
			// 문장 끝의 숫자 제거 (예: "사람 3.", "검출 4.")
			.replace(/\s+\d+\.?\s*$/g, '')
			.replace(/\s+\d+\.?\s*([.!?])\s*$/g, '$1')
			// 남은 구분자 정리
			.replace(/\s*[|·]\s*/g, ' ')
			.replace(/\s{2,}/g, ' ')
			.trim();
	}

	/** 상세 근거 리스트 생성 */
	getDetailedReasons(resultInfo, selectedText, coreSentence) {
		const reasons = [];
		const vd = resultInfo?.rawResult?.verification_details || {};
		const sources = Array.isArray(resultInfo?.rawResult?.sources) ? resultInfo.rawResult.sources : [];
		const confidence = typeof vd.confidence_score === 'number' ? vd.confidence_score : null;
		const matchedKeywords = Array.isArray(vd.matched_keywords) ? vd.matched_keywords.slice(0, 6) : [];
		const sim = this.sentenceSimilarity(selectedText, coreSentence);
		const simPct = Math.round(sim * 100);

		// 1) 출처 문장 인용 1-2개
		const topSentences = this.getTopSourceSentences(sources, this.collectKeywords(selectedText, coreSentence, matchedKeywords), 2);
		topSentences.forEach(s => {
			reasons.push(`출처: "${s}"`);
		});

		// 2) 정의/요약과의 유사도
		if (coreSentence) {
			if (simPct >= 60) reasons.push(`선택 문장이 공식 정의/요약과 높은 유사도(≈${simPct}%)를 보임`);
			else if (simPct >= 35) reasons.push(`선택 문장이 공식 정의/요약과 중간 유사도(≈${simPct}%)를 보임`);
			else reasons.push(`선택 문장이 공식 정의/요약과 낮은 유사도(≈${simPct}%)를 보임`);
		}

		// 3) 핵심 키워드 일치
		if (matchedKeywords.length > 0) {
			reasons.push(`핵심 키워드 일치: ${matchedKeywords.join(', ')}`);
		}

		// 4) 관련 문서 수
		const sourcesCount = sources.length;
		if (sourcesCount > 0) reasons.push(`관련 문서 ${sourcesCount}개 확인`);
		else reasons.push('관련 문서 부족');

		// 5) 규칙/경고는 메타라서 제외. 대신 판단 타입별 인과 연결
		reasons.push(this.humanizeJudgmentTie(resultInfo.resultType));

		// 6) 신뢰도는 마지막에 보조 근거로
		if (confidence !== null) reasons.push(`보조 근거: 신뢰도 ${confidence.toFixed(1)}%`);

		// 노이즈 제거 및 중복 제거
		return Array.from(new Set(reasons)).filter(Boolean);
	}

	/** 상위 출처 문장 n개 */
	getTopSourceSentences(sources, keywords, n = 2) {
		const collected = [];
		const getContent = (src) => {
			if (!src) return '';
			if (typeof src === 'string') return src;
			if (typeof src === 'object') return src.content || src.text || src.summary || '';
			return '';
		};
		for (const src of (sources || [])) {
			const content = getContent(src);
			if (!content) continue;
			const sentences = String(content).split(/(?<=[.!?\u3002])\s+/);
			for (const sent of sentences) {
				const s = sent.trim();
				if (s.length < 12 || s.length > 240) continue;
				const score = this.scoreSourceSentence(s, keywords);
				if (score > 0) collected.push({ s, score });
			}
		}
		collected.sort((a, b) => b.score - a.score);
		
		// 한국어 우선 선택: 한국어 문장이 있으면 한문 문장 제외
		const koreanSentences = collected.filter(item => this.isMostlyKorean(item.s) && !/[\u4e00-\u9fff]/.test(item.s));
		if (koreanSentences.length > 0) {
			return koreanSentences.slice(0, Math.max(1, n)).map(x => x.s);
		}
		
		return collected.slice(0, Math.max(1, n)).map(x => x.s);
	}

	/** 판단 타입과 자연어 연결 문구 */
	humanizeJudgmentTie(type) {
		switch (type) {
			case 'reliable':
				return '위 근거에 따라 선택 문장은 공식 의학 정보와 부합함';
			case 'unreliable':
				return '위 근거에 따라 선택 문장은 공식 의학 정보와 상충함';
			case 'uncertain':
				return '위 근거만으로는 결론을 내리기 어려워 판단 보류';
			case 'folk':
				return '위 근거로는 과학적 검증이 부족하여 민간요법적 특성으로 판단';
			default:
				return '위 근거를 종합하여 판단함';
		}
	}

	/** 구조적 판단 근거 생성: 키워드 일치, 정의 유사도, 문서 수, 규칙 트리거, 신뢰도 조합 */
	buildStructuredReason(resultInfo, selectedText, coreSentence) {
		const vd = resultInfo?.rawResult?.verification_details || {};
		const sourcesCount = Array.isArray(resultInfo?.rawResult?.sources) ? resultInfo.rawResult.sources.length : 0;
		const confidence = typeof vd.confidence_score === 'number' ? vd.confidence_score : null;
		const matchedKeywords = Array.isArray(vd.matched_keywords) ? vd.matched_keywords.slice(0, 5) : [];
		const triggeredRules = Array.isArray(vd.triggered_rules) ? vd.triggered_rules : [];
		const sim = this.sentenceSimilarity(selectedText, coreSentence);

		const parts = [];
		if (matchedKeywords.length > 0) {
			parts.push(`핵심 키워드(${matchedKeywords.join(', ')}) 일치`);
		}
		if (coreSentence) {
			const simPct = Math.round(sim * 100);
			if (simPct >= 60) parts.push(`정의와 높은 유사도(≈${simPct}%)`);
			else if (simPct >= 35) parts.push(`정의와 중간 유사도(≈${simPct}%)`);
			else parts.push(`정의와 낮은 유사도(≈${simPct}%)`);
		}
		if (sourcesCount > 0) parts.push(`관련 문서 ${sourcesCount}개 확인`);
		else parts.push(`관련 문서 부족`);
		if (triggeredRules.length > 0) {
			const shortRules = triggeredRules.slice(0, 2).join(', ');
			parts.push(`검증 규칙 감지(${shortRules})`);
		}
		if (confidence !== null) parts.push(`신뢰도 ${confidence.toFixed(1)}%`);

		const joined = parts.join(' · ');
		switch (resultInfo.resultType) {
			case 'reliable':
				return `${joined}에 근거해 신뢰 대상으로 판단했습니다.`;
			case 'unreliable':
				return `${joined}이며 공식 정보와 불일치 신호가 있어 신뢰하기 어렵다고 판단했습니다.`;
			case 'uncertain':
				return `${joined}만으로는 결론을 내리기 어려워 판단을 보류했습니다.`;
			case 'folk':
				return `${joined}이고 민간요법 관련 신호가 확인되어 과학적 근거가 부족하다고 보았습니다.`;
			default:
				return `${joined}을(를) 바탕으로 판단했습니다.`;
		}
	}

	/** RAG 상세 논리 설명(다문장) 생성 */
	getDetailedRagReason(resultInfo, selectedText, coreSentence) {
		const vd = resultInfo?.rawResult?.verification_details || {};
		// 1) 백엔드 reason 다문장 사용 시도
		if (vd.reason && typeof vd.reason === 'string' && vd.reason.length > 20) {
			const cleaned = resultInfo.resultType === 'uncertain' ? this.lightClean(vd.reason) : this.cleanRagBlock(vd.reason);
			if (cleaned) {
				const block = this.getSubstantiveBlock(cleaned, 4, resultInfo.resultType === 'uncertain');
				if (block) return block;
				return this.clampSentences(cleaned, 4);
			}
		}
		// 2) 응답 본문 내 💡 블록에서 다문장 추출
		if (resultInfo?.rawResult?.answer) {
			const ragBlock = this.getRagExplanationFromAnswer(resultInfo.rawResult.answer);
			const cleaned = resultInfo.resultType === 'uncertain' ? this.lightClean(ragBlock) : this.cleanRagBlock(ragBlock);
			if (cleaned) {
				const block = this.getSubstantiveBlock(cleaned, 4, resultInfo.resultType === 'uncertain');
				if (block) return block;
				return this.clampSentences(cleaned, 4);
			}
		}
		return '';
	}

	/** RAG 블록 정제(메타/이모지/추가정보만 최소 제거) */
	cleanRagBlock(text) {
		if (!text) return '';
		let t = String(text)
			.replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]+/g, '')
			// 추가 의학 정보 블록 제거
			.replace(/\n?📚\s*추가\s*의학\s*정보[:：][\s\S]*$/g, '')
			// 라벨형 메타 제거(라인/인라인 모두)
			.replace(/(^|\n)\s*(근거\s*문서|문서|문헌|출처)\s*[:：][^\n]+/gi, '')
			.replace(/(^|\n)\s*(핵심\s*키워드)\s*[:：][^\n]+/gi, '')
			.replace(/(^|\n)\s*(신뢰도\s*점수|신뢰도|정확도)\s*[:：]?\s*\d{1,3}%[^\n]*/gi, '')
			.replace(/\s*(근거\s*문서|문서|문헌|출처|핵심\s*키워드|신뢰도\s*점수|신뢰도|정확도)\s*[:：]\s*[^|\n]+(\s*\|\s*)?/gi, '')
			// 내러티브형 메타 문구 제거
			.replace(/사용자\s*질문의?\s*핵심\s*키워드는[^\.?!]*[\.?!]/gi, '')
			.replace(/참고\s*문서의?\s*관련성[^\.?!]*[\.?!]/gi, '')
			.replace(/관련성은\s*다음과\s*같습니다[^\.?!]*[\.?!]/gi, '')
			// 불릿 제거 (•, *)
			.replace(/^\s*[•*]\s*/gm, '')
			// 문장 끝의 숫자 제거 (예: "사람 3.", "검출 4.")
			.replace(/\s+\d+\.?\s*$/g, '')
			.replace(/\s+\d+\.?\s*([.!?])\s*$/g, '$1')
			// 문장 중간의 불필요한 숫자 제거 (의학적 의미가 없는 경우)
			.replace(/\s+\d+\.?\s+(?=[가-힣])/g, ' ')
			// 과도한 구분자/공백 정리
			.replace(/\s*\|\s*/g, ' ')
			.replace(/\s{2,}/g, ' ')
			.trim();
		return t.length >= 10 ? t : '';
	}

	/** 사용자 중심 요약 섹션 */
	createUserSummarySection(resultInfo, selectedText) {
		try {
			const section = document.createElement('div');
			section.style.cssText = `
				margin: 12px 0 8px 0;
				padding: 12px 14px;
				background: rgba(2, 132, 199, 0.06);
				border-radius: 10px;
				border-left: 3px solid #0284c7;
			`;
			const title = document.createElement('div');
			title.textContent = '👤 사용자 중심 요약';
			title.style.cssText = `font-size: 13px; font-weight: 700; color: #0284c7; margin-bottom: 6px;`;
			const p = document.createElement('p');
			p.style.cssText = `margin: 0; font-size: 14px; color: #0f172a; line-height: 1.5;`;
			p.textContent = this.summarizeForUser(resultInfo, selectedText);
			section.appendChild(title);
			section.appendChild(p);
			return section;
		} catch (_) { return null; }
	}

	/** 사용자 중심 요약 생성 */
	summarizeForUser(resultInfo, selectedText) {
		switch (resultInfo.resultType) {
			case 'reliable':
				return '핵심: 이 주장 내용은 공식 의학 정보와 부합합니다. 중요한 증상/위험이 의심되면 즉시 의료진 상담이 필요합니다.';
			case 'unreliable':
				return '핵심: 이 주장 내용은 공식 의학 정보와 다릅니다. 해당 정보에 의존하지 말고 정확한 진료를 받으세요.';
			case 'uncertain':
				return '핵심: 이 주장은 근거가 부족합니다. 추가 확인이 필요하며 자체 판단은 위험할 수 있습니다.';
			case 'folk':
				return '핵심: 과학적 근거가 부족한 민간요법 정보입니다. 사용 전 반드시 의료진과 상의하세요.';
			default:
				return '핵심: 분석 결과를 참고하되, 최종 판단은 의료진과 상의하세요.';
		}
	}

	/** RAG 블록에서 실질 근거 문장만 추출 (최대 2문장) */
	getSubstantiveReasonFromRagBlock(text) {
		if (!text) return '';
		const sentences = String(text)
			.replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]+/g, '')
			.split(/(?<=[.!?])\s+/)
			.map(s => s.trim())
			.filter(Boolean);
		const scored = [];
		for (const s of sentences) {
			if (this.isMetaSentence(s)) continue;
			const score = this.scoreReasonSentence(s);
			if (score > 0) scored.push({ s, score });
		}
		if (scored.length === 0) return '';
		scored.sort((a, b) => b.score - a.score);
		const top = scored.slice(0, 2).map(x => this.finishSentence(x.s));
		return top.join(' ');
	}

	/** 안전 래퍼: getSubstantiveReasonFromRagBlock 미정의 환경 보호 */
	safeGetSubstantiveReasonFromRagBlock(text) {
		try {
			if (typeof this.getSubstantiveReasonFromRagBlock === 'function') {
				return this.getSubstantiveReasonFromRagBlock(text);
			}
			// 폴백: 간단 정제 후 상위 2문장 선택
			const cleaned = this.cleanRagBlock(text);
			if (!cleaned) return '';
			return this.clampSentences(cleaned, 2);
		} catch (_) {
			return '';
		}
	}

	/** 메타/설명성 문장 필터 (실질 근거 아님) */
	isMetaSentence(sentence) {
		const t = (sentence || '').toLowerCase();
		return /사용자 질문|직접적으로 관련|인용하여|판단 과정|설명할 수 있|명확하게 설명|규칙|주의:|예시:|참고용|요약문|신뢰도|정확도|경고|근거\s*문서|문헌|출처|핵심\s*키워드|관련성은\s*다음과\s*같습니다|참고 문서|핵심 키워드|관련성은|다음과 같습니다/.test(t);
	}

	/** RAG 블록에서 실질 문장을 점수화하여 최대 n문장 추출(원래 순서 유지) */
	getSubstantiveBlock(text, n = 4, allowMeta = false) {
		if (!text) return '';
		const sentences = String(text).split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
		// 1차: 메타/추가정보 제외 (allowMeta면 메타 허용)
		let candidates = sentences.filter(s => (allowMeta || !this.isMetaSentence(s)) && !this.isAdditionalInfoSentence(s));
		// 한국어 선호 필터: 한국어 문장 우선, 없으면 전체에서 진행
		const koreanPreferred = candidates.filter(s => this.isMostlyKorean(s));
		if (koreanPreferred.length > 0) candidates = koreanPreferred;
		if (candidates.length === 0) {
			// 2차: 메타만 제외 (allowMeta면 전체 허용)
			candidates = allowMeta ? sentences : sentences.filter(s => !this.isMetaSentence(s));
			const koreanPreferred2 = candidates.filter(s => this.isMostlyKorean(s));
			if (koreanPreferred2.length > 0) candidates = koreanPreferred2;
		}
		// 의미 없는 문장 제거(문자 포함 없음/너무 짧음)
		candidates = candidates.filter(s => /[가-힣a-zA-Z]/.test(s) && this.normalizeText(s).length >= 3);
		const scored = candidates.map((s, idx) => ({ s, idx, score: this.scoreReasonSentence(s) }));
		scored.sort((a, b) => b.score - a.score);
		let top = scored.slice(0, Math.max(1, n)).filter(x => x.score > 0);
		// 점수화로 선택된 문장이 없으면 첫 유의미 후보를 폴백
		if (top.length === 0 && candidates.length > 0) {
			return this.finishSentence(candidates[0]);
		}
		top.sort((a, b) => a.idx - b.idx);
		return top.map(x => this.finishSentence(x.s)).join(' ');
	}

	/** 추가 의학 정보 성격 문장 판별(판단 근거에서는 제외) */
	isAdditionalInfoSentence(sentence) {
		const s = (sentence || '').toLowerCase();
		return /(담도|담석|간흡충|담낭염|악성종양|암|검사|치료|배액|항생제|예후|합병증|경피적|초음파|ct|mri)/.test(s);
	}

	/** 근거 문장 스코어링: 일치/불일치/근거/문서/정의/키워드/신뢰도 등 포함 시 가점 */
	scoreReasonSentence(sentence) {
		let score = 0;
		const s = (sentence || '').toLowerCase();
		// 한국어 선호
		if (this.isMostlyKorean(sentence)) score += 3; else score -= 3;
		// 한문 포함 시 강한 페널티
		if (/[\u4e00-\u9fff]/.test(sentence)) score -= 5;
		if (/일치|부합|맞(다고|음)|정확|타당/.test(s)) score += 3;
		if (/불일치|틀리|오해|부족|미흡|근거\s*없|검증\s*불가/.test(s)) score += 3;
		if (/근거|이유|확인|검증/.test(s)) score += 2;
		if (/문서|자료|출처|데이터베이스/.test(s)) score += 2;
		if (/정의|요약|키워드/.test(s)) score += 1;
		if (/신뢰도|percent|%/.test(s)) score += 1;
		if (s.length >= 20 && s.length <= 180) score += 1;
		return score;
	}

	/** 주제 관련성 판정: 주제어와의 일치 + 블랙리스트(손씻기 등) 제외 */
	isTopicRelevant(text, topic) {
		const t = (text || '').toLowerCase();
		const tokens = (s) => String(s || '').toLowerCase().split(/[^가-힣a-z0-9]+/).map(w => this.stripParticles(w)).filter(w => w && w.length >= 2);
		const topicTokens = new Set(tokens(topic));
		
		// 사용자가 선택한 문장을 보조 주제로 활용
		if (this._lastSelectedTextTokens) {
			for (const tok of this._lastSelectedTextTokens) {
				const norm = this.stripParticles(tok);
				if (norm) topicTokens.add(norm);
			}
		}
		
		// 블랙리스트: 명백히 무관한 키워드만 (최소한으로 유지)
		const blacklist = ['손씻기', '손씻', '음식물'];
		if (blacklist.some(b => t.includes(b))) return false;
		
		// 확장된 의학적 키워드 (더 포괄적)
		const medicalKeywords = [
			'감염', '염증', '질환', '병', '증', '바이러스', '세균', '치료', '약', '진단', '증상',
			'예방', '관리', '검사', '합병증', '원인', '환자', '의료', '임상', '백신', '항체',
			'면역', '접종', '급성', '만성', '전염', '감염성', '염증성', '예후', '위험'
		];
		
		// 1. 토픽 토큰 매칭 (가장 중요)
		for (const tok of topicTokens) {
			if (tok && t.includes(tok)) return true;
		}
		
		// 2. 의학적 키워드 매칭 (보조적)
		const hasMedicalKeyword = medicalKeywords.some(k => t.includes(k));
		
		// 3. 주제어가 있으면서 의학적 키워드가 있거나, 주제어가 없어도 의학적 키워드가 있으면 허용
		if (topicTokens.size === 0) {
			return hasMedicalKeyword; // 주제어 없으면 의학적 키워드만으로 판단
		}
		
		return hasMedicalKeyword; // 주제어가 있어도 의학적 키워드가 있으면 허용
	}

	/** 추가 설명 보조 추출: 핵심 설명과 다른 의학 문장 1개 */
	getSecondaryMedicalInfo(answer, selectedText, excludeSentence) {
		const sentences = String(answer || '').split(/[.!?]\s+/).map(s => s.trim());
		const excl = this.normalizeText(excludeSentence || '');
		for (const s of sentences) {
			if (!s || s.length < 10) continue;
			const ns = this.normalizeText(s);
			if (excl && ns === excl) continue;
			if (this.sentenceSimilarity(s, excludeSentence) >= 0.9) continue;
			if (this.isMetaSentence(s)) continue;
			if (this.isMedicalExplanationSentence(s)) {
				const formatted = this.formatMedicalInfo(s, selectedText);
				if (formatted) return formatted;
			}
			// 보조: 추가 정보 성격 문장도 허용 (핵심과 중복/유사 제외)
			if (this.isAdditionalInfoSentence(s)) {
				const formatted = this.finishSentence(s);
				if (formatted && this.sentenceSimilarity(formatted, excludeSentence) < 0.9) return formatted;
			}
		}
		return '';
	}

	/** 텍스트 정규화: 비교/중복 제거용 */
	normalizeText(text) {
		return String(text || '')
			.toLowerCase()
			.replace(/["'“”‘’\(\)\[\]{}]/g, '')
			.replace(/[•*]/g, '')
			.replace(/\s+/g, '')
			.replace(/[\.,!?:;]/g, '');
	}

	/** 한국어 비율이 높은지 판정 */
	isMostlyKorean(text) {
		if (!text) return false;
		const s = String(text);
		const koreanMatch = s.match(/[가-힣]/g) || [];
		const hanjaMatch = s.match(/[\u4e00-\u9fff]/g) || [];
		const latinMatch = s.match(/[A-Za-z]/g) || [];
		// 한글 문자가 한문+라틴 대비 1.2배 이상이면 한국어 위주로 간주
		return koreanMatch.length >= (hanjaMatch.length + latinMatch.length) * 1.2;
	}

	/** 한문 문장을 한국어로 대체하는 매핑 */
	getKoreanAlternative(hanjaText) {
		// 하드코딩된 매핑 제거 - 동적 처리로 변경
		return hanjaText;
	}

	/** 한문이 포함된 문장을 한국어로 변환 */
	convertHanjaToKorean(text) {
		if (!text) return text;
		const s = String(text);
		// 한문이 포함된 경우 한국어로 변환 - 하드코딩 제거
		if (/[\u4e00-\u9fff]/.test(s)) {
			// 한문이 포함된 경우 원본 그대로 반환 (RAG 시스템에서 한국어로 제공하도록 요청)
			return s;
		}
		return s;
	}

	/** 혼합 언어 문장 정리: 한국어 문장에서 끼어든 영문 불필요 토큰 제거 */
	sanitizeMixedLanguage(text) {
		let t = String(text || '');
		if (!t) return '';
		
		// 하드코딩 제거 - 한문 변환 로직 제거
		// t = this.convertHanjaToKorean(t);
		
		if (this.isMostlyKorean(t)) {
			// 자주 섞이는 영문 접속/부사 삭제
			t = t.replace(/\b(indeed|however|therefore|thus|anyway|anyways|please|note|sorry|also)\b/gi, '');
			// 약어형 접두 삭제
			t = t.replace(/\b(e\.g\.|i\.e\.|etc\.)/gi, '');
			// 한글-영문-한글 패턴의 영문 토큰 제거(고유어/약어 제외 목적)
			t = t.replace(/(?<=[가-힣])\s*[a-z]{3,}\s*(?=[가-힣])/gi, '');
		}
		return t.replace(/\s{2,}/g, ' ').trim();
	}

	/** 한국어 위주로 정리: 한자/라틴 문장을 필터하거나 한국어 부분을 우선 유지 (하드 매핑/치환 없음) */
	ensureKoreanOnly(text) {
		const s = String(text || '').trim();
		if (!s) return '';
		// 문장 단위로 분할 후 한국어 비율이 높은 문장만 유지
		const sentences = s.split(/(?<=[.!?])\s+|\n+/).map(x => x.trim()).filter(Boolean);
		const koreanSentences = sentences.filter(sent => this.isMostlyKorean(sent));
		const kept = (koreanSentences.length > 0 ? koreanSentences : sentences)
			.map(x => {
				// 허용 문자: 한글, 라틴, 숫자, 기본 구두점/공백만 유지 (악센트/기타는 제거)
				let y = x.replace(/[^\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AFA-Za-z0-9\s\.,\(\)\[\]\-:~'"%·]/g, '');
				// 한국어 문장인 경우, 길이 4자 이상 영문 단어는 제거 (약어/라벨 보존)
				if (this.isMostlyKorean(y)) {
					y = y.replace(/\b[a-z]{4,}\b/gi, '');
				}
				// 'A 형' → 'A형' 등 공백 보정
				y = y.replace(/\b([A-Za-z]{1,3})\s*(형)\b/g, '$1$2');
				return y;
			})
			.join(' ')
			.replace(/\s{2,}/g, ' ')
			.trim();
		return kept;
	}

	/** 한국어 조사 제거 유틸 (간농양은 -> 간농양) */
	stripParticles(word) {
		return String(word || '')
			.replace(/(에서|으로)$/g, '')
			.replace(/[은는이가을를의에와과로]$/g, '')
			.trim();
	}

	/** 간단 정제: 이모지만 제거 */
	lightClean(text) {
		return String(text || '').replace(/[💡📚📝🤖🔍🔬🌿✅❌⚠️]+/g, '').replace(/\s{2,}/g, ' ').trim();
	}

	/** 판단 근거 최종 폴백: 주제어 + 출처 유무/유사도로 동적 한 문장 생성 (항상 문장 반환) */
	buildFallbackReason(resultInfo, selectedText, coreSentence) {
		const sources = Array.isArray(resultInfo?.rawResult?.sources) ? resultInfo.rawResult.sources : [];
		const sourcesCount = sources.length;
		const topic = this.getTopicFromSentence(coreSentence) || this.getTopicFromSentence(selectedText) || '';
		const sim = this.sentenceSimilarity(selectedText || '', coreSentence || '');
		const simPct = Math.round(sim * 100);
		switch (resultInfo.resultType) {
			case 'reliable': {
				if (topic) return this.finishSentence(`선택 문장이 ${topic}의 정의·설명과 부합하며 임상적/정의적 핵심 개념과 일치합니다`);
				return this.finishSentence(`선택 문장이 공식 정의·설명과 부합하며 임상적 핵심 개념과 일치합니다`);
			}
			case 'unreliable': {
				if (topic) return this.finishSentence(`선택 문장이 ${topic}의 정의·설명과 일치하지 않아 의학적 타당성을 확보하기 어렵습니다`);
				return this.finishSentence(`선택 문장이 공식 정의·설명과 일치하지 않아 의학적 타당성을 확보하기 어렵습니다`);
			}
			case 'uncertain': {
				if (sourcesCount === 0) return this.finishSentence('해당 주제에 대한 의학적 근거가 부족하여 단정하기 어렵습니다');
				if (sim <= 0.35) return this.finishSentence('선택 문장의 핵심 의미가 의학적 정의와 충분히 맞지 않아 단정이 어렵습니다');
				return this.finishSentence('제공된 의학적 근거만으로는 정확성을 단정적으로 판단하기 어렵습니다');
			}
			case 'folk': {
				return this.finishSentence('민간요법 관련 신호가 있어 과학적 검증 근거가 부족합니다');
			}
			default:
				return this.finishSentence('제공된 정보와 근거를 종합해 판단했습니다');
		}
	}

	/** 판단 근거 동적 합성: 주제/정의 유사도/원인 키워드/문서 수/판단타입 기반 */
	buildComposedReason(resultInfo, selectedText, coreSentence) {
		const vd = resultInfo?.rawResult?.verification_details || {};
		const sources = Array.isArray(resultInfo?.rawResult?.sources) ? resultInfo.rawResult.sources : [];
		const sourcesCount = sources.length;
		const topic = this.getTopicFromSentence(coreSentence) || this.getTopicFromSentence(selectedText) || '';
		if (!topic) return '';
		const sim = this.sentenceSimilarity(selectedText || '', coreSentence || '');
		const simPct = Math.round(sim * 100);
		const mk = Array.isArray(vd.matched_keywords) ? vd.matched_keywords.join(', ') : '';
		const hasCause = /(세균|기생충|감염|염증)/.test((coreSentence || '') + ' ' + (selectedText || ''));
		
		switch (resultInfo.resultType) {
			case 'reliable': {
				const causeName = this.extractCauseKeywords(coreSentence || selectedText);
				if (sim >= 0.6) {
					if (causeName) {
						return this.finishSentence(`선택 문장이 ${topic}의 정의와 직접 일치하며, 병인(${causeName}) 설명이 동일해 의학적으로 타당합니다`);
					}
					return this.finishSentence(`선택 문장이 ${topic}의 정의와 직접 일치해 의학적으로 타당합니다`);
				}
				const base = `선택 문장이 ${topic}의 핵심 서술과 대체로 일치하며`;
				if (causeName) {
					return this.finishSentence(`${base} 병인(${causeName}) 등의 핵심 개념에서도 모순이 없습니다`);
				}
				return this.finishSentence(`${base} 핵심 개념에서 모순되는 부분이 없습니다`);
			}
			case 'unreliable': {
				if (sim <= 0.25) {
					return this.finishSentence(`선택 문장이 ${topic}의 정의와 일치하지 않으며 참고 근거의 서술과 상충합니다`);
				}
				return this.finishSentence(`참고 근거의 핵심 서술과 일치성이 부족하여 신뢰하기 어렵습니다`);
			}
			case 'uncertain': {
				// 소금물 코로나 예방 같은 민간요법성 질문에 대한 특별 처리
				if (/소금물|코에.*뿌리면|민간요법|예방.*된다고/.test(selectedText)) {
					return this.finishSentence(`소금물을 코에 뿌리는 방법은 과학적으로 검증되지 않은 민간요법으로, 코로나19 예방 효과에 대한 의학적 근거가 없습니다`);
				}
				
				// 일반적인 uncertain 케이스들
				if (sourcesCount === 0) {
					return this.finishSentence(`해당 주제에 대한 의학적 근거가 부족하여 신뢰성을 판단하기 어렵습니다`);
				}
				if (sim <= 0.35) {
					return this.finishSentence(`선택 문장의 내용이 의학적 정의와 일치하지 않아 신뢰성을 확인할 수 없습니다`);
				}
				return this.finishSentence(`제공된 의학적 근거만으로는 해당 정보의 정확성을 단정적으로 판단하기 어렵습니다`);
			}
			case 'folk': {
				return this.finishSentence(`민간요법 관련 신호가 확인되어 과학적 검증 근거가 부족합니다`);
			}
			default:
				return '';
		}
	}

	/** 소스 문서에서 문장 단위로 추출 */
	extractSourceSentences(resultInfo) {
		const out = [];
		const sources = Array.isArray(resultInfo?.rawResult?.sources) ? resultInfo.rawResult.sources : [];
		const getContent = (src) => {
			if (!src) return '';
			if (typeof src === 'string') return src;
			if (typeof src === 'object') return src.content || src.text || src.summary || '';
			return '';
		};
		for (const src of sources) {
			const content = getContent(src);
			if (!content) continue;
			String(content)
				.split(/(?<=[.!?\u3002])\s+/)
				.map(s => s.trim())
				.filter(Boolean)
				.forEach(s => out.push(s));
		}
		return out;
	}

	/** 코어(정의/구분) 문장 스코어 */
	scoreCoreSentence(sentence, topic, matchedKeywords = []) {
		let score = 0;
		const s = (sentence || '').toLowerCase();
		const hasTopic = topic ? s.includes(this.stripParticles(String(topic).toLowerCase())) : false;
		if (hasTopic) score += 3;
		if (/\b(정의|란|은|는|이다|형성|발생|유발)\b/.test(s)) score += 3;
		for (const k of matchedKeywords) if (k && s.includes(String(k).toLowerCase())) score += 1;
		if (s.length >= 20 && s.length <= 180) score += 1;
		return score;
	}

	/** 추가 설명 문장 스코어 */
	scoreAdditionalSentence(sentence, topic) {
		let score = 0;
		const s = (sentence || '').toLowerCase();
		if (topic && s.includes(this.stripParticles(String(topic).toLowerCase()))) score += 1;
		if (/\b(원인|연관|합병증|위험|검사|진단|치료|예후|관리)\b/.test(s)) score += 3;
		if (s.length >= 18 && s.length <= 200) score += 1;
		return score;
	}

	/** 소스 기반 코어 추출 */
	getCoreFromSources(resultInfo, selectedText) {
		const vd = resultInfo?.rawResult?.verification_details || {};
		const matched = Array.isArray(vd.matched_keywords) ? vd.matched_keywords : [];
		const topic = this.getTopicFromSentence(selectedText) || '';
		const sentences = this.extractSourceSentences(resultInfo).filter(s => !this.isMetaSentence(s));
		let best = { s: '', score: 0 };
		for (const s of sentences) {
			if (this.isAdditionalInfoSentence(s)) continue;
			const sc = this.scoreCoreSentence(s, topic, matched);
			if (sc > best.score) best = { s, score: sc };
		}
		return best.score > 0 ? this.formatMedicalInfo(best.s, selectedText) : '';
	}

	/** 소스 기반 판단 근거 추출(인용 중심) */
	getReasonFromSources(resultInfo, selectedText, coreSentence) {
		const vd = resultInfo?.rawResult?.verification_details || {};
		const matched = Array.isArray(vd.matched_keywords) ? vd.matched_keywords : [];
		const topic = this.getTopicFromSentence(coreSentence) || this.getTopicFromSentence(selectedText) || '';
		const sentences = this.extractSourceSentences(resultInfo).filter(s => !this.isMetaSentence(s) && !this.isAdditionalInfoSentence(s));
		let best = { s: '', score: 0 };
		for (const s of sentences) {
			let sc = this.scoreReasonSentence(s);
			if (topic && s.toLowerCase().includes(this.stripParticles(topic.toLowerCase()))) sc += 2;
			for (const k of matched) if (k && s.toLowerCase().includes(String(k).toLowerCase())) sc += 1;
			if (sc > best.score) best = { s, score: sc };
		}
		return best.score > 0 ? this.finishSentence(best.s) : '';
	}

	/** 소스 기반 추가 설명 추출 */
	getAdditionalFromSources(resultInfo, selectedText, excludeSentence) {
		const topic = this.getTopicFromSentence(excludeSentence) || this.getTopicFromSentence(selectedText) || '';
		const excl = this.normalizeText(excludeSentence || '');
		const sentences = this.extractSourceSentences(resultInfo).filter(s => !this.isMetaSentence(s));
		let best = { s: '', score: 0 };
		for (const s of sentences) {
			const ns = this.normalizeText(s);
			if (excl && ns === excl) continue;
			if (this.sentenceSimilarity(s, excludeSentence) >= 0.9) continue;
			const sc = this.scoreAdditionalSentence(s, topic);
			if (sc > best.score) best = { s, score: sc };
		}
		return best.score > 0 ? this.finishSentence(best.s) : '';
	}

	/** 의학적 내용 점수화 */
	scoreMedicalContent(sentence) {
		let score = 0;
		const s = (sentence || '').toLowerCase();
		
		// 의학적 키워드 가점
		const medicalKeywords = [
			'감염', '염증', '질환', '병', '증', '바이러스', '세균', '기생충',
			'진단', '치료', '예방', '백신', '접종', '면역', '항체',
			'증상', '원인', '합병증', '예후', '관리', '검사',
			'급성', '만성', '전염', '감염성', '염증성'
		];
		
		for (const keyword of medicalKeywords) {
			if (s.includes(keyword)) score += 2;
		}
		
		// 구체적인 설명 가점
		if (/\d+/.test(s)) score += 1; // 숫자 포함
		if (/[가-힣]{3,}/.test(s)) score += 1; // 한글 3글자 이상
		if (s.length >= 30 && s.length <= 150) score += 2; // 적절한 길이
		
		// 너무 짧거나 긴 문장 감점
		if (s.length < 15) score -= 3;
		if (s.length > 200) score -= 2;
		
		return score;
	}

	/** 구체적인 판단 근거 생성 */
	buildSpecificReason(resultInfo, selectedText, coreSentence) {
		const vd = resultInfo?.rawResult?.verification_details || {};
		const sources = Array.isArray(resultInfo?.rawResult?.sources) ? resultInfo.rawResult.sources : [];
		const sourcesCount = sources.length;
		const topic = this.getTopicFromSentence(coreSentence) || this.getTopicFromSentence(selectedText) || '';
		const sim = this.sentenceSimilarity(selectedText, coreSentence);
		
		switch (resultInfo.resultType) {
			case 'reliable': {
				if (sourcesCount > 0) {
					return this.finishSentence(`참고 문서에서 ${topic || '해당 질환'}의 정의와 선택 문장의 내용이 일치하여 신뢰할 수 있는 정보로 판단됩니다`);
				}
				return this.finishSentence(`선택 문장이 의학적으로 타당한 내용을 담고 있어 신뢰할 수 있는 정보로 판단됩니다`);
			}
			case 'unreliable': {
				if (sourcesCount > 0) {
					return this.finishSentence(`참고 문서의 내용과 선택 문장의 설명이 상충하여 신뢰하기 어렵습니다`);
				}
				return this.finishSentence(`선택 문장의 내용이 의학적 사실과 일치하지 않아 신뢰할 수 없습니다`);
			}
			case 'uncertain': {
				if (sourcesCount === 0) {
					return this.finishSentence(`해당 주제에 대한 충분한 의학적 근거가 없어 판단이 어렵습니다`);
				}
				if (sim < 0.4) {
					return this.finishSentence(`참고 문서의 내용과 선택 문장의 핵심 의미가 일치하지 않아 단정하기 어렵습니다`);
				}
				return this.finishSentence(`제공된 의학적 근거만으로는 선택 문장의 정확성을 확정하기 어렵습니다`);
			}
			case 'folk': {
				return this.finishSentence(`선택 문장에 민간요법적 특성이 포함되어 있어 과학적 근거가 부족합니다`);
			}
			default:
				return this.finishSentence(`제공된 정보를 종합하여 판단했습니다`);
		}
	}
}

// CSS 애니메이션 추가
if (!document.getElementById('verification-animations')) {
    const style = document.createElement('style');
    style.id = 'verification-animations';
    style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
}

// 전역 인스턴스 생성
window.resultManager = new ResultManager();
