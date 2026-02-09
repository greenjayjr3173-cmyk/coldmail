
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MailForm from './components/MailForm';
import MailPreview from './components/MailPreview';
import { CompanyInfo, GeneratedMail } from './types';
import { generateColdMail } from './services/geminiService';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedMail, setGeneratedMail] = useState<GeneratedMail | null>(null);
  const [error, setError] = useState<{ message: string; isAuth: boolean } | null>(null);
  const [isKeyMissing, setIsKeyMissing] = useState(false);

  useEffect(() => {
    // 환경변수 주입 확인 (Netlify, Vercel 등)
    const apiKey = process.env.API_KEY;
    if (!apiKey || apiKey === "undefined" || apiKey.length < 10) {
      setIsKeyMissing(true);
    }
  }, []);

  const handleGenerate = async (info: CompanyInfo) => {
    setIsLoading(true);
    setError(null);
    setGeneratedMail(null);
    
    try {
      const result = await generateColdMail(info);
      setGeneratedMail(result);
    } catch (err: any) {
      console.error("Mail Generation Failed:", err);
      
      const errorMessage = err.message || "";
      if (errorMessage === "API_KEY_MISSING") {
        setIsKeyMissing(true);
      } else if (errorMessage.includes('401') || errorMessage.includes('API key not valid')) {
        setError({
          message: "입력된 API 키가 유효하지 않습니다. 발급받은 키의 활성 상태를 확인해주세요.",
          isAuth: true
        });
      } else {
        setError({
          message: `오류: ${errorMessage.substring(0, 100) || '연결에 실패했습니다.'}`,
          isAuth: false
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isKeyMissing) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="max-w-xl w-full bg-white rounded-2xl shadow-2xl p-8 border-t-8 border-indigo-600">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-lock text-indigo-600 text-2xl"></i>
            </div>
            <h2 className="text-2xl font-black text-slate-900">무료 배포 환경 설정이 필요합니다</h2>
            <p className="text-slate-600 mt-2 font-medium">서비스 운영을 위해 API_KEY 환경 변수를 등록해야 합니다.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Vercel Guide */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 hover:border-indigo-300 transition-colors">
              <div className="flex items-center mb-3">
                <i className="fab fa-vimeo-v text-black text-lg mr-2"></i>
                <h4 className="font-bold text-slate-900">Vercel (추천)</h4>
              </div>
              <ol className="text-[11px] text-slate-600 space-y-2 list-decimal ml-4 font-medium">
                <li>프로젝트 Settings 이동</li>
                <li><strong>Environment Variables</strong> 탭</li>
                <li>Key: <code className="text-indigo-600 font-bold">API_KEY</code></li>
                <li>Value: <span className="italic">발급받은 키 입력</span></li>
                <li><strong>Redeploy</strong> 실행</li>
              </ol>
            </div>

            {/* Netlify Guide */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 hover:border-teal-300 transition-colors">
              <div className="flex items-center mb-3">
                <i className="fas fa-network-wired text-teal-600 text-lg mr-2"></i>
                <h4 className="font-bold text-slate-900">Netlify</h4>
              </div>
              <ol className="text-[11px] text-slate-600 space-y-2 list-decimal ml-4 font-medium">
                <li>Site configuration 이동</li>
                <li><strong>Env variables</strong> 메뉴</li>
                <li>Key: <code className="text-teal-600 font-bold">API_KEY</code></li>
                <li>Value: <span className="italic">발급받은 키 입력</span></li>
                <li><strong>Trigger deploy</strong> 실행</li>
              </ol>
            </div>
          </div>
          
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <a 
              href="https://ai.google.dev/aistudio" 
              target="_blank" 
              className="inline-flex items-center text-indigo-600 font-bold hover:underline"
            >
              Google AI Studio에서 키 무료 발급받기
              <i className="fas fa-external-link-alt ml-2 text-xs"></i>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-6">
            <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-r-lg shadow-sm flex items-center justify-between">
              <div>
                <h4 className="text-emerald-900 font-bold mb-1 flex items-center">
                  <i className="fas fa-check-circle mr-2"></i>
                  API 연결 활성화됨
                </h4>
                <p className="text-emerald-800 text-xs font-medium">
                  발급받은 개인 API Key를 통해 보안 연결이 설정되었습니다.
                </p>
              </div>
            </div>
            <MailForm onSubmit={handleGenerate} isLoading={isLoading} />
            {error && (
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl flex items-start text-red-900 font-bold text-sm">
                <i className="fas fa-exclamation-circle mt-1 mr-3"></i>
                <div>
                  <p>{error.message}</p>
                </div>
              </div>
            )}
          </div>
          <div className="lg:sticky lg:top-8">
            {generatedMail ? (
              <MailPreview mail={generatedMail} />
            ) : (
              <div className="bg-white border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-12 text-slate-400 min-h-[600px] shadow-inner">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                  {isLoading ? <i className="fas fa-spinner fa-spin text-3xl text-indigo-500"></i> : <i className="fas fa-envelope-open text-3xl text-slate-300"></i>}
                </div>
                <h3 className="text-lg font-bold text-slate-600">{isLoading ? '전략 분석 중...' : '생성된 메일이 여기에 표시됩니다'}</h3>
                <p className="text-sm mt-2 text-slate-400">폼을 작성하고 생성 버튼을 눌러주세요.</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <footer className="py-8 text-center text-slate-400 text-sm font-bold border-t border-slate-200 bg-white">
        © 2024 Japan Biz Cold Mailer - Enterprise Edition
      </footer>
    </div>
  );
};

export default App;
